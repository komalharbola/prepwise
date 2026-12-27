
import { NextResponse } from "next/server";

import Category from "@/models/Category";
import { connectDB } from "@/lib/mongodb";
import { getOrSetCache } from "@/lib/cache";

export async function GET() {
  try {
    // Get categories from Redis, or MongoDB if not cached
    const categories = await getOrSetCache(
      "categories",
      async () => {
        // Connect to MongoDB only when data needs fetching
        await connectDB();

        // Fetch active categories from MongoDB
        const data = await Category.find({
          isActive: true,
        })
          .sort({ order: 1 })
          .lean();

        return data;
      },
      3600
    );

    return NextResponse.json({
      success: true,
      count: categories.length,
      data: categories,
    });

  } catch (error) {
    console.error("Error fetching categories:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch categories",
      },
      {
        status: 500,
      }
    );
  }
}
