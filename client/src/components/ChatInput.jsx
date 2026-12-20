import { useState } from "react";
import { Send } from "lucide-react";

const ChatInput = ({ onSend, loading }) => {
  const [message, setMessage] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!message.trim() || loading) return;

    onSend(message.trim());
    setMessage("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex gap-3 border border-gray-200 rounded-2xl p-2 bg-white shadow-sm"
    >
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Ask anything..."
        className="flex-1 px-3 outline-none text-sm"
      />

      <button
        type="submit"
        disabled={loading || !message.trim()}
        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white p-3 rounded-xl"
      >
        <Send size={18} />
      </button>
    </form>
  );
};

export default ChatInput;