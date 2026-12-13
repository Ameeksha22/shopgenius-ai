import "server-only";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import prisma from "@/lib/prisma";

// Get currently logged-in user
export async function getCurrentUser() {
  try {

    // Read cookies from browser request
    const cookieStore = await cookies();

    // Get JWT token from cookie
    const token = cookieStore.get("token")?.value;

    // If token does not exist, user is not logged in
    if (!token) {
      return null;
    }

    // Get secret key from .env file
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret || jwtSecret.length < 32) {
      return null;
    }

    // Convert secret into required format
    const secret = new TextEncoder().encode(jwtSecret);

    // Verify JWT token
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
      requiredClaims: ["exp"],
    });

    // Extract user ID from verified token
    const userId = payload.userId;

    // Validate user ID
    if (
      typeof userId !== "number" ||
      !Number.isSafeInteger(userId) ||
      userId <= 0
    ) {
      return null;
    }

    // Find current user in database
    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    // Return user details without password
    return user;

  } catch (error) {

    // Invalid or expired token
    return null;
  }
}