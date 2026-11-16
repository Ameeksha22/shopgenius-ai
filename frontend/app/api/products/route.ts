//no need of id
import prisma from "@/lib/prisma";
//fetching all product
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


//add  product using postman

export async function POST(request: Request) {
  try {
    // 1. Receive product data from request
    const body = await request.json();//reads incoming json data of product and stored into variable body after this prisma create the prod inside db 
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

    // 4. Return the newly created product
    return Response.json(newProduct, { status: 201 });

  } catch (error) {
    console.error("Error creating product:", error);

    return Response.json(
      { message: "Failed to create product" },
      { status: 500 }
    );
  }
}



