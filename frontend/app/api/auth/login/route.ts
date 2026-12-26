
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { loginLimiter } from "@/lib/apiSecurity";

// Login registered user
export async function POST(request: Request) {
  try {

    // Receive email and password
    // Handle invalid JSON - Day15 Step6
    const body = await request.json().catch(() => null);

    const { email, password } = body ?? {};

    // Validate required fields
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Normalize email - Day15 Step6
    const normalizedEmail = email.trim().toLowerCase();

    // Validate email format - Day15 Step6
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !emailRegex.test(normalizedEmail) ||
      normalizedEmail.length > 254
    ) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Validate password length - Day15 Step6
    if (Buffer.byteLength(password, "utf8") > 72) {
      return NextResponse.json(
        { error: "Invalid password length" },
        { status: 400 }
      );
    }

    // Day15 Step7 - Redis login rate limiting
const { success: allowed } =
  await loginLimiter.limit(normalizedEmail);

    if (!allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": "60" },
        }
      );
    }

    // Find registered user in database
    const user = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    // Check whether user exists
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Compare entered password with hashed password
    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Get JWT secret from .env file
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret || jwtSecret.length < 32) {
      throw new Error("JWT_SECRET is missing or too short");
    }

    // Convert secret into required format
    const secret = new TextEncoder().encode(jwtSecret);

    // Generate JWT token
    const token = await new SignJWT({
      userId: user.id,
      role: user.role,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("1d")
      .sign(secret);

    // Create success response
    const response = NextResponse.json(
      {
        message: "Login successful",
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 200 }
    );

    // Store JWT token in secure cookie
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24,
      path: "/",
    });

    return response;

  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      { error: "Login failed" },
      { status: 500 }
    );
  }
}
