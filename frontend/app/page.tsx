//navbar contain logo,home,products,search,signin,categoriess,deal,cart
"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/productCard";

// NEW CODE: Navigation between pages
import Link from "next/link";

// NEW AUTH CODE: Navigation after logout
import { useRouter } from "next/navigation";

// NEW AUTH CODE: Define user structure
type User = {
  id: number;
  name: string;
  email: string;
  role: "USER" | "ADMIN";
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
  const [products, setProducts] = useState<any[]>([]);

  // Manage loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
        const formattedProducts = data.map((product: any) => ({
          ...product,
          price: Number(product.price),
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
      <nav className="flex items-center justify-between px-8 py-5 border-b border-slate-800">

        {/* Logo */}
        <h1 className="text-2xl font-bold text-blue-400">
          ShopGenius AI
        </h1>

        {/* Navigation Links */}
        <div className="flex items-center gap-8 text-slate-300">
          <a href="#" className="hover:text-blue-400">Home</a>
          <a href="/products" className="hover:text-blue-400">Products</a>

          {/* NEW CODE: Scroll to categories section */}
          <a href="#categories" className="hover:text-blue-400">
            Categories
          </a>
        </div>

        <input
          type="text"
          placeholder="Search products..."
          className="w-48 rounded-lg bg-slate-800 px-4 py-2 text-white outline-none"
        />

        {/* Cart Signin*/}
        <div className="flex items-center gap-3">

          {/* NEW AUTH CODE: Display login or logout based on user */}
          {authLoading ? (
            <span className="text-sm text-slate-400">
              Loading...
            </span>
          ) : user ? (
            <>

              {/* Display logged-in user name */}
              <span className="font-medium text-blue-400">
                Hi, {user.name}
              </span>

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

          <button className="rounded-lg bg-blue-600 px-5 py-2 hover:bg-blue-700">
            Cart (0)
          </button>

        </div>

      </nav>

      {/* NEW AUTH CODE: Display authentication error */}
      {authError && (
        <p className="px-8 py-3 text-center text-red-400">
          {authError}
        </p>
      )}

      {/* Hero Section */}
      <section className="px-8 py-24 text-center">

        <p className="mb-4 text-sm font-semibold tracking-widest text-blue-400">
          SMART SHOPPING STARTS HERE
        </p>

        <h2 className="mb-6 text-4xl font-bold md:text-6xl">
          Discover Products with
          <span className="text-blue-400"> ShopGenius AI</span>
        </h2>

        <p className="mx-auto mb-8 max-w-2xl text-lg text-slate-400">
          Find the perfect products with your personal AI shopping assistant.
          Explore, compare and shop smarter.
        </p>

        {/* NEW CODE: Start Shopping button navigation */}
        <Link
          href="/products"
          className="inline-block rounded-lg bg-blue-600 px-8 py-3 font-semibold hover:bg-blue-700 transition"
        >
          Start Shopping
        </Link>
{/* AI Assistant Button - Day13 Step12 */}
<Link
  href="/chat"
  className="inline-block bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg ml-3 transition"
>
  🤖 AI Assistant
</Link>


      </section>

      {/* Categories Section */}
      {/* Categories Section */}

      {/* NEW CODE: Add category section ID */}
      <section id="categories" className="px-8 py-16">

        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold">
            Shop by Category
          </h2>

          <p className="mt-3 text-slate-400">
            Explore products from your favourite categories.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">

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
              className="cursor-pointer overflow-hidden rounded-xl border border-slate-800 bg-slate-900 text-center hover:border-blue-500 transition"
            >

              {/* Category Image */}
              <img
                src={category.image}
                alt={category.name}
                className="h-40 w-full object-cover"
              />

              {/* Category Name */}
              <h3 className="p-5 text-lg font-semibold">
                {category.name}
              </h3>

            </Link>
          ))}

        </div>

      </section>

      {/* Featured Products Section */}
      <section className="px-8 py-16">

        <div className="mb-10 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">
              Featured Products
            </h2>

            <p className="mt-2 text-slate-400">
              Handpicked products for you.
            </p>
          </div>

          <a href="/products" className="text-blue-400 hover:text-blue-300">
            View All →
          </a>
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

      {/* Footer Section */}
      <footer className="border-t border-slate-800 bg-slate-900 px-8 py-12">

        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">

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
              <a href="/" className="hover:text-blue-400">Home</a>
              <a href="/products" className="hover:text-blue-400">Products</a>

              {/* NEW CODE: Navigate to categories section */}
              <a href="#categories" className="hover:text-blue-400">
                Categories
              </a>
            </div>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="mb-4 text-lg font-semibold">
              Customer Support
            </h3>

            <div className="flex flex-col gap-3 text-slate-400">
              <p>Contact Us</p>
              <p>Privacy Policy</p>
              <p>Terms & Conditions</p>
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