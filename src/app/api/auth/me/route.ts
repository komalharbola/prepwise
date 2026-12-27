
import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/requireAuth";

export async function GET(request: Request) {
  try {
    // Identify the logged-in user
    const user = await getAuthenticatedUser(request);

    // Reject unauthenticated requests
    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please log in.",
        },
        { status: 401 }
      );
    }

    // Return user information
    return NextResponse.json({
      success: true,
      message: "User profile fetched successfully",
      data: {
        user,
      },
    });
  } catch (error) {
    console.error("Profile API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch profile",
      },
      { status: 500 }
    );
  }
}
