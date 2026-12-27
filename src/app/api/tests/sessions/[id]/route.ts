
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import TestSession from "@/models/TestSession";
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
    // 1. Verify the logged-in user
    const user = await getAuthenticatedUser(request);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Get the session ID from the URL
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid session ID" },
        { status: 400 }
      );
    }

    // 3. Connect to MongoDB
    await connectDB();

    // 4. Find this user's session
    const session = await TestSession.findOne({
      _id: id,
      user: user.id,
    }).select("expiresAt startedAt status test answers");

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Test session not found" },
        { status: 404 }
      );
    }

    // 5. Return session information
    return NextResponse.json({
      success: true,
     data: {
  sessionId: session._id,
  expiresAt: session.expiresAt,
  startedAt: session.startedAt,
  status: session.status,

 answers: (session.answers ?? []).map(
  (answer: {
    question: mongoose.Types.ObjectId;
    selectedAnswer: number | null;
  }) => ({
    questionId: answer.question.toString(),
    selectedAnswer: answer.selectedAnswer,
  })
),
},
    });
  } catch (error) {
    console.error("Get test session error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to retrieve test session" },
      { status: 500 }
    );
  }
}
