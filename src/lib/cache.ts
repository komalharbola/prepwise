
import redis from "./redis";

export async function getOrSetCache<T>(
  key: string,
  fetchData: () => Promise<T>,
  ttlSeconds: number = 600
): Promise<T> {
  // 1. Try Redis first
  try {
    const cachedData = await redis.get(key);

    if (cachedData !== null) {
      console.log(`[CACHE HIT] ${key}`);
      return JSON.parse(cachedData) as T;
    }
  } catch (error) {
    console.error("[CACHE READ ERROR]", error);
  }

  // 2. Fetch from the database on cache miss
  console.log(`[CACHE MISS] ${key}`);

  const data = await fetchData();

  // 3. Store the result in Redis
  try {
    await redis.set(
      key,
      JSON.stringify(data),
      "EX",
      ttlSeconds
    );
  } catch (error) {
    console.error("[CACHE WRITE ERROR]", error);
  }

  return data;
}

// Delete specific cache keys
export async function invalidateCache(
  ...keys: string[]
): Promise<void> {
  if (keys.length === 0) return;

  try {
    await redis.del(...keys);
    console.log("[CACHE INVALIDATED]", keys);
  } catch (error) {
    console.error("[CACHE INVALIDATION ERROR]", error);
  }
}
