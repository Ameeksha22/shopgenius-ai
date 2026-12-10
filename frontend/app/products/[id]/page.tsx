//day7 view details-> show all details of specific product
"use client";//create client component jisse react hook use karskte h

import { useParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";

interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  rating: number;
}//expected structure

function ProductDetailsContent() {//Ye component product ID lega, API call karega aur product details display karega.
  const params = useParams();
  const id = params.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  //   - product → Product data store karega.
  // - loading → Data load ho raha hai ya nahi.
  // - error → Error message store karega.

  useEffect(() => {
    async function fetchProduct() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`/api/products/${id}`);

        if (!response.ok) {
          throw new Error("Product not found");
        }

        const data = await response.json();
        setProduct(data);
      }
     catch (err) {
        setError("Failed to fetch product");
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [id]);

  if (loading) {
    return <p>Loading product...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!product) {
    return <p>Product not found</p>;
  }

  return (// React component browser ko batata hai ki kya UI display karna ha
    <div>
      <h1>Product Details</h1>
      <p>Product ID: {id}</p>

      <h2>{product.name}</h2>
      <p>Price: ₹{product.price}</p>
      <p>Category: {product.category}</p>
      <p>Description: {product.description}</p>
      <p>Rating: {product.rating}</p>

      <img
        src={product.image}
        alt={product.name}
        width="200"
      />
    </div>
  );
}

export default function ProductDetailsPage() {
  return (
    <Suspense fallback={<p>Loading product page...</p>}>
      <ProductDetailsContent />
    </Suspense>
  );
}
