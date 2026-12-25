import { useState } from "react";
import ChatPage from "./pages/ChatPage";

function App() {
  const [chat, setChat] = useState(0);

  // A new key remounts the page, so a reply still streaming from the old chat is dropped.
  const newChat = () => {
    window.history.replaceState(null, "", window.location.pathname);
    setChat((n) => n + 1);
    requestAnimationFrame(() => document.querySelector(".composer-input")?.focus());
  };

  return <ChatPage key={chat} onNewChat={newChat} />;
}

export default App;
