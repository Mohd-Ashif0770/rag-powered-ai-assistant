import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import BrandMark from "./BrandMark";

const ChatMessage = ({ message }) => {
  if (message.role === "user") {
    return (
      <div className="msg-row user">
        <div className="msg-bubble-user">{message.content}</div>
      </div>
    );
  }

  return (
    <div className="msg-row assistant">
      <div className="assistant-avatar" aria-hidden="true">
        <BrandMark />
      </div>

      {message.content ? (
        <div className="msg-markdown">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
        </div>
      ) : (
        <div className="thinking-chip">
          <svg className="thinking-spark" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3L14.5 9.5L21 12L14.5 14.5L12 21L9.5 14.5L3 12L9.5 9.5L12 3Z" />
          </svg>
          <span>AI is thinking...</span>
        </div>
      )}
    </div>
  );
};

export default ChatMessage;
