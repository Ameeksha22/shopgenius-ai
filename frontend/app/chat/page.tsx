"use client";
import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown"; // NEW - Step10
import Link from "next/link";
import ProductCard from "@/components/productCard";

// Define product structure - Day14 Step7
type Product = {
  id: number;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  rating: number;
};

// Define the structure of each chat message- day13 step1
type Message = {
  role: "user" | "assistant";//Batayega message kisne bheja, User ya AI.
  content: string;//- Actual message kya hai.
  products?: Product[];// Store recommended products - Day14 Step7
};// user->rgt side assistnt->left side content->box k andr msg
//step2 store chat msgs using usestate

export default function ChatPage() {//chatbot page k component

  const [message, setMessage] = useState("");
 // Store error message - Day13 Step14
const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Store all user and AI messages - Day13 Step2
  const [messages, setMessages] = useState<Message[]>([]);//create empty array to store user and AI msg

  // NEW - Step9: Reference to bottom of chat
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // NEW - Step9: Automatically scroll when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages,loading]);


  // Function to send user's message to backend
  async function handleSend() {

    // Check if message is empty
    if (!message.trim()) return;
    // Clear previous error
    setError("");
    // Store user's message - Day13 Step3
    setMessages((prev) => [
      ...prev,//old msgs ko preserve krega
      { role: "user", content: message }
    ]);

    // Clear input box after sending - Day13 Step6
    setMessage("");

    setLoading(true);

    try {
      // Send message to Next.js API
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },

        // Send current message and previous chat history
        body: JSON.stringify({
          message: message,
          history: messages
        }),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      // Receive reply from backend
      const data = await response.json();

      // Store AI's reply - Day13 Step3
      // Store AI's reply and recommended products - Day14 Step7
setMessages((prev) => [
  ...prev,
  {
    role: "assistant",
    content: data.reply,
    products: (data.products ?? []).map((product: Product) => ({
      ...product,
      price: Number(product.price),
      rating: Number(product.rating),
    })),
  }
]);

    } catch (error) {
      setError("Unable to get AI response. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">
{/* Back to Home Button - Day13 Step13 */}
<Link
  href="/"
  className="inline-block bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg mb-4 transition"
>
  ← Back to Home
</Link>


      {/* Chatbot Heading */}
      <h1 className="text-3xl font-bold text-center mb-8">
        ShopGenius AI Assistant
      </h1>

      {/* Chatbot Container */}
      <div className="max-w-5xl mx-auto bg-slate-900 rounded-xl p-6">

        {/* Chat Message Area */}
        <div className="h-[500px] overflow-y-auto border border-slate-700 rounded-lg p-4 mb-4">

          <p>Hi! How can I help you shop today?</p>

          {/* Display all chat messages - Day13 Step4 */}
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex mt-4 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >

              {/* Separate message bubbles - Day13 Step5 */}
              <div
                className={`max-w-[80%] rounded-xl p-3 break-words whitespace-pre-wrap ${
                  msg.role === "user" ? "bg-blue-600" : "bg-slate-800"
                }`}
              >
                <strong>
                  {msg.role === "user" ? "You" : "AI Assistant"}:
                </strong>

                {/* Format AI response using Markdown - Day13 Step10 */}
                  {msg.role === "assistant" ? (
                    <div className="space-y-2 [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-5">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                    {/* Display recommended product cards - Day14 Step7 */}
{msg.products && msg.products.length > 0 && (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
    {msg.products.map((product) => (
      <ProductCard
        key={product.id}
        product={product}
      />
    ))}
  </div>
)}
                    </div>
                  ) : (
                <p>{msg.content}</p>
                )}


              </div>

            </div>
          ))}
        {/* AI typing animation - Day13 Step11 */}
{loading && (
  <div className="flex justify-start mt-4">
    <div className="bg-slate-800 rounded-xl p-3">

      <strong>AI Assistant:</strong>

      <div className="flex items-center gap-2 mt-2">

        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>

        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:150ms]"></span>

        <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:300ms]"></span>

        <span className="text-sm text-slate-400">
          Thinking...
        </span>

      </div>
    </div>
  </div>
)}

{/* Display error message - Day13 Step14 */}
{error && (
  <p className="text-red-400 bg-red-950 rounded-lg p-3 mt-3">
    {error}
  </p>
)}


          {/* NEW - Step9: Automatic scrolling reference */}
          <div ref={messagesEndRef} />

        </div>

        {/* Message Input and Send Button */}
        <div className="flex gap-3">

          <input
            type="text"
            placeholder="Ask me anything..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !loading) {
                handleSend();
              }
            }}
            className="flex-1 bg-slate-800 rounded-lg p-3"
          />

          <button
            onClick={handleSend}
            disabled={loading}
            className="bg-blue-600 px-6 py-3 rounded-lg"
          >
            {loading ? "Sending..." : "Send"}
          </button>

        </div>
      </div>
    </div>
  );
}

