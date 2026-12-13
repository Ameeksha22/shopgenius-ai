// No need of ID when fetching all products
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth"; // NEW

// Fetch all products
export async function GET() {
  try {
    const products = await prisma.product.findMany({
      orderBy: {
        id: "asc",
      },
    });

    return Response.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);

    return Response.json(
      { message: "Failed to fetch products" },
      { status: 500 }
    );
  }
}

// Add product using Postman
export async function POST(request: Request) {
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

    // NEW: Allow only ADMIN to add products
    if (user.role !== "ADMIN") {
      return Response.json(
        { message: "Access denied. Admin only." },
        { status: 403 }
      );
    }

    // 1. Receive product data
    const body = await request.json();

    // 2. Validate required fields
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

    // 3. Create a new product in database
    const newProduct = await prisma.product.create({
      data: {
        name: body.name,
        price: body.price,
        category: body.category,
        image: body.image,
        description: body.description,
        rating: body.rating,
      },
    });

    // 4. Return newly created product
    return Response.json(newProduct, { status: 201 });

  } catch (error) {
    console.error("Error creating product:", error);

    return Response.json(
      { message: "Failed to create product" },
      { status: 500 }
    );
  }
}