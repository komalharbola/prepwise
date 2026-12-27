
import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL;

if (!REDIS_URL) {
  throw new Error("Please define REDIS_URL in .env.local");
}

declare global {
  // eslint-disable-next-line no-var
  var redisClient: Redis | undefined;
}

const redis =
  global.redisClient ??
  new Redis(REDIS_URL, {
    maxRetriesPerRequest: 1,
    connectTimeout: 10000,
    enableOfflineQueue: false,

    retryStrategy(times) {
      return Math.min(times * 500, 3000);
    },
  });

if (process.env.NODE_ENV !== "production") {
  global.redisClient = redis;
}

redis.on("connect", () => {
  console.log("Redis connected successfully");
});

redis.on("error", (error) => {
  console.error("Redis connection error:", error.message);
});

export default redis;
