
import { NextResponse } from "next/server";

import Topic from "@/models/Topic";
import Question from "@/models/Question";

import { connectDB } from "@/lib/mongodb";
import { getOrSetCache } from "@/lib/cache";

export async function GET(request: Request) {
  try {
    // 1. Read query parameters from the URL
    const { searchParams } = new URL(request.url);

    const topicSlug = searchParams.get("topic");
    const difficulty = searchParams.get("difficulty");

    // 2. Check whether topic slug was provided
    if (!topicSlug) {
      return NextResponse.json(
        {
          success: false,
          message: "Topic slug is required",
        },
        { status: 400 }
      );
    }

    // 3. Validate difficulty if provided
    const allowedDifficulties = ["easy", "medium", "hard"];

    if (
      difficulty &&
      !allowedDifficulties.includes(difficulty)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid difficulty level",
        },
        { status: 400 }
      );
    }

    // 4. Create a unique Redis cache key
    const cacheKey = `questions:${topicSlug}:${difficulty ?? "all"}`;

    // 5. Fetch questions using Redis caching
    const questions = await getOrSetCache(
      cacheKey,
      async () => {
        await connectDB();

        // Find the topic
        const topic = await Topic.findOne({
          slug: topicSlug,
          isActive: true,
        })
          .select("_id")
          .lean();

        // Check whether topic exists
        if (!topic) {
          return null;
        }

        // Build the question filter
        const filter: {
          topic: typeof topic._id;
          isActive: boolean;
          difficulty?: string;
        } = {
          topic: topic._id,
          isActive: true,
        };

        if (difficulty) {
          filter.difficulty = difficulty;
        }

        // Fetch only public question fields
        const data = await Question.find(filter)
          .select("question options difficulty")
          .sort({ createdAt: -1 })
          .lean();

        return data;
      },
      600
    );

    // 6. Handle topic not found
    if (questions === null) {
      return NextResponse.json(
        {
          success: false,
          message: "Topic not found",
        },
        { status: 404 }
      );
    }

    // 7. Return successful response
    return NextResponse.json({
      success: true,
      count: questions.length,
      data: questions,
    });
  } catch (error) {
    console.error("Error fetching questions:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch questions",
      },
      { status: 500 }
    );
  }
}
