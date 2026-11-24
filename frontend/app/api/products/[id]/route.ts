
//use of id there so why we add this code inside [id]
//fetch specific prod bby its id
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }//params contains URL parameters.  Promise means the parameters are asynchronous.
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

//update specific product
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Get product ID from URL
    const { id } = await params;//extracts id from params
    const productId = Number(id);//convert id into number  "5"-> 5

    if (!Number.isInteger(productId) || productId <= 0) {//if id is not number then retuurn error msg
      return Response.json(
        { message: "Invalid product ID" },
        { status: 400 }
      );
    }

    // 2. Receive updated product data
    const body = await request.json();//correct id format data recieve

    // 3. Check whether all required fields are present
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

    // 4. Validate data types and values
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

    // 5. Check whether the product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },//check product exist or not with this id and here productid is id sent from pstman
    });

    if (!existingProduct) {
      return Response.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    // 6. Update the product in database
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

    // 7. Return updated product
    return Response.json(updatedProduct, { status: 200 });

  } catch (error) {
    console.error("Error updating product:", error);

    return Response.json(
      { message: "Failed to update product" },
      { status: 500 }
    );
  }
}


//dlt product by its id 


export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 1. Get product ID from URL
    const { id } = await params;
    const productId = Number(id);

    // 2. Validate product ID
    if (!Number.isInteger(productId) || productId <= 0) {
      return Response.json(
        { message: "Invalid product ID" },
        { status: 400 }
      );
    }

    // 3. Check whether the product exists
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!existingProduct) {
      return Response.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    // 4. Delete product from database
    const deletedProduct = await prisma.product.delete({
      where: { id: productId },
    });

    // 5. Return success response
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