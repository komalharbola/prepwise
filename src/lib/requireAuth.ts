
import User from "@/models/User";
import { connectDB } from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";

export async function getAuthenticatedUser(request: Request) {
  // 1. Try to get token from Authorization header
  const authHeader = request.headers.get("authorization");

  let token: string | undefined;

  if (authHeader?.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  // 2. If no Bearer token, check the browser cookie
  if (!token) {
    const cookieHeader = request.headers.get("cookie");

    const cookies = cookieHeader
      ?.split(";")
      .map((cookie) => cookie.trim());

    const authCookie = cookies?.find((cookie) =>
      cookie.startsWith("prepwise_token=")
    );

    token = authCookie?.substring("prepwise_token=".length);
  }

  // 3. Reject requests without a token
  if (!token) {
    return null;
  }

  // 4. Verify JWT
  let decoded;

  try {
    decoded = verifyToken(token);
  } catch {
    return null;
  }

  // 5. Find the user in MongoDB
  await connectDB();

  const user = await User.findById(decoded.userId).select(
    "_id name email role isActive"
  );

  if (!user || !user.isActive) {
    return null;
  }

  // 6. Return authenticated user details
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}
