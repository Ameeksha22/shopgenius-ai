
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

// Suggested questions - Day15
const suggestedQuestions = [
  "Suggest products under ₹1000",
  "Recommend electronics",
  "Suggest running shoes",
  "Tell me about Gaming Mouse",
];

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
  }, [messages, loading]);

  // Clear conversation - Day15
  function handleClearChat() {
    if (loading) return;

    setMessages([]);
    setMessage("");
    setError("");
  }

  // Function to send user's message to backend
  // Accept suggested question or manually typed message - Day15
  async function handleSend(question: string = message) {

    const userMessage = question.trim();

    // Check if message is empty
    if (!userMessage || loading) return;

    // Clear previous error
    setError("");

    // Store user's message - Day13 Step3
    setMessages((prev) => [
      ...prev,//old msgs ko preserve krega
      { role: "user", content: userMessage }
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
          message: userMessage,
          history: messages
        }),
      });

      // Receive reply from backend
const data = await response.json();

// Handle backend error messages - Day15 Step5
if (!response.ok) {
  throw new Error(
    typeof data.detail === "string"
      ? data.detail
      : typeof data.error === "string"
        ? data.error
        : "Unable to get AI response. Please try again."
  );
}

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

  // Display actual backend error - Day15 Step5
  setError(
    error instanceof Error
      ? error.message
      : "Unable to get AI response. Please try again."
  );

} finally {
  setLoading(false);
}
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white px-3 py-4 sm:p-8">

      {/* Back to Home Button - Day13 Step13 */}
      <Link
        href="/"
        className="inline-block bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg mb-4 transition"
      >
        ← Back to Home
      </Link>

      {/* Chatbot Container - Responsive layout Day15 */}
      <div className="max-w-5xl mx-auto bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">

        {/* Chatbot Heading - Improved header Day15 */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-blue-950 to-purple-950 p-4 sm:p-6">

          <div>
            <h1 className="text-xl sm:text-2xl font-bold">
              ShopGenius AI Assistant
            </h1>

            <p className="text-sm text-slate-400 mt-1">
              Your smart shopping companion
            </p>
          </div>

          {/* Clear Chat Button - Day15 */}
          <button
            onClick={handleClearChat}
            disabled={loading || messages.length === 0}
            className="border border-slate-600 hover:bg-slate-800 px-4 py-2 rounded-lg text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Clear Chat
          </button>

        </div>

        {/* Chat Message Area */}
        <div className="h-[60dvh] min-h-[280px] overflow-y-auto p-3 sm:p-6">

          {/* Welcome screen and suggested questions - Day15 */}
          {messages.length === 0 && (
            <div className="max-w-xl mx-auto py-6 sm:py-10">

              <div className="text-center mb-8">

                <span className="inline-block bg-blue-950 text-blue-400 px-4 py-2 rounded-full text-sm mb-4">
                  AI Shopping Assistant
                </span>

                <h2 className="text-xl sm:text-2xl font-bold">
                  Hi! How can I help you shop today?
                </h2>

                <p className="text-slate-400 text-sm mt-3">
                  Discover products based on your budget and preferences.
                </p>

              </div>

              {/* Suggested question buttons - Day15 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                {suggestedQuestions.map((question) => (
                  <button
                    key={question}
                    onClick={() => handleSend(question)}
                    disabled={loading}
                    className="text-left bg-slate-800 border border-slate-700 hover:border-blue-500 hover:bg-slate-700 rounded-xl p-4 text-sm transition"
                  >
                    {question} →
                  </button>
                ))}

              </div>
            </div>
          )}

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
                className={`min-w-0 max-w-[95%] sm:max-w-[85%] rounded-2xl p-3 sm:p-4 break-words whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-blue-600"
                    : "bg-slate-800 border border-slate-700"
                }`}
              >

                <strong className="block text-sm mb-2">
                  {msg.role === "user" ? "You" : "AI Assistant"}
                </strong>

                {/* Format AI response using Markdown - Day13 Step10 */}
                {msg.role === "assistant" ? (
                  <div className="space-y-2 [&_ul]:list-disc [&_ol]:list-decimal [&_li]:ml-5">

                    <ReactMarkdown>{msg.content}</ReactMarkdown>

                    {/* Display recommended product cards - Day14 Step7 */}
                    {msg.products && msg.products.length > 0 && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">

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
        {/* Responsive input area - Day15 */}
        <div className="border-t border-slate-700 p-3 sm:p-5">

          <div className="flex gap-2 sm:gap-3">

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
              disabled={loading}
              className="flex-1 min-w-0 bg-slate-800 border border-slate-700 focus:border-blue-500 outline-none rounded-xl p-3"
            />

            <button
              onClick={() => handleSend()}
              disabled={loading || !message.trim()}
              className="bg-blue-600 hover:bg-blue-700 px-4 sm:px-6 py-3 rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Sending..." : "Send"}
            </button>

          </div>

          {/* AI information note - Day15 */}
          <p className="text-xs text-slate-500 text-center mt-3">
            AI-generated recommendations. Please verify product details before making a decision.
          </p>

        </div>

      </div>
    </div>
  );
}
