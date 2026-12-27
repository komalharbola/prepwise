
import { NextResponse } from "next/server";

import Test from "@/models/Test";
import Category from "@/models/Category";

import { connectDB } from "@/lib/mongodb";
import { getOrSetCache } from "@/lib/cache";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const categorySlug = searchParams.get("category");

    const cacheKey = categorySlug
      ? `tests:category:${categorySlug}`
      : "tests:all";

    const tests = await getOrSetCache(
      cacheKey,
      async () => {
        await connectDB();

        const filter: Record<string, unknown> = {
          isActive: true,
        };

        // If a category is provided, find its ID
        if (categorySlug) {
          const category = await Category.findOne({
            slug: categorySlug,
            isActive: true,
          })
            .select("_id")
            .lean();

          if (!category) {
            return null;
          }

          filter.category = category._id;
        }

        // Fetch active tests
        const data = await Test.find(filter)
          .select(
            "title slug description category durationMinutes passingPercentage"
          )
          .populate("category", "name slug")
          .sort({ createdAt: -1 })
          .lean();

        return data;
      },
      1800
    );

    // Handle invalid category
    if (tests === null) {
      return NextResponse.json(
        {
          success: false,
          message: "Category not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      count: tests.length,
      data: tests,
    });
  } catch (error) {
    console.error("Error fetching tests:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch tests",
      },
      { status: 500 }
    );
  }
}
