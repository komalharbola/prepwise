
import { NextResponse } from "next/server";

import Test from "@/models/Test";
import Question from "@/models/Question";
import "@/models/Category";
import { connectDB } from "@/lib/mongodb";
import { getOrSetCache } from "@/lib/cache";

interface RouteContext {
  params: Promise<{
    slug: string;
  }>;
}

export async function GET(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { slug } = await params;

    if (!slug) {
      return NextResponse.json(
        {
          success: false,
          message: "Test slug is required",
        },
        { status: 400 }
      );
    }

    const test = await getOrSetCache(
      `test:${slug}`,
      async () => {
        await connectDB();

        const testData = await Test.findOne({
          slug,
          isActive: true,
        })
          .select(
            "title slug description category questions durationMinutes passingPercentage"
          )
          .populate("category", "name slug")
          .lean();

        if (!testData) {
          return null;
        }

        const questions = await Question.find({
          _id: { $in: testData.questions },
          isActive: true,
        })
          .select("question options difficulty")
          .lean();

        return {
          ...testData,
          questions,
        };
      },
      1800
    );

    if (!test) {
      return NextResponse.json(
        {
          success: false,
          message: "Test not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: test,
    });
  } catch (error) {
    console.error("Error fetching test:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch test",
      },
      { status: 500 }
    );
  }
}
