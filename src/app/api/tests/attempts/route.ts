
import { NextResponse } from "next/server";

import TestAttempt from "@/models/TestAttempt";
import "@/models/Test";

import { connectDB } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/requireAuth";

export async function GET(request: Request) {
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

    // 2. Read pagination parameters
    const { searchParams } = new URL(request.url);

    const page = Math.max(
      1,
      Number(searchParams.get("page")) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 10)
    );

    const skip = (page - 1) * limit;

    await connectDB();

    // 3. Fetch attempts and total count simultaneously
    const [attempts, totalAttempts] = await Promise.all([
      TestAttempt.find({
        user: user.id,
      })
        .populate("test", "title slug")
        .select(
          "test totalQuestions correctAnswers incorrectAnswers unanswered score percentage isPassed timeTakenSeconds completedAt"
        )
        .sort({ completedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      TestAttempt.countDocuments({
        user: user.id,
      }),
    ]);

    // 4. Calculate pagination information
    const totalPages = Math.ceil(totalAttempts / limit);

    // 5. Return test history
    return NextResponse.json({
      success: true,
      data: {
        attempts,
        pagination: {
          currentPage: page,
          totalPages,
          totalAttempts,
          limit,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
    });
  } catch (error) {
    console.error("Test history API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch test history",
      },
      { status: 500 }
    );
  }
}
