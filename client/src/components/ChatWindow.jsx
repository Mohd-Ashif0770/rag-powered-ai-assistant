import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import { Bot } from "lucide-react";

const ChatWindow = ({ messages, onSend, loading }) => {
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <div className="bg-blue-100 text-blue-600 p-4 rounded-2xl mb-4">
              <Bot size={32} />
            </div>

            <h2 className="text-2xl font-semibold text-gray-800">
              How can I help you?
            </h2>

            <p className="text-gray-500 mt-2">
              Start a conversation with your AI assistant.
            </p>
          </div>
        ) : (
          messages.map((message, index) => (
            <ChatMessage key={index} message={message} />
          ))
        )}

        {loading && (
          <p className="text-sm text-gray-500 animate-pulse">
            AI is thinking...
          </p>
        )}
      </div>

      <div className="p-5 border-t border-gray-200">
        <ChatInput onSend={onSend} loading={loading} />

        <p className="text-xs text-gray-400 text-center mt-3">
          AI can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
};

export default ChatWindow;