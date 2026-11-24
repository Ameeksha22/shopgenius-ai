
import prisma from "@/lib/prisma";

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


//add product using postman

export async function POST(request: Request) {
  try {
    // 1. Receive product data from request
    const body = await request.json();//reads incoming json data of product and stored into variable body after this prisma create the prod inside db 

    // 2. Create a new product in database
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

    // 3. Return the newly created product
    return Response.json(newProduct, { status: 201 });

  } catch (error) {
    console.error("Error creating product:", error);

    return Response.json(
      { message: "Failed to create product" },
      { status: 500 }
    );
  }
}



