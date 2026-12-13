import { NextResponse } from "next/server";
import  prisma  from "@/lib/prisma";
import bcrypt from "bcryptjs";

// Register a new user
export async function POST(request: Request) {
  try {

    // Receive user details from request
    const { name, email, password } = await request.json();

    // Validate required fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Validate email format
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    // Check password length
    if (
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters and at most 72 bytes" },
        { status: 400 }
      );
    }

    // Check whether email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 }
      );
    }

    // Hash password for security
    const hashedPassword = await bcrypt.hash(password, 12);

    // Save new user in PostgreSQL
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: "USER",
      },

      // Return user details without password
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    // Return success response
    return NextResponse.json(
      {
        message: "Registration successful",
        user,
      },
      { status: 201 }
    );

  } catch (error) {

    // Handle duplicate email during simultaneous registrations
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 409 }
      );
    }

    console.error("Registration error:", error);

    return NextResponse.json(
      { error: "Registration failed" },
      { status: 500 }
    );
  }
}