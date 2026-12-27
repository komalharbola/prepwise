
import { NextResponse } from "next/server";

import Question from "@/models/Question";
import { connectDB } from "@/lib/mongodb";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(
  request: Request,
  { params }: RouteContext
) {
  try {
    // 1. Get question ID from the URL
    const { id } = await params;

    // 2. Get selected answer from request body
    const body = await request.json();
    const { selectedAnswer } = body;

    // 3. Validate selected answer
    if (
      !Number.isInteger(selectedAnswer) ||
      selectedAnswer < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid selected answer is required",
        },
        { status: 400 }
      );
    }

    // 4. Validate MongoDB ObjectId
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid question ID",
        },
        { status: 400 }
      );
    }

    // 5. Connect to MongoDB
    await connectDB();

    // 6. Find the question
    const question = await Question.findOne({
      _id: id,
      isActive: true,
    }).select("options correctAnswer explanation");

    // 7. Check whether question exists
    if (!question) {
      return NextResponse.json(
        {
          success: false,
          message: "Question not found",
        },
        { status: 404 }
      );
    }

    // 8. Validate selected answer index
    if (selectedAnswer >= question.options.length) {
      return NextResponse.json(
        {
          success: false,
          message: "Selected answer is out of range",
        },
        { status: 400 }
      );
    }

    // 9. Check the answer
    const isCorrect =
      selectedAnswer === question.correctAnswer;

    // 10. Return the result and explanation
    return NextResponse.json({
      success: true,
      data: {
        isCorrect,
        correctAnswer: question.correctAnswer,
        explanation: question.explanation,
      },
    });
  } catch (error) {
    console.error("Error checking answer:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to check answer",
      },
      { status: 500 }
    );
  }
}
