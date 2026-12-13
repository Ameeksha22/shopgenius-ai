//day9 create admin page to dlt edit add product
//usestate product,error,loading store krna,useeffect-> page opn hote hi api call krna 

"use client";
import { useEffect, useState } from "react";

// Admin Dashboard Page
export default function AdminPage() {//create admin page component

  // Store all products fetched from database
  const [products, setProducts] = useState<any[]>([]);

  // Manage loading and error
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Store new product form data
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    category: "",
    image: "",
    description: "",
    rating: "",
  });

  // Store success message
  const [success, setSuccess] = useState("");

  // Store form error separately
  const [formError, setFormError] = useState("");

  // Manage product submission state
  const [submitting, setSubmitting] = useState(false);

  // Store ID of the product being edited
  const [editingId, setEditingId] = useState<number | null>(null);

  // NEW CODE: STEP 5
  // Store ID of the product being deleted
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Fetch all products from database
  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch("/api/products");//db s all products retrive krna
        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }
        const data = await response.json();
        setProducts(data);
      } catch (error) {
        console.error(error);
        setError("Unable to load products.");
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  //connect add prodct to database
  // Add new product to database using POST API
  // Update existing product using PUT API

  // -------- NEW CODE: STEP 4.3 --------

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {

    e.preventDefault();//page reload hone se rokna

    if (submitting || deletingId !== null) return;

    setSubmitting(true);//product submission start
    setSuccess("");
    setFormError("");

    try {

      // Check whether admin is adding or editing product
      const isEditing = editingId !== null;

      // Select API URL
      const url = isEditing
        ? `/api/products/${editingId}`
        : "/api/products";

      // Select API method
      const method = isEditing ? "PUT" : "POST";

      // Send product data to backend
      const response = await fetch(url, {
        method: method,

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          ...formData,
          image: formData.image.trim(),
          price: Number(formData.price),
          rating: Number(formData.rating),
        }),
      });

      const data = await response.json();

      // Check if product creation or update failed
      if (!response.ok) {
        throw new Error(data.message || "Failed to save product");
      }

      if (isEditing) {

        // Update existing product in table
        setProducts((prevProducts) =>
          prevProducts.map((product) =>
            product.id === editingId ? data : product
          )
        );

        // Display success message
        setSuccess("Product updated successfully!");

      } else {

        // Add newly created product to existing table
        setProducts((prevProducts) => [...prevProducts, data]);

        // Display success message
        setSuccess("Product added successfully!");
      }

      // Clear all form fields
      setFormData({
        name: "",
        price: "",
        category: "",
        image: "",
        description: "",
        rating: "",
      });

      // Exit editing mode
      setEditingId(null);

    } catch (error) {

      console.error(error);

      setFormError(
        error instanceof Error ? error.message : "Unable to save product."
      );

    } finally {

      setSubmitting(false);//product submission finish

    }
  }

  // Fill form with existing product details
  function handleEdit(product: any) {

    setEditingId(product.id);//edit hone wale product ki ID store krna

    setFormData({
      name: product.name,
      price: String(product.price),
      category: product.category,
      image: product.image,
      description: product.description,
      rating: String(product.rating),
    });

    // Clear previous messages
    setSuccess("");
    setFormError("");

    // Scroll to product form
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // NEW CODE: Cancel editing and reset form
  function handleCancelEdit() {

    setEditingId(null);

    setFormData({
      name: "",
      price: "",
      category: "",
      image: "",
      description: "",
      rating: "",
    });

    setSuccess("");
    setFormError("");
  }

  // -------- NEW CODE START: STEP 5 --------

  // Delete product from database using DELETE API
  async function handleDelete(id: number) {

    // Prevent multiple operations at same time
    if (submitting || deletingId !== null) return;

    // Ask admin before deleting product
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    // Stop if admin clicks Cancel
    if (!confirmed) return;

    // Store ID of product being deleted
    setDeletingId(id);

    // Clear previous messages
    setSuccess("");
    setFormError("");

    try {

      // Send DELETE request to backend
      const response = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      // Check if deletion failed
      if (!response.ok) {
        throw new Error("Failed to delete product");
      }

      // Remove deleted product from existing table
      setProducts((prevProducts) =>
        prevProducts.filter((product) => product.id !== id)
      );

      // Reset form if deleted product was being edited
      if (editingId === id) {
        handleCancelEdit();
      }

      // Display success message
      setSuccess("Product deleted successfully!");

    } catch (error) {

      console.error(error);
      setFormError("Unable to delete product.");

    } finally {

      // Finish deleting operation
      setDeletingId(null);

      // Scroll to display success or error message
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  }

  // -------- NEW CODE END: STEP 5 --------

  return (//displau UI on browser
    <main className="min-h-screen bg-slate-950 px-8 py-12 text-white">

      {/* Dashboard Heading */}
      <h1 className="text-3xl font-bold">
        Admin Dashboard
      </h1>

      {/* Dashboard Description */}
      <p className="mt-3 text-slate-400">
        Manage your ShopGenius AI products.
      </p>

      {/* Total Products Count */}
      <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-5">
        <p className="text-slate-400">
          Total Products
        </p>
        <h2 className="mt-2 text-3xl font-bold">
          {loading || error ? "--" : products.length}{/*total products count krna */}
        </h2>
      </div>

      {/* -------- NEW CODE START: STEP 3.2 -------- */}

      {/* Add New Product Section */}
      <section className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-6">

        {/* NEW CODE: Dynamic form heading */}
        <h2 className="mb-6 text-2xl font-semibold">
          {editingId !== null ? "Edit Product" : "Add New Product"}
        </h2>

        {/* Display success message */}
        {success && (
          <p className="mb-4 rounded-lg bg-green-900/30 p-3 text-green-400">
            {success}
          </p>
        )}

        {/* Display form error message */}
        {formError && (
          <p className="mb-4 rounded-lg bg-red-900/30 p-3 text-red-400">
            {formError}
          </p>
        )}

        {/* Product Form */}
        <form
        id="add-product"
          className="grid grid-cols-1 gap-5 md:grid-cols-2"
          onSubmit={handleSubmit}
        >

          {/* Product Name */}
          <input
            type="text"
            placeholder="Product Name"
            value={formData.name}
            onChange={(e) =>
              setFormData({ ...formData, name: e.target.value })
            }
            required
            className="rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
          />

          {/* Product Price */}
          <input
            type="number"
            placeholder="Price (₹)"
            value={formData.price}
            onChange={(e) =>
              setFormData({ ...formData, price: e.target.value })
            }
            min="0"
            step="0.01"
            required
            className="rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
          />

          {/* Product Category */}
          <select
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
            required
            className="rounded-lg border border-slate-700 bg-slate-800 p-3"
          >
            <option value="">Select Category</option>
            <option value="Electronics">Electronics</option>
            <option value="Fashion">Fashion</option>
            <option value="Footwear">Footwear</option>
            <option value="Home & Living">Home & Living</option>
          </select>

          {/* Product Rating */}
          <input
            type="number"
            placeholder="Rating (0-5)"
            value={formData.rating}
            onChange={(e) =>
              setFormData({ ...formData, rating: e.target.value })
            }
            min="0"
            max="5"
            step="0.1"
            required
            className="rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500"
          />

          {/* Product Image Path */}
          <input
            type="text"
            placeholder="Image URL or Path"
            value={formData.image}
            onChange={(e) =>
              setFormData({ ...formData, image: e.target.value })
            }
            required
            className="rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500 md:col-span-2"
          />

          {/* Product Description */}
          <textarea
            placeholder="Product Description"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            rows={4}
            required
            className="rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-blue-500 md:col-span-2"
          />

          {/* Add Product Button */}
          {/* NEW CODE: Dynamic Add and Update button */}
          <button
            type="submit"
            disabled={submitting || loading || !!error || deletingId !== null}
            className="rounded-lg bg-blue-600 py-3 font-semibold hover:bg-blue-700 disabled:opacity-50 md:col-span-2"
          >
            {submitting
              ? "Saving Product..."
              : editingId !== null
                ? "Update Product"
                : "Add Product"}
          </button>

          {/* NEW CODE: Cancel Edit Button */}
          {editingId !== null && (
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={submitting || deletingId !== null}
              className="rounded-lg bg-slate-700 py-3 font-semibold hover:bg-slate-600 disabled:opacity-50 md:col-span-2"
            >
              Cancel Edit
            </button>
          )}

        </form>

      </section>

      {/* -------- NEW CODE END: STEP 3.2 -------- */}

      {/* Manage Products Section */}
      <section className="mt-10">
        <h2 className="mb-5 text-2xl font-semibold">
          Manage Products
        </h2>

        {/* Loading and Error Handling */}
        {loading ? (
          <p>Loading products...</p>
        ) : error ? (
          <p className="text-red-400">{error}</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-800">

            {/* Products Table */}
            {/* Products Table */}
          <table id="manage-products" className="w-full text-left">

              {/* Table Headings */}
              <thead className="bg-slate-800">{/*table-> table create krna , thead-> table ki headings, tbody-> table k actual data*/}
                <tr>
                  <th className="p-4">ID</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              {/* Display all products dynamically */}
              <tbody>
                {products.map((product) => (//products.map()-> every product k liy table row bnana
                  <tr
                    key={product.id}
                    className="border-t border-slate-800 hover:bg-slate-900"
                  >
                    <td className="p-4">{product.id}</td>
                    <td className="p-4">{product.name}</td>
                    <td className="p-4">₹{product.price}</td>
                    <td className="p-4">{product.category}</td>
                    <td className="p-4">{product.rating}</td>

                    {/* NEW CODE: STEP 5 - Edit and Delete Buttons */}
                    <td className="p-4">
                      <div className="flex gap-3">

                        {/* Edit Product Button */}
                        <button
                          type="button"
                          onClick={() => handleEdit(product)}
                          disabled={submitting || deletingId !== null}
                          className="rounded-lg bg-yellow-600 px-4 py-2 font-medium hover:bg-yellow-700 disabled:opacity-50"
                        >
                          Edit
                        </button>

                        {/* Delete Product Button */}
                        <button
                          type="button"
                          onClick={() => handleDelete(product.id)}
                          disabled={submitting || deletingId !== null}
                          className="rounded-lg bg-red-600 px-4 py-2 font-medium hover:bg-red-700 disabled:opacity-50"
                        >
                          {deletingId === product.id
                            ? "Deleting..."
                            : "Delete"}
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

            {/* If no products are available */}
            {products.length === 0 && (
              <p className="p-4 text-slate-400">
                No products found.
              </p>
            )}

          </div>
        )}
      </section>
    </main>
  );
}
//add product ko database s connect krnge
