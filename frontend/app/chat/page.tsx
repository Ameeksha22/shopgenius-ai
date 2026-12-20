"use client";
import { useState } from "react";

export default function ChatPage() {//chatbot page k component

  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);

  // Function to send user's message to backend
  async function handleSend() {

    // Check if message is empty
    if (!message.trim()) return;

    setLoading(true);

    try {
      // Send message to Next.js API
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      // Receive reply from backend
      const data = await response.json();

      // Store backend reply
      setReply(data.reply);

    } catch (error) {
      setReply("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">

      {/* Chatbot Heading */}
      <h1 className="text-3xl font-bold text-center mb-8">
        ShopGenius AI Assistant
      </h1>

      {/* Chatbot Container */}
      <div className="max-w-2xl mx-auto bg-slate-900 rounded-xl p-6">

        {/* Chat Message Area */}
<div className="h-80 overflow-y-auto border border-slate-700 rounded-lg p-4 mb-4">
          <p>Hi! How can I help you shop today?</p>
          {reply && <p className="mt-4">{reply}</p>}
        </div>

        {/* Message Input and Send Button */}
        <div className="flex gap-3">

          <input
            type="text"
            placeholder="Ask me anything..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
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