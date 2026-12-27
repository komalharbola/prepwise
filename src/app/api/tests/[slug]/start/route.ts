
import { NextResponse } from "next/server";

import Test from "@/models/Test";
import TestSession from "@/models/TestSession";

import { connectDB } from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/requireAuth";

interface RouteContext {
  params: Promise<{
    slug: string;
  }>;
}

export async function POST(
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

    // 2. Get test slug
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

    await connectDB();

    // 3. Find active test
    const test = await Test.findOne({
      slug,
      isActive: true,
    });

    if (!test) {
      return NextResponse.json(
        {
          success: false,
          message: "Test not found",
        },
        { status: 404 }
      );
    }

    // 4. Calculate server-controlled expiry time
    const startedAt = new Date();

    const expiresAt = new Date(
      startedAt.getTime() + test.durationMinutes * 60 * 1000
    );

    // 5. Create test session
    const session = await TestSession.create({
      user: user.id,
      test: test._id,
      startedAt,
      expiresAt,
      status: "active",
    });

    // 6. Return session details
    return NextResponse.json(
      {
        success: true,
        message: "Test started successfully",
        data: {
          sessionId: session._id,
          testTitle: test.title,
          durationMinutes: test.durationMinutes,
          startedAt: session.startedAt,
          expiresAt: session.expiresAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Start test error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to start test",
      },
      { status: 500 }
    );
  }
}
