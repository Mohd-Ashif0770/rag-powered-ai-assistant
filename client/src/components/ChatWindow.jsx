import { useEffect, useRef } from "react";
import BrandMark from "./BrandMark";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";

const STARTERS = [
  ["Write a TypeScript fetch helper", "Write a clean TypeScript fetch helper with timeout support"],
  ["Compare REST and GraphQL", "Compare REST and GraphQL in a short summary"],
  ["Simplify a chat interface", "Give me 3 ideas to simplify a chat interface"],
];

const ChatWindow = ({ messages, onSend, loading }) => {
  const stage = useRef(null);

  useEffect(() => {
    stage.current.scrollTop = stage.current.scrollHeight;
  }, [messages]);

  return (
    <>
      <main className="chat-stage" ref={stage} aria-live="polite">
        <div className="chat-column">
          {messages.length === 0 ? (
            <section className="empty-state">
              <div className="empty-chip" aria-hidden="true">
                <BrandMark />
              </div>
              <h2 className="empty-title">How can I help you?</h2>
              <p className="empty-subtitle">Start a conversation with your AI assistant.</p>
              <div className="starters">
                {STARTERS.map(([label, prompt]) => (
                  <button key={label} type="button" className="starter-pill" onClick={() => onSend(prompt)}>
                    {label}
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <div className="messages">
              {messages.map((message, index) => (
                <ChatMessage key={index} message={message} />
              ))}
            </div>
          )}
        </div>
      </main>

      <footer className="composer-dock">
        <ChatInput onSend={onSend} loading={loading} />
        <p className="disclaimer">AI can make mistakes. Verify important information.</p>
      </footer>
    </>
  );
};

export default ChatWindow;
