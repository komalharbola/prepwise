import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import redis from "@/lib/redis";


export async function GET() {
  const status = {
    application: "running",
    mongodb: "disconnected",
    redis: "disconnected",
  };

  try {
    await connectDB();
    status.mongodb = "connected";
  } catch (error) {
    console.error("MongoDB health check failed:", error);
  }

  try {
    await redis.ping();
    status.redis = "connected";
  } catch (error) {
    console.error("Redis health check failed:", error.message);
  }

  const healthy =
    status.mongodb === "connected" &&
    status.redis === "connected";

  return NextResponse.json(status, {
    status: healthy ? 200 : 503,
  });
}
