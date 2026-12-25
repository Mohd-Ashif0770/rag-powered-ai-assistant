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



import { useEffect, useState } from "react";
import ChatWindow from "../components/ChatWindow";
import { sendMessage, getConversation } from "../apis/chat.api";
import BrandMark from "../components/BrandMark";

const ChatPage = ({ onNewChat }) => {
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [savedId] = useState(() => new URLSearchParams(window.location.search).get("conversation"));
  const [loading, setLoading] = useState(Boolean(savedId));

  // Open a saved chat from ?conversation=<id>
  useEffect(() => {
    if (!savedId) return;

    getConversation(savedId)
      .then((saved) => {
        setMessages(saved);
        setConversationId(savedId);
      })
      .catch((error) => {
        console.error("Load conversation error:", error);
        setMessages([{ role: "assistant", content: "Could not open that conversation." }]);
      })
      .finally(() => setLoading(false));
  }, [savedId]);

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
    <div className="app">
      <header className="header">
        <div className="brand">
          <BrandMark className="brand-mark" />
          <div className="brand-text">
            <h1 className="brand-title">OpenRouter AI</h1>
            <p className="brand-subtitle">Your AI assistant</p>
          </div>
        </div>

        <div className="header-actions">
          <button type="button" className="pill-btn" onClick={onNewChat} aria-label="Start a new chat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>New chat</span>
          </button>
        </div>
      </header>

      <ChatWindow
        messages={messages}
        onSend={handleSendMessage}
        loading={loading}
      />
    </div>
  );
};

export default ChatPage;
