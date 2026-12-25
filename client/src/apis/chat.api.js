// import api from "./axios";

// export const sendMessage = async (message, conversationId) => {
//   const response = await api.post(`/chat`, {
//     message,
//     conversationId,
//   });

//   return response.data;
// };



import api from "./axios";

export const sendMessage = async (
  message,
  conversationId,
  onChunk
) => {
  const response = await fetch(api.getUri({ url: "/chat" }), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message,
      conversationId,
    }),
  });

  // Handle HTTP errors before reading the stream
  if (!response.ok) {
    const error = await response.json();

    throw new Error(
      error.message || "Failed to send message"
    );
  }

  if (!response.body) {
    throw new Error("Streaming is not supported");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";
  let completedConversationId = conversationId;

  // Process one SSE event
  const processEvent = (event) => {
    const lines = event.split("\n");

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;

      const data = JSON.parse(line.slice(6));

      if (data.type === "chunk") {
        onChunk(data.content);
      }

      if (data.type === "done") {
        completedConversationId = data.conversationId;
      }

      if (data.type === "error") {
        throw new Error(data.message);
      }
    }
  };

  // Read incoming stream
  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    // Normalize line endings
    buffer = buffer.replace(/\r\n/g, "\n");

    const events = buffer.split("\n\n");

    buffer = events.pop() || "";

    for (const event of events) {
      processEvent(event);
    }
  }

  // Process remaining buffered data
  buffer += decoder.decode();

  if (buffer.trim()) {
    processEvent(buffer);
  }

  return completedConversationId;
};

export const getConversation = async (id) => {
  const { data } = await api.get(`/chat/${encodeURIComponent(id)}`);
  return data.messages;
};
