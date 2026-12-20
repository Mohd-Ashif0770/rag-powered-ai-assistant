import { Bot, User } from "lucide-react";

const ChatMessage = ({ message }) => {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex gap-3 mb-6 ${
        isUser ? "justify-end" : "justify-start"
      }`}
    >
      {!isUser && (
        <div className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0">
          <Bot size={20} />
        </div>
      )}

      <div
        className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-6 ${
          isUser
            ? "bg-blue-600 text-white"
            : "bg-gray-100 text-gray-800"
        }`}
      >
        {message.content}
      </div>

      {isUser && (
        <div className="w-9 h-9 rounded-full bg-gray-800 text-white flex items-center justify-center shrink-0">
          <User size={20} />
        </div>
      )}
    </div>
  );
};

export default ChatMessage;