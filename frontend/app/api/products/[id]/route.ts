// Fetch specific product by its ID
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth"; // NEW

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const product = await prisma.product.findUnique({
      where: {
        id: Number(id),
      },
    });

    if (!product) {
      return Response.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    return Response.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);

    return Response.json(
      { message: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

// Update specific product
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

    // NEW: Get currently logged-in user
    const user = await getCurrentUser();

    // NEW: Check whether user is logged in
    if (!user) {
      return Response.json(
        { message: "Not authenticated" },
        { status: 401 }
      );
    }

    // NEW: Allow only ADMIN to update products
    if (user.role !== "ADMIN") {
      return Response.json(
        { message: "Access denied. Admin only." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const productId = Number(id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return Response.json(
        { message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const requiredFields = [
      "name",
      "price",
      "category",
      "image",
      "description",
      "rating",
    ];

    const missingFields = requiredFields.filter(
      (field) =>
        body[field] === undefined ||
        body[field] === null ||
        body[field] === ""
    );

    if (missingFields.length > 0) {
      return Response.json(
        {
          message: "Validation failed",
          errors: missingFields.map(
            (field) => `${field} is required`
          ),
        },
        { status: 400 }
      );
    }

    if (
      typeof body.name !== "string" ||
      typeof body.category !== "string" ||
      typeof body.image !== "string" ||
      typeof body.description !== "string" ||
      !body.name.trim() ||
      !body.category.trim() ||
      !body.image.trim() ||
      !body.description.trim() ||
      typeof body.price !== "number" ||
      !Number.isFinite(body.price) ||
      body.price <= 0 ||
      typeof body.rating !== "number" ||
      !Number.isFinite(body.rating) ||
      body.rating < 0 ||
      body.rating > 5
    ) {
      return Response.json(
        { message: "Invalid product data" },
        { status: 400 }
      );
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return Response.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    const updatedProduct = await prisma.product.update({
      where: {
        id: productId,
      },
      data: {
        name: body.name,
        price: body.price,
        category: body.category,
        image: body.image,
        description: body.description,
        rating: body.rating,
      },
    });

    return Response.json(updatedProduct, { status: 200 });
  } catch (error) {
    console.error("Error updating product:", error);

    return Response.json(
      { message: "Failed to update product" },
      { status: 500 }
    );
  }
}

// Delete product by its ID
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {

    // NEW: Get currently logged-in user
    const user = await getCurrentUser();

    // NEW: Check whether user is logged in
    if (!user) {
      return Response.json(
        { message: "Not authenticated" },
        { status: 401 }
      );
    }

    // NEW: Allow only ADMIN to delete products
    if (user.role !== "ADMIN") {
      return Response.json(
        { message: "Access denied. Admin only." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const productId = Number(id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return Response.json(
        { message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return Response.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    const deletedProduct = await prisma.product.delete({
      where: { id: productId },
    });

    return Response.json(
      {
        message: "Product deleted successfully",
        product: deletedProduct,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting product:", error);

    return Response.json(
      { message: "Failed to delete product" },
      { status: 500 }
    );
  }
}

