
// Fetch specific product by its ID
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth"; // NEW
import { validateProduct } from "@/lib/apiSecurity"; // Day15 Step6

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate product ID - Day15 Step6
    const productId = Number(id);

    if (!Number.isSafeInteger(productId) || productId <= 0) {
      return Response.json(
        { message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: {
        id: productId,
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

    if (!Number.isSafeInteger(productId) || productId <= 0) {
      return Response.json(
        { message: "Invalid product ID" },
        { status: 400 }
      );
    }

    // Handle invalid JSON - Day15 Step6
    const body = await request.json().catch(() => null);

    // Common product validation - Day15 Step6
    const validationError = validateProduct(body);

    if (validationError) {
      return Response.json(
        { message: validationError },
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

    if (!Number.isSafeInteger(productId) || productId <= 0) {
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
