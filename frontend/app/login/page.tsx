"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {

  // Store user input
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
// Show/Hide Password - Day15
const [showPassword, setShowPassword] = useState(false);
  // Manage loading and error messages
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Navigate between pages
  const router = useRouter();

  // Handle login form submission
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {

    // Prevent page refresh
    e.preventDefault();

    setError("");
    setLoading(true);

    try {

      // Send email and password to Login API
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      // Convert API response into JavaScript object
      const data = await response.json();

      // Handle login error
      if (!response.ok) {
        throw new Error(data.error || "Login failed");
      }

      // NEW CODE: Redirect according to user role
      if (data.user.role === "ADMIN") {

        // Redirect ADMIN to Admin Dashboard
        router.replace("/admin");

      } else {

        // Redirect user to homepage after successful login
        router.replace("/"); //homepage p redirect krna

      }

      router.refresh();

    } catch (error) {

      // Display error message
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 text-white">

      {/* Login Card */}
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8">

        {/* Website Logo */}
        <Link href="/">
          <h1 className="mb-4 text-center text-2xl font-bold text-blue-400">
            ShopGenius AI
          </h1>
        </Link>

        {/* Heading */}
        <h2 className="text-center text-3xl font-bold">
          Welcome Back
        </h2>

        <p className="mb-8 mt-3 text-center text-slate-400">
          Login to your account.
        </p>

        {/* Error Message */}
        {error && (
          <p className="mb-4 rounded-lg bg-red-500/10 p-3 text-red-400">
            {error}
          </p>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email Input */}
          <div>
            <label className="mb-2 block">
              Email Address
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>
{/* Password Input */}
<div>
  <label className="mb-2 block">
    Password
  </label>

  {/* Show/Hide Password - Day15 */}
  <div className="relative">

    <input
      type={showPassword ? "text" : "password"}
      placeholder="Enter your password"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      required
      className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 pr-16 outline-none focus:border-blue-500"
    />

    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-blue-400"
    >
      {showPassword ? "Hide" : "Show"}
    </button>

  </div>
</div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        {/* Registration Page Link */}
        <p className="mt-6 text-center text-slate-400">
          Don't have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-blue-400 hover:text-blue-300"
          >
            Create Account
          </Link>
        </p>

      </div>

    </main>
  );
}

