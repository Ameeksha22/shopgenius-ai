//create account
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";//UR-> Programmatically doosre page par navigate karna.

export default function RegisterPage() {

  // Store user input
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
// Show/Hide Password - Day15
const [showPassword, setShowPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  // Manage loading, error and success messages
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Navigate between pages
  const router = useRouter();

  // Handle registration form submission
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {

    // Prevent page refresh
    e.preventDefault();

    setError("");
    setSuccess("");

    // Check whether both passwords match
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // Validate password length
    if (password.length < 8) {
      setError("Password must contain at least 8 characters");
      return;
    }

    setLoading(true);

    try {

      // Send user details to Registration API
      const response = await fetch("/api/auth/register", {//Registration API ko request bhejna.
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      // Convert API response into JavaScript object
      const data = await response.json();

      // Handle registration error
      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      // Display success message
      setSuccess("Registration successful! Redirecting to login...");

      // Redirect user to login page  after sometyms
      setTimeout(() => {
        router.push("/login");
      }, 1500);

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

      {/* Registration Card */}
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8">

        {/* Website Logo */}
        <Link href="/">
          <h1 className="mb-4 text-center text-2xl font-bold text-blue-400">
            ShopGenius AI
          </h1>
        </Link>

        {/* Heading */}
        <h2 className="text-center text-3xl font-bold">
          Create Account
        </h2>

        <p className="mb-8 mt-3 text-center text-slate-400">
          Start your smart shopping journey.
        </p>

        {/* Error Message */}
        {error && (
          <p className="mb-4 rounded-lg bg-red-500/10 p-3 text-red-400">
            {error}
          </p>
        )}

        {/* Success Message */}
        {success && (
          <p className="mb-4 rounded-lg bg-green-500/10 p-3 text-green-400">
            {success}
          </p>
        )}

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Name Input */}
          <div>
            <label className="mb-2 block">Full Name</label>

            <input
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 outline-none focus:border-blue-500"
            />
          </div>

          {/* Email Input */}
          <div>
            <label className="mb-2 block">Email Address</label>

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
  <label className="mb-2 block">Password</label>

  {/* Show/Hide Password - Day15 */}
  <div className="relative">
    <input
      type={showPassword ? "text" : "password"}
      placeholder="Enter your password"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      required
      minLength={8}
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

          {/* Confirm Password Input */}
<div>
  <label className="mb-2 block">
    Confirm Password
  </label>

  {/* Show/Hide Confirm Password - Day15 */}
  <div className="relative">
    <input
      type={showConfirmPassword ? "text" : "password"}
      placeholder="Confirm your password"
      value={confirmPassword}
      onChange={(e) => setConfirmPassword(e.target.value)}
      required
      className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 pr-16 outline-none focus:border-blue-500"
    />

    <button
      type="button"
      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
      className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-blue-400"
    >
      {showConfirmPassword ? "Hide" : "Show"}
    </button>
  </div>
</div>

          {/* Register Button */}
          <button
            type="submit"
            disabled={loading || Boolean(success)}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>

        </form>

        {/* Login Page Link */}
        <p className="mt-6 text-center text-slate-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-blue-400 hover:text-blue-300"
          >
            Login
          </Link>
        </p>

      </div>

    </main>
  );
}

