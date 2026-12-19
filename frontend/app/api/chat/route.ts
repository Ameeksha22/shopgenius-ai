// Receive user's message from frontend
export async function POST(request: Request) {//Frontend se message receive karega.
  try {
    const body = await request.json();//	User ka bheja hua data read karega.

    // Send user's message to FastAPI
    const response = await fetch("http://127.0.0.1:8000/chat", {//fetch fastApi s connect krega
      method: "POST",//fastapi ko msg bhjeg
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    // Receive reply from FastAPI
    const data = await response.json();

    // Send reply back to frontend
    return Response.json(data, {//reply frontend ko bhjega
      status: response.status,
    });

  } catch (error) {
    // Handle connection error
    return Response.json(
      { error: "Unable to connect to AI service" },
      { status: 502 }
    );
  }
}

//route.ts ek middleman hai jo Next.js frontend aur FastAPI backend ke beech message transfer kar rahi hai.