
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import TestAttempt from "@/models/TestAttempt";
import Bookmark from "@/models/Bookmark";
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

    await connectDB();

    // 2. Fetch dashboard statistics simultaneously
    const [
      totalTestsAttempted,
      testsPassed,
      totalBookmarks,
      averageResult,
      recentAttempts,
    ] = await Promise.all([
      // Total number of test attempts
      TestAttempt.countDocuments({
        user: user.id,
      }),

      // Number of tests passed
      TestAttempt.countDocuments({
        user: user.id,
        isPassed: true,
      }),

      // Total bookmarked questions
      Bookmark.countDocuments({
        user: user.id,
      }),

      // Calculate average percentage
      TestAttempt.aggregate([
       {
  $match: {
    user: new mongoose.Types.ObjectId(user.id),
  },
},
        {
          $group: {
            _id: null,
            averagePercentage: {
              $avg: "$percentage",
            },
          },
        },
      ]),

      // Get the five most recent test attempts
      TestAttempt.find({
        user: user.id,
      })
        .populate("test", "title slug")
        .sort({ completedAt: -1 })
        .limit(5)
        .select(
          "totalQuestions correctAnswers percentage isPassed timeTakenSeconds completedAt"
        )
        .lean(),
    ]);

    // 3. Extract average percentage
    const averageScore =
      averageResult.length > 0
        ? Math.round(averageResult[0].averagePercentage)
        : 0;

    // 4. Return dashboard data
    return NextResponse.json({
      success: true,
      data: {
        statistics: {
          totalTestsAttempted,
          testsPassed,
          totalBookmarks,
          averageScore,
        },
        recentAttempts,
      },
    });
  } catch (error) {
    console.error("Dashboard API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch dashboard data",
      },
      { status: 500 }
    );
  }
}
