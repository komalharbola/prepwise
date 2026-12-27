
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import Test from "@/models/Test";
import TestSession from "@/models/TestSession";
import Question from "@/models/Question";

import { connectDB } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/requireAuth";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    // 1. Verify logged-in user
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Validate session ID
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid session ID" },
        { status: 400 }
      );
    }

    // 3. Read request body
    const { questionId, selectedAnswer } = await request.json();

    if (
      typeof questionId !== "string" ||
      !mongoose.Types.ObjectId.isValid(questionId) ||
      (
        selectedAnswer !== null &&
        (!Number.isInteger(selectedAnswer) || selectedAnswer < 0)
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid answer data" },
        { status: 400 }
      );
    }

    await connectDB();

    // 4. Find active session belonging to this user
    const session = await TestSession.findOne({
      _id: id,
      user: user.id,
      status: "active",
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Session expired or unavailable" },
        { status: 410 }
      );
    }

    // 5. Confirm question belongs to this test
    const test = await Test.findById(session.test).select("questions");

    const belongsToTest = test?.questions.some(
      (testQuestionId: mongoose.Types.ObjectId) =>
        testQuestionId.toString() === questionId
    );

    if (!belongsToTest) {
      return NextResponse.json(
        { success: false, message: "Question does not belong to this test" },
        { status: 400 }
      );
    }

    // 6. Validate selected option
    const question = await Question.findById(questionId).select("options");

    if (
      !question ||
      (
        selectedAnswer !== null &&
        selectedAnswer >= question.options.length
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid selected option" },
        { status: 400 }
      );
    }

    // 7. Update existing answer or add a new answer
// Initialize answers for older sessions
const sessionAnswers = session.answers ?? [];

const existingAnswer = sessionAnswers.find(
  (answer: {
    question: mongoose.Types.ObjectId;
    selectedAnswer: number | null;
  }) => answer.question.toString() === questionId
);

if (existingAnswer) {
  existingAnswer.selectedAnswer = selectedAnswer;
} else {
  sessionAnswers.push({
    question: new mongoose.Types.ObjectId(questionId),
    selectedAnswer,
  });
}

// Assign updated answers to the session
session.answers = sessionAnswers;

await session.save();

    if (existingAnswer) {
      existingAnswer.selectedAnswer = selectedAnswer;
    } else {
      session.answers.push({
        question: new mongoose.Types.ObjectId(questionId),
        selectedAnswer,
      });
    }

    await session.save();

    return NextResponse.json({
      success: true,
      message: "Answer saved successfully",
    });
  } catch (error) {
    console.error("Error saving test answer:", error);

    return NextResponse.json(
      { success: false, message: "Failed to save answer" },
      { status: 500 }
    );
  }
}
