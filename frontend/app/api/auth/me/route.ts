import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

// Get currently logged-in user
export async function GET() {

  // Verify JWT and fetch user details
  const user = await getCurrentUser();

  // Check whether user is logged in
  if (!user) {
    return NextResponse.json(
      { error: "Not authenticated" },
      { status: 401 }
    );
  }

  // Return logged-in user details
  return NextResponse.json(
    { user },
    { status: 200 }
  );
}