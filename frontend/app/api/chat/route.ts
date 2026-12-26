import { chatLimiter } from "@/lib/apiSecurity";

// Receive user's message from frontend
export async function POST(request: Request) {//Frontend se message receive karega.
  try {

    // Handle invalid JSON - Day15 Step6
    const body = await request.json().catch(() => null);// User ka bheja hua data read karega.

    // Validate user's message - Day15 Step6
    if (
      !body ||
      typeof body.message !== "string" ||
      !body.message.trim() ||
      body.message.length > 1000
    ) {
      return Response.json(
        { error: "Message must contain 1 to 1000 characters." },
        { status: 400 }
      );
    }

    // Validate chat history - Day15 Step6
    const history = body.history ?? [];

    if (!Array.isArray(history)) {
      return Response.json(
        { error: "Invalid chat history" },
        { status: 400 }
      );
    }

    // Keep latest 20 messages
    const recentHistory = history.slice(-20);

    // Validate previous messages
    if (
      recentHistory.some(
        (msg) =>
          !msg ||
          !["user", "assistant"].includes(msg.role) ||
          typeof msg.content !== "string" ||
          msg.content.length > 4000
      )
    ) {
      return Response.json(
        { error: "Invalid chat history" },
        { status: 400 }
      );
    }

    // Identify client - Day15 Step6
    const ip =
      request.headers.get("x-forwarded-for")
        ?.split(",")[0].trim() || "local";

    // Chatbot rate limiting - Day15 Step6
    // Day15 Step7 - Redis chatbot rate limiting
const { success: allowed } = await chatLimiter.limit(ip);

    if (!allowed) {
      return Response.json(
        { error: "Too many messages. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": "60" },
        }
      );
    }

    // Send user's message to FastAPI
const response = await fetch(`${process.env.AI_SERVICE_URL}/chat`, {//fetch fastApi s connect krega
      method: "POST",//fastapi ko msg bhjeg
      headers: {
  "Content-Type": "application/json",
  "X-Service-Secret": process.env.AI_SERVICE_SECRET!,
},
      body: JSON.stringify({
        message: body.message.trim(),
        history: recentHistory,
      }),
      // Request timeout - Day15 Step6
      signal: AbortSignal.timeout(45000),
    });

    // Receive reply from FastAPI
    const data = await response.json();

    // Send reply back to frontend
    return Response.json(data, {//reply frontend ko bhjega
      status: response.status,
    });

  } catch (error) {

    // Handle timeout - Day15 Step6
    if (error instanceof Error && error.name === "TimeoutError") {
      return Response.json(
        { error: "AI is taking too long to respond." },
        { status: 504 }
      );
    }

    // Handle connection error
    return Response.json(
      { error: "Unable to connect to AI service" },
      { status: 502 }
    );
  }
}

//route.ts ek middleman hai jo Next.js frontend aur FastAPI backend ke beech message transfer kar rahi hai.
