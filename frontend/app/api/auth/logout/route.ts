import { NextResponse } from "next/server";

// Logout currently logged-in user
export async function POST() {

  // Create logout response
  const response = NextResponse.json(
    { message: "Logout successful" },
    { status: 200 }
  );

  // Remove JWT token cookie
  response.cookies.set("token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });

  return response;
}

