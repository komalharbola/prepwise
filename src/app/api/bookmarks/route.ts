
import { NextResponse } from "next/server";

import Bookmark from "@/models/Bookmark";
import Question from "@/models/Question";
import "@/models/Topic";
import "@/models/Category";
import { connectDB } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/requireAuth";

export async function POST(request: Request) {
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

    // 2. Read question ID
    const body = await request.json();
    const { questionId } = body;

    if (
      typeof questionId !== "string" ||
      !/^[a-fA-F0-9]{24}$/.test(questionId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid question ID is required",
        },
        { status: 400 }
      );
    }

    await connectDB();

    // 3. Check whether question exists
    const question = await Question.findOne({
      _id: questionId,
      isActive: true,
    });

    if (!question) {
      return NextResponse.json(
        {
          success: false,
          message: "Question not found",
        },
        { status: 404 }
      );
    }

    // 4. Check whether already bookmarked
    const existingBookmark = await Bookmark.findOne({
      user: user.id,
      question: questionId,
    });

    if (existingBookmark) {
      return NextResponse.json(
        {
          success: false,
          message: "Question is already bookmarked",
        },
        { status: 409 }
      );
    }

    // 5. Create bookmark
    const bookmark = await Bookmark.create({
      user: user.id,
      question: questionId,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Question bookmarked successfully",
        data: {
          bookmark,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Bookmark error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to bookmark question",
      },
      { status: 500 }
    );
  }
}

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

    // 2. Find bookmarks belonging to this user
    const bookmarks = await Bookmark.find({
      user: user.id,
    })
      .populate({
        path: "question",
        match: { isActive: true },
        select: "question options difficulty explanation topic",
        populate: {
          path: "topic",
          select: "title slug",
        },
      })
      .sort({ createdAt: -1 })
      .lean();

    // 3. Remove bookmarks whose questions are inactive
    const activeBookmarks = bookmarks.filter(
      (bookmark) => bookmark.question !== null
    );

    // 4. Return bookmarks
    return NextResponse.json({
      success: true,
      count: activeBookmarks.length,
      data: activeBookmarks,
    });
  } catch (error) {
    console.error("Get bookmarks error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch bookmarks",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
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

    // 2. Read question ID
    const body = await request.json();
    const { questionId } = body;

    if (
      typeof questionId !== "string" ||
      !/^[a-fA-F0-9]{24}$/.test(questionId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid question ID is required",
        },
        { status: 400 }
      );
    }

    await connectDB();

    // 3. Delete bookmark belonging to this user
    const bookmark = await Bookmark.findOneAndDelete({
      user: user.id,
      question: questionId,
    });

    if (!bookmark) {
      return NextResponse.json(
        {
          success: false,
          message: "Bookmark not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Bookmark removed successfully",
    });
  } catch (error) {
    console.error("Remove bookmark error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to remove bookmark",
      },
      { status: 500 }
    );
  }
}
