"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

// Define Admin Navbar props
type AdminNavbarProps = {
  adminName: string;
};

export default function AdminNavbar({ adminName }: AdminNavbarProps) {

  // Initialize router
  const router = useRouter();

  // Manage logout states
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  // Handle Admin Logout
  async function handleLogout() {
    setLoggingOut(true);
    setError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      // Redirect admin to login page
      router.replace("/login");
      router.refresh();

    } catch (error) {
      console.error("Logout error:", error);
      setError("Logout failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header>

      {/* Admin Navbar */}
      <nav className="flex flex-wrap items-center justify-between gap-5 border-b border-slate-800 bg-slate-900 px-8 py-5">

        {/* Logo */}
        <div>
          <h1 className="text-2xl font-bold text-blue-400">
            ShopGenius AI
          </h1>

          <p className="text-sm text-slate-400">
            Admin Panel
          </p>
        </div>

        {/* Admin Navigation Links */}
        <div className="flex flex-wrap items-center gap-6 text-slate-300">

          <Link href="/admin" className="hover:text-blue-400">
            Dashboard
          </Link>

          <a href="#add-product" className="hover:text-blue-400">
            Add Product
          </a>

          <a href="#manage-products" className="hover:text-blue-400">
            Manage Products
          </a>

          <Link href="/" className="hover:text-blue-400">
            View Website
          </Link>

        </div>

        {/* Admin Name and Logout */}
        <div className="flex items-center gap-4">

          <span className="font-medium text-blue-400">
            Hi, {adminName}
          </span>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="rounded-lg border border-red-500 px-4 py-2 text-red-400 hover:bg-red-500 hover:text-white transition disabled:opacity-50"
          >
            {loggingOut ? "Logging out..." : "Logout"}
          </button>

        </div>

      </nav>

      {/* Display Logout Error */}
      {error && (
        <p className="py-3 text-center text-red-400">
          {error}
        </p>
      )}

    </header>
  );
}