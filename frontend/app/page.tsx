
//navbar contain logo,home,products,search,signin,categoriess,deal,cart
"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/productCard";

// NEW CODE: Navigation between pages
import Link from "next/link";

// NEW AUTH CODE: Navigation after logout
import { useRouter } from "next/navigation";

// NEW - Day15: Professional Lucide Icons
import {
  Bot,
  Wallet,
  MessageSquare,
  Sparkles,
  ArrowRight,
  Menu,
  X,
} from "lucide-react";

// NEW AUTH CODE: Define user structure
type User = {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
};

// Define product structure - Day15
type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  rating: number;
};

export default function Home() {

  // NEW AUTH CODE: Initialize router
  const router = useRouter();

  // NEW AUTH CODE: Store logged-in user
  const [user, setUser] = useState<User | null>(null);

  // NEW AUTH CODE: Authentication loading state
  const [authLoading, setAuthLoading] = useState(true);

  // NEW AUTH CODE: Logout loading state
  const [loggingOut, setLoggingOut] = useState(false);

  // NEW AUTH CODE: Authentication error
  const [authError, setAuthError] = useState("");

  // Store featured products
  const [products, setProducts] = useState<Product[]>([]);

  // Manage loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Mobile navigation menu - Day15
  const [menuOpen, setMenuOpen] = useState(false);

  // Store search input - Day15
  const [search, setSearch] = useState("");

  // Handle homepage product search - Day15
  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!search.trim()) return;

    router.push(`/products?search=${encodeURIComponent(search.trim())}`);

    setMenuOpen(false);
  }

  // NEW AUTH CODE: Fetch currently logged-in user
  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch("/api/auth/me", {
          cache: "no-store",
        });

        if (response.status === 401) {
          setUser(null);
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to check login status");
        }

        const data = await response.json();
        setUser(data.user);

      } catch (error) {
        console.error("Error fetching user:", error);
        setAuthError("Unable to check login status.");
      } finally {
        setAuthLoading(false);
      }
    }

    fetchUser();
  }, []);

  // NEW AUTH CODE: Handle user logout
  async function handleLogout() {
    setLoggingOut(true);
    setAuthError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      // Remove user from frontend state
      setUser(null);

      // Redirect to homepage
      router.push("/");
      router.refresh();

    } catch (error) {
      console.error("Logout error:", error);
      setAuthError("Logout failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  // Fetch featured products from database
  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch("/api/products");

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        // Convert product price into number
        const formattedProducts = data.map((product: Product) => ({
          ...product,
          price: Number(product.price),
          rating: Number(product.rating),
        }));

        // Display only 4 products on homepage
        setProducts(formattedProducts.slice(0, 4));

      } catch (error) {
        console.error(error);
        setError("Unable to load featured products.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-white">

      {/* Navbar */}
      <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/95 backdrop-blur-md">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-8">

          {/* Logo */}
          <Link href="/" className="text-xl font-bold text-blue-400 md:text-2xl">
            ShopGenius AI
          </Link>

          {/* Mobile Menu Button - Day15 */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            className="rounded-lg border border-slate-700 px-3 py-2 lg:hidden"
          >
            {/* NEW - Professional mobile menu icons */}
            {menuOpen ? (
              <X size={22} aria-hidden="true" />
            ) : (
              <Menu size={22} aria-hidden="true" />
            )}
          </button>

          <div
            id="main-navigation"
            className={`${menuOpen ? "flex" : "hidden"} w-full flex-col gap-5 lg:flex lg:w-auto lg:flex-row lg:flex-wrap lg:items-center`}
          >

            {/* Navigation Links */}
            <div className="flex flex-wrap items-center gap-5 text-slate-300">

              <Link href="/" className="hover:text-blue-400">
                Home
              </Link>

              <Link href="/products" className="hover:text-blue-400">
                Products
              </Link>

              {/* NEW CODE: Scroll to categories section */}
              <a
                href="#categories"
                onClick={() => setMenuOpen(false)}
                className="hover:text-blue-400"
              >
                Categories
              </a>

              <Link href="/chat" className="font-medium text-purple-400 hover:text-purple-300">
                AI Assistant
              </Link>

            </div>

            {/* Working Search Form - Day15 */}
            <form onSubmit={handleSearch} className="flex gap-2">

              <input
                type="search"
                aria-label="Search products"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-white outline-none focus:border-blue-500 lg:w-40"
              />

              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-3 py-2 hover:bg-blue-700"
              >
                Search
              </button>

            </form>

            {/* Cart Signin*/}
            {/* Cart temporarily removed - Day15: Not implemented */}

            <div className="flex flex-wrap items-center gap-3">

              {/* NEW AUTH CODE: Display login or logout based on user */}
              {authLoading ? (
                <span className="text-sm text-slate-400">
                  Loading...
                </span>
              ) : user ? (
                <>

                  {/* Display logged-in user name */}
                  <span className="break-all font-medium text-blue-400">
                    Hi, {user.name}
                  </span>

                  {/* Admin Dashboard Link - Day15 */}
                  {user.role === "ADMIN" && (
                    <Link
                      href="/admin"
                      className="rounded-lg bg-purple-600 px-4 py-2 hover:bg-purple-700"
                    >
                      Dashboard
                    </Link>
                  )}

                  {/* Logout Button */}
                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="rounded-lg border border-red-500 px-4 py-2 text-red-400 hover:bg-red-500 hover:text-white transition disabled:opacity-50"
                  >
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>

                </>
              ) : (

                /* Sign In Button */
                <Link
                  href="/login"
                  className="rounded-lg border border-blue-500 px-4 py-2 text-blue-400 hover:bg-blue-500 hover:text-white transition"
                >
                  Sign In
                </Link>

              )}

            </div>

          </div>
        </div>

      </nav>

      {/* NEW AUTH CODE: Display authentication error */}
      {authError && (
        <p className="px-4 py-3 text-center text-red-400">
          {authError}
        </p>
      )}

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-slate-950 via-blue-950 to-purple-950 px-4 py-16 text-center md:px-8 md:py-28">

        <p className="mb-6 inline-flex items-center justify-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-xs font-semibold tracking-widest text-blue-300">

          {/* NEW - Professional Sparkles icon */}
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          SMART SHOPPING STARTS HERE

        </p>

        <h2 className="mx-auto mb-6 max-w-4xl text-3xl font-bold leading-tight sm:text-5xl md:text-6xl">
          Discover Products with
          <span className="block bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            ShopGenius AI
          </span>
        </h2>

        <p className="mx-auto mb-8 max-w-2xl text-base text-slate-300 md:text-lg">
          Find the perfect products with your personal AI shopping assistant.
          Explore, compare and shop smarter.
        </p>

        <div className="flex flex-col justify-center gap-4 sm:flex-row">

          {/* NEW CODE: Start Shopping button navigation */}
          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-4 font-semibold hover:bg-blue-700 transition"
          >
            Start Shopping

            {/* NEW - Professional arrow icon */}
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />

          </Link>

          {/* AI Assistant Button - Day13 Step12 */}
          <Link
            href="/chat"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-8 py-4 font-semibold shadow-lg shadow-purple-900/40 hover:opacity-90 transition"
          >

            {/* NEW - Professional AI icon */}
            <Sparkles className="h-5 w-5 shrink-0" aria-hidden="true" />

            Try AI Assistant
          </Link>

        </div>

        {/* AI Feature Highlights - Day15 */}
        <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4">

            {/* NEW - Professional AI Recommendations icon */}
            <Bot className="mx-auto h-8 w-8 text-indigo-400" aria-hidden="true" />

            <h3 className="mt-2 font-semibold">AI Recommendations</h3>
            <p className="mt-1 text-sm text-slate-400">
              Discover relevant products
            </p>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4">

            {/* NEW - Professional Budget icon */}
            <Wallet className="mx-auto h-8 w-8 text-green-400" aria-hidden="true" />

            <h3 className="mt-2 font-semibold">Budget Friendly</h3>
            <p className="mt-1 text-sm text-slate-400">
              Find products within your budget
            </p>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4">

            {/* NEW - Professional Conversation icon */}
            <MessageSquare className="mx-auto h-8 w-8 text-blue-400" aria-hidden="true" />

            <h3 className="mt-2 font-semibold">Smart Conversations</h3>
            <p className="mt-1 text-sm text-slate-400">
              Ask questions about products
            </p>
          </div>

        </div>

      </section>

      {/* Categories Section */}
      {/* Categories Section */}

      {/* NEW CODE: Add category section ID */}
      <section
        id="categories"
        className="mx-auto max-w-7xl scroll-mt-32 px-4 py-12 md:px-8 md:py-16"
      >

        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold md:text-3xl">
            Shop by Category
          </h2>

          <p className="mt-3 text-slate-400">
            Explore products from your favourite categories.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-6">

          {/* Category names and image paths */}
          {[
            {
              name: "Electronics",
              image: "/categories/electronic.jpg",
            },
            {
              name: "Fashion",
              image: "/categories/fashion.jpg",
            },
            {
              name: "Footwear",
              image: "/categories/footwear.jpg",
            },
            {
              name: "Home & Living",
              image: "/categories/home-living.jpg",
            },
          ].map((category) => (

            /* NEW CODE: Make category cards clickable */
            <Link
              key={category.name}
              href={`/products?category=${encodeURIComponent(category.name)}`}
              className="group cursor-pointer overflow-hidden rounded-xl border border-slate-800 bg-slate-900 text-center transition hover:-translate-y-1 hover:border-blue-500 hover:shadow-lg"
            >

              {/* Category Image */}
              <div className="overflow-hidden">
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-28 w-full object-cover transition duration-300 group-hover:scale-110 sm:h-40"
                />
              </div>

              {/* Category Name */}
              <h3 className="p-3 text-sm font-semibold md:p-5 md:text-lg">
                {category.name}
              </h3>

            </Link>
          ))}

        </div>

      </section>

      {/* Featured Products Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">

        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold md:text-3xl">
              Featured Products
            </h2>

            <p className="mt-2 text-slate-400">
              Explore products from our store.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300"
          >
            View All

            {/* NEW - Professional navigation arrow */}
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />

          </Link>
        </div>

        {/* Display featured products from database */}
        {loading ? (
          <p className="text-center text-slate-400">
            Loading products...
          </p>
        ) : error ? (
          <p className="text-center text-red-400">
            {error}
          </p>
        ) : products.length === 0 ? (
          <p className="text-center text-slate-400">
            No products found.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}

          </div>
        )}

      </section>

      {/* AI Assistant Promotion Section - Day15 */}
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-8">

        <div className="rounded-2xl border border-purple-500/30 bg-gradient-to-r from-blue-950 to-purple-950 p-8 text-center md:p-12">

          <h2 className="text-2xl font-bold md:text-3xl">
            Not Sure What to Buy?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-slate-300">
            Tell our AI assistant your budget and preferences to discover
            relevant products from our store.
          </p>

          <Link
            href="/chat"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 px-8 py-3 font-semibold hover:bg-purple-700 transition"
          >
            Ask ShopGenius AI

            {/* NEW - Professional arrow icon */}
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />

          </Link>

        </div>

      </section>

      {/* Footer Section */}
      <footer className="mt-10 border-t border-slate-800 bg-slate-900 px-4 py-12 md:px-8">

        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 md:grid-cols-3">

          {/* Company Information */}
          <div>
            <h2 className="text-2xl font-bold text-blue-400">
              ShopGenius AI
            </h2>

            <p className="mt-4 text-slate-400">
              Your intelligent shopping companion.
              Discover and shop smarter with AI.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">
              Quick Links
            </h3>

            <div className="flex flex-col gap-3 text-slate-400">
              <Link href="/" className="hover:text-blue-400">
                Home
              </Link>

              <Link href="/products" className="hover:text-blue-400">
                Products
              </Link>

              {/* NEW CODE: Navigate to categories section */}
              <a href="#categories" className="hover:text-blue-400">
                Categories
              </a>

              <Link href="/chat" className="hover:text-blue-400">
                AI Assistant
              </Link>
            </div>
          </div>

          {/* Customer Support */}
          {/* Replace non-functional support placeholders - Day15 */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">
              Project Features
            </h3>

            <div className="flex flex-col gap-3 text-slate-400">
              <p>AI Product Recommendations</p>
              <p>Budget and Category Filtering</p>
              <p>Database-Driven Products</p>
            </div>
          </div>

        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
          © 2026 ShopGenius AI. All rights reserved.
        </div>

      </footer>

    </main>
  );
}

// feature product section m seelected famous prod we want to add on home screeen they will be appear
