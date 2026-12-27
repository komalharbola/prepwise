
import { NextResponse } from "next/server";

import Category from "@/models/Category";
import Topic from "@/models/Topic";

import { connectDB } from "@/lib/mongodb";
import { getOrSetCache } from "@/lib/cache";

export async function GET(request: Request) {
  try {
    // 1. Read the category slug from the URL
    const { searchParams } = new URL(request.url);

    const categorySlug = searchParams.get("category");

    // 2. Check whether category slug was provided
    if (!categorySlug) {
      return NextResponse.json(
        {
          success: false,
          message: "Category slug is required",
        },
        { status: 400 }
      );
    }

    // 3. Create a unique Redis cache key
    const cacheKey = `topics:${categorySlug}`;

    // 4. Fetch topics using Redis caching
    const topics = await getOrSetCache(
      cacheKey,
      async () => {
        await connectDB();

        // Find the category
        const category = await Category.findOne({
          slug: categorySlug,
          isActive: true,
        }).lean();

        // Check whether category exists
        if (!category) {
          return null;
        }

        // Find topics belonging to this category
        const data = await Topic.find({
          category: category._id,
          isActive: true,
        })
          .sort({ order: 1 })
          .lean();

        return data;
      },
      1800
    );

    // 5. Handle category not found
    if (topics === null) {
      return NextResponse.json(
        {
          success: false,
          message: "Category not found",
        },
        { status: 404 }
      );
    }

    // 6. Return successful response
    return NextResponse.json({
      success: true,
      count: topics.length,
      data: topics,
    });
  } catch (error) {
    console.error("Error fetching topics:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch topics",
      },
      { status: 500 }
    );
  }
}
