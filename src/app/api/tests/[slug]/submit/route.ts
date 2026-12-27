
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import Test from "@/models/Test";
import Question from "@/models/Question";
import TestAttempt from "@/models/TestAttempt";
import TestSession from "@/models/TestSession";

import "@/models/Category";
import "@/models/User";

import { connectDB } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/requireAuth";

interface RouteContext {
  params: Promise<{
    slug: string;
  }>;
}

interface SubmittedAnswer {
  questionId: string;
  selectedAnswer: number | null;
}

export async function POST(
  request: Request,
  { params }: RouteContext
) {
  try {
    // 1. Verify logged-in user
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { slug } = await params;
    const body = await request.json();

    const { answers, sessionId } = body;

    // 2. Validate session ID
    if (
      typeof sessionId !== "string" ||
      !mongoose.Types.ObjectId.isValid(sessionId)
    ) {
      return NextResponse.json(
        { success: false, message: "Valid test session ID is required" },
        { status: 400 }
      );
    }

    await connectDB();

    // 3. Find active test
    const test = await Test.findOne({
      slug,
      isActive: true,
    });

    if (!test) {
      return NextResponse.json(
        { success: false, message: "Test not found" },
        { status: 404 }
      );
    }

    // 4. Find active session
    const session = await TestSession.findOne({
      _id: sessionId,
      user: user.id,
      test: test._id,
      status: "active",
    });

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid or already submitted test session",
        },
        { status: 404 }
      );
    }

    // 5. Determine whether this is a normal or timeout submission
    const now = new Date();
    const isTimedOut = now > session.expiresAt;

    let finalAnswers: SubmittedAnswer[];

    if (isTimedOut) {
      // Use answers saved in MongoDB before the deadline
      finalAnswers = (session.answers ?? []).map(
        (answer: {
          question: mongoose.Types.ObjectId;
          selectedAnswer: number | null;
        }) => ({
          questionId: answer.question.toString(),
          selectedAnswer: answer.selectedAnswer,
        })
      );
    } else {
      // Normal manual submission
      if (!Array.isArray(answers)) {
        return NextResponse.json(
          { success: false, message: "Answers must be an array" },
          { status: 400 }
        );
      }

      finalAnswers = answers as SubmittedAnswer[];
    }

    // 6. Validate submitted answers
    const testQuestionIds = test.questions.map(
      (id: mongoose.Types.ObjectId) => id.toString()
    );

    const submittedQuestionIds = new Set<string>();

    for (const answer of finalAnswers) {
      if (
        !answer ||
        typeof answer.questionId !== "string" ||
        !mongoose.Types.ObjectId.isValid(answer.questionId)
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid question ID" },
          { status: 400 }
        );
      }

      if (submittedQuestionIds.has(answer.questionId)) {
        return NextResponse.json(
          { success: false, message: "Duplicate question answer" },
          { status: 400 }
        );
      }

      submittedQuestionIds.add(answer.questionId);

      if (!testQuestionIds.includes(answer.questionId)) {
        return NextResponse.json(
          {
            success: false,
            message: "Question does not belong to this test",
          },
          { status: 400 }
        );
      }

      if (
        answer.selectedAnswer !== null &&
        (
          !Number.isInteger(answer.selectedAnswer) ||
          answer.selectedAnswer < 0
        )
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid selected answer" },
          { status: 400 }
        );
      }
    }

    // 7. Fetch correct answers from MongoDB
    const questions = await Question.find({
      _id: { $in: test.questions },
      isActive: true,
    }).select("_id options correctAnswer");

    const questionMap = new Map(
      questions.map((question) => [
        question._id.toString(),
        question,
      ])
    );

    if (questions.length !== test.questions.length) {
      return NextResponse.json(
        {
          success: false,
          message: "Some test questions are unavailable",
        },
        { status: 409 }
      );
    }

    // 8. Calculate result
    let correctAnswers = 0;
    let incorrectAnswers = 0;
    let unanswered = 0;

    // Include every test question, including unanswered questions
    const completeAnswers: SubmittedAnswer[] = testQuestionIds.map(
     (questionId: string) => {
        const submitted = finalAnswers.find(
          (answer) => answer.questionId === questionId
        );

        return {
          questionId,
          selectedAnswer: submitted?.selectedAnswer ?? null,
        };
      }
    );

    for (const answer of completeAnswers) {
      if (answer.selectedAnswer === null) {
        unanswered++;
        continue;
      }

      const question = questionMap.get(answer.questionId);

      if (
        !question ||
        answer.selectedAnswer >= question.options.length
      ) {
        return NextResponse.json(
          { success: false, message: "Selected answer is out of range" },
          { status: 400 }
        );
      }

      if (answer.selectedAnswer === question.correctAnswer) {
        correctAnswers++;
      } else {
        incorrectAnswers++;
      }
    }

    const totalQuestions = test.questions.length;

    const percentage = Number(
      ((correctAnswers / totalQuestions) * 100).toFixed(2)
    );

    const isPassed = percentage >= test.passingPercentage;

    const timeTakenSeconds = Math.min(
      Math.floor(
        (now.getTime() - session.startedAt.getTime()) / 1000
      ),
      Math.floor(
        (session.expiresAt.getTime() - session.startedAt.getTime()) / 1000
      )
    );

    // 9. Start MongoDB transaction
    const mongoSession = await mongoose.startSession();

    let attempt: mongoose.Document | undefined;

    try {
      await mongoSession.withTransaction(async () => {
        // Capture a fresh server time before updating the session
        const submissionTime = new Date();

        const updatedSession = await TestSession.findOneAndUpdate(
          {
            _id: session._id,
            user: user.id,
            status: "active",
            ...(isTimedOut
              ? { expiresAt: { $lt: submissionTime } }
              : { expiresAt: { $gte: submissionTime } }),
          },
          {
            $set: {
              status: "submitted",
              submittedAt: submissionTime,
            },
          },
          {
            new: true,
            session: mongoSession,
          }
        );

        if (!updatedSession) {
          throw new Error("SESSION_INVALID");
        }

        // Save complete test attempt
        const attempts = await TestAttempt.create(
          [
            {
              user: user.id,
              test: test._id,
              answers: completeAnswers.map((answer) => ({
                question: answer.questionId,
                selectedAnswer: answer.selectedAnswer,
              })),
              totalQuestions,
              correctAnswers,
              incorrectAnswers,
              unanswered,
              score: correctAnswers,
              percentage,
              timeTakenSeconds,
              isPassed,
              completedAt: submissionTime,
            },
          ],
          { session: mongoSession }
        );

        attempt = attempts[0];
      });
    } finally {
      await mongoSession.endSession();
    }

    if (!attempt) {
      throw new Error("Failed to create test attempt");
    }

    // 10. Return result
    return NextResponse.json(
      {
        success: true,
        message: isTimedOut
          ? "Time expired. Test submitted automatically."
          : "Test submitted successfully",
        data: {
          attemptId: attempt._id,
          totalQuestions,
          correctAnswers,
          incorrectAnswers,
          unanswered,
          score: correctAnswers,
          percentage,
          passingPercentage: test.passingPercentage,
          isPassed,
          timeTakenSeconds,
          isTimedOut,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error submitting test:", error);

    if (
      error instanceof Error &&
      error.message === "SESSION_INVALID"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Test session has expired or was already submitted",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to submit test" },
      { status: 500 }
    );
  }
}
