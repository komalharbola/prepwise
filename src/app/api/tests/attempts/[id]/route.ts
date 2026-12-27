
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import TestAttempt from "@/models/TestAttempt";
import Question from "@/models/Question";
import "@/models/Test";
import "@/models/Topic";
import "@/models/Category";

import { connectDB } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/requireAuth";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  request: Request,
  { params }: RouteContext
) {
  try {
    // 1. Verify logged-in user
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please log in.",
        },
        { status: 401 }
      );
    }

    // 2. Get attempt ID from URL
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid attempt ID",
        },
        { status: 400 }
      );
    }

    await connectDB();

    // 3. Find attempt belonging to this user
    const attempt = await TestAttempt.findOne({
      _id: id,
      user: user.id,
    })
      .populate("test", "title slug description passingPercentage")
      .populate({
        path: "answers.question",
        select: "question options correctAnswer explanation difficulty",
        populate: {
          path: "topic",
          select: "title slug",
        },
      })
      .lean();

    if (!attempt) {
      return NextResponse.json(
        {
          success: false,
          message: "Test attempt not found",
        },
        { status: 404 }
      );
    }

    // 4. Return test result
    return NextResponse.json({
      success: true,
      data: {
        attempt,
      },
    });
  } catch (error) {
    console.error("Test result API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch test result",
      },
      { status: 500 }
    );
  }
}
