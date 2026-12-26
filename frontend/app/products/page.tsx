"use client";

import { useEffect, useState, Suspense } from "react";
import ProductCard from "@/components/productCard";

// NEW CODE: Read category from URL
import { useSearchParams } from "next/navigation";

function ProductsContent() {

  // NEW CODE: Get selected category from URL
  const searchParams = useSearchParams();
  const categoryFromURL = searchParams.get("category");
  // Read search keyword from homepage - Day15
  const searchFromURL = searchParams.get("search");
  // Store products fetched from PostgreSQL
  const [products, setProducts] = useState<any[]>([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

 // Search, category and sorting states
// Initialize search using homepage keyword - Day15
const [search, setSearch] = useState(searchFromURL || "");

  // NEW CODE: Select category received from homepage
  const [selectedCategory, setSelectedCategory] = useState(
    categoryFromURL || "All"
  );

  const [sortBy, setSortBy] = useState("default");

  // NEW CODE: Update category whenever URL category changes
  useEffect(() => {
    setSelectedCategory(categoryFromURL || "All");
  }, [categoryFromURL]);
// Update search whenever URL search changes - Day15
useEffect(() => {
  setSearch(searchFromURL || "");
}, [searchFromURL]);


  // Fetch products from our API
  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch("/api/products");

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        // Convert database price into a number
        const formattedProducts = data.map((product: any) => ({
          ...product,
          price: Number(product.price),
        }));

        setProducts(formattedProducts);
      } catch (error) {
        console.error("Error fetching products:", error);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  // Filter products according to search and category
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Sort filtered products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "low-to-high") {
      return a.price - b.price;
    }

    if (sortBy === "high-to-low") {
      return b.price - a.price;
    }

    if (sortBy === "name-az") {
      return a.name.localeCompare(b.name);
    }

    if (sortBy === "name-za") {
      return b.name.localeCompare(a.name);
    }

    return 0;
  });

  return (
    <main className="min-h-screen bg-slate-950 px-8 py-12 text-white">

      {/* NEW CODE: Dynamic page heading */}
      <h1 className="text-3xl font-bold">
        {selectedCategory === "All"
          ? "All Products"
          : `${selectedCategory} Products`}
      </h1>

      <p className="mt-3 text-slate-400">
        Explore our collection and find your favourite products.
      </p>

      {/* Search Bar */}
      <div className="mt-8">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
        />
      </div>

      {/* Category Filter */}
      <select
        value={selectedCategory}
        onChange={(e) => setSelectedCategory(e.target.value)}
        className="mt-4 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white"
      >
        <option value="All">All Categories</option>
        <option value="Electronics">Electronics</option>
        <option value="Footwear">Footwear</option>
        <option value="Fashion">Fashion</option>

        {/* NEW CODE: Add Home & Living category */}
        <option value="Home & Living">Home & Living</option>

      </select>

      {/* Sorting Dropdown */}
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
        className="mt-4 ml-3 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white"
      >
        <option value="default">Default Sorting</option>
        <option value="low-to-high">Price: Low to High</option>
        <option value="high-to-low">Price: High to Low</option>
        <option value="name-az">Name: A to Z</option>
        <option value="name-za">Name: Z to A</option>
      </select>

      {/* Products Section */}
      <section className="mt-10">

        <h2 className="mb-6 text-2xl font-semibold">
          Explore Our Products
        </h2>

        {/* Loading State */}
        {loading ? (
          <p className="mt-8 text-center text-slate-400">
            Loading products...
          </p>
        ) : error ? (
          <p className="mt-8 text-center text-red-400">
            {error}
          </p>
        ) : (
          <>
            {/* Product Cards */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">

              {sortedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}

            </div>

            {/* No Products Found */}
            {sortedProducts.length === 0 && (
              <p className="mt-8 text-center text-slate-400">
                No products found.
              </p>
            )}
          </>
        )}

      </section>

    </main>
  );
}

// NEW CODE: Suspense wrapper for useSearchParams
export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 p-8 text-white">
          Loading products...
        </main>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}