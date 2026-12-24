// import { useState } from "react";
// import ChatWindow from "../components/ChatWindow";
// import { sendMessage } from "../apis/chat.api";
// import { Bot } from "lucide-react";

// const ChatPage = () => {
//   const [messages, setMessages] = useState([]);
//   const [conversationId, setConversationId] = useState(null);
//   const [loading, setLoading] = useState(false);

//   const handleSendMessage = async (message) => {
//     const userMessage = {
//       role: "user",
//       content: message,
//     };

//     setMessages((prev) => [...prev, userMessage]);
//     setLoading(true);

//     try {
//       const response = await sendMessage(
//         message,
//         conversationId
//       );

//       setConversationId(response.conversationId);

//       const assistantMessage = {
//         role: "assistant",
//         content: response.data.reply,
//       };

//       setMessages((prev) => [...prev, assistantMessage]);

//     } catch (error) {
//       console.error("Chat error:", error);

//       setMessages((prev) => [
//         ...prev,
//         {
//           role: "assistant",
//           content: "Something went wrong. Please try again.",
//         },
//       ]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="h-screen bg-gray-50 flex flex-col">

//       <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 gap-3">
//         <div className="bg-blue-600 text-white p-2 rounded-lg">
//           <Bot size={22} />
//         </div>

//         <div>
//           <h1 className="font-semibold text-gray-800">
//             OpenRouter AI
//           </h1>
//           <p className="text-xs text-gray-500">
//             Your AI assistant
//           </p>
//         </div>
//       </header>

//       <main className="flex-1 min-h-0 max-w-4xl w-full mx-auto">
//         <ChatWindow
//           messages={messages}
//           onSend={handleSendMessage}
//           loading={loading}
//         />
//       </main>

//     </div>
//   );
// };

// export default ChatPage;



import { useState } from "react";
import ChatWindow from "../components/ChatWindow";
import { sendMessage } from "../apis/chat.api";
import { Bot } from "lucide-react";

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSendMessage = async (message) => {
    if (!message.trim() || loading) return;

    // Add user message and empty assistant message
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: message,
      },
      {
        role: "assistant",
        content: "",
      },
    ]);

    setLoading(true);

    try {
      const newConversationId = await sendMessage(
        message,
        conversationId,
        (chunk) => {
          // Append each incoming chunk to the assistant message
          setMessages((prev) => {
            const updatedMessages = [...prev];
            const lastIndex = updatedMessages.length - 1;

            updatedMessages[lastIndex] = {
              ...updatedMessages[lastIndex],
              content:
                updatedMessages[lastIndex].content + chunk,
            };

            return updatedMessages;
          });
        }
      );

      if (newConversationId) {
        setConversationId(newConversationId);
      }

    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => {
        const updatedMessages = [...prev];
        const lastIndex = updatedMessages.length - 1;

        updatedMessages[lastIndex] = {
          ...updatedMessages[lastIndex],
          content: "Something went wrong. Please try again.",
        };

        return updatedMessages;
      });

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col">

      <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 gap-3">
        <div className="bg-blue-600 text-white p-2 rounded-lg">
          <Bot size={22} />
        </div>

        <div>
          <h1 className="font-semibold text-gray-800">
            OpenRouter AI
          </h1>

          <p className="text-xs text-gray-500">
            Your AI assistant
          </p>
        </div>
      </header>

      <main className="flex-1 min-h-0 max-w-4xl w-full mx-auto">
        <ChatWindow
          messages={messages}
          onSend={handleSendMessage}
          loading={loading}
        />
      </main>

    </div>
  );
};

export default ChatPage;
