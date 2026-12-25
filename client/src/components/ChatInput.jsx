import { useLayoutEffect, useRef, useState } from "react";

const ChatInput = ({ onSend, loading }) => {
  const [message, setMessage] = useState("");
  const input = useRef(null);

  useLayoutEffect(() => {
    input.current.style.height = "auto";
    input.current.style.height = `${Math.min(input.current.scrollHeight, 180)}px`;
  }, [message]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!message.trim() || loading) return;

    onSend(message.trim());
    setMessage("");
  };

  const handleKeyDown = (e) => {
    // isComposing: Enter that confirms IME text must not send
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      handleSubmit(e);
    }
  };

  return (
    <form className="composer-form" onSubmit={handleSubmit}>
      <textarea
        ref={input}
        className="composer-input"
        rows="1"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask anything..."
        aria-label="Ask anything"
      />

      <button type="submit" className="send-btn" disabled={loading || !message.trim()} aria-label="Send message">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <line x1="22" y1="2" x2="11" y2="13" />
          <polygon points="22 2 15 22 11 13 2 9 22 2" />
        </svg>
      </button>
    </form>
  );
};

export default ChatInput;
