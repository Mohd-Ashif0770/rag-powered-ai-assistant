
// import SYSTEM_PROMPT from "../config/systemPrompt.js";

// import weatherTool from "../tools/weather.tool.js";
// import getWeather from "./weather.service.js";

// import emailTool from "../tools/email.tool.js";
// import sendEmail from "./email.service.js";

// const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

// export const generateAIResponse = async (messages) => {
//   // Add system prompt
//   let conversationMessages = [
//     {
//       role: "system",
//       content: SYSTEM_PROMPT,
//     },
//     ...messages,
//   ];

//   // First LLM request
//   let response = await fetch(OPENROUTER_URL, {
//     method: "POST",
//     headers: {
//       Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       model: process.env.OPENROUTER_MODEL,
//       messages: conversationMessages,
//       tools: [weatherTool, emailTool],
//       tool_choice: "auto",
//     }),
//   });

//   let data = await response.json();

//   if (!response.ok) {
//     throw new Error(data.error?.message || "OpenRouter request failed");
//   }

//   let assistantMessage = data.choices[0].message;

//   // Check whether LLM requested a tool
//   if (assistantMessage.tool_calls?.length) {
//     // Add LLM tool request to conversation
//     conversationMessages.push(assistantMessage);

//     // Execute requested tools
//     for (const toolCall of assistantMessage.tool_calls) {
//       const toolName = toolCall.function.name;

//       const args = JSON.parse(toolCall.function.arguments);

//       let toolResult;

//       switch (toolName) {
//         case "get_weather":
//           toolResult = await getWeather(args.city);
//           break;

//         case "send_email":
//           toolResult = await sendEmail({
//             to: args.to,
//             subject: args.subject,
//             text: args.text,
//           });
//           break;

//         default:
//           throw new Error(`Unknown tool: ${toolName}`);
//       }

//       // Send tool result back to LLM
//       conversationMessages.push({
//         role: "tool",
//         tool_call_id: toolCall.id,
//         content: JSON.stringify(toolResult),
//       });
//     }

//     // Second LLM request
//     response = await fetch(OPENROUTER_URL, {
//       method: "POST",
//       headers: {
//         Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         model: process.env.OPENROUTER_MODEL,
//         messages: conversationMessages,
//       }),
//     });

//     data = await response.json();

//     if (!response.ok) {
//       throw new Error(data.error?.message || "OpenRouter request failed");
//     }

//     assistantMessage = data.choices[0].message;
//   }

//   return assistantMessage.content;
// };



const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

export const generateAIResponse = async (messages, onChunk) => {
  const conversationMessages = [
    // {
    //   role: "system",
    //   content: SYSTEM_PROMPT,
    // },
    ...messages,
  ];

  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL,
      messages: conversationMessages,
      stream: true,
    }),
  });

  // Handle API errors
  if (!response.ok) {
    const error = await response.json();
    throw new Error(
      error.error?.message || "OpenRouter request failed"
    );
  }

  if (!response.body) {
    throw new Error("OpenRouter returned an empty response stream");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";
  let fullResponse = "";

  // Process each SSE event received from OpenRouter
  const processEvent = (event) => {
    const lines = event.split(/\r?\n/);

    for (const line of lines) {
      if (!line.startsWith("data:")) continue;

      const value = line.slice(5).trim();

      if (!value || value === "[DONE]") continue;

      const data = JSON.parse(value);
      const content = data.choices?.[0]?.delta?.content;

      if (content) {
        fullResponse += content;

        // Send each generated chunk to Express
        onChunk(content);
      }
    }
  };

  // Read the stream
  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split(/\r?\n\r?\n/);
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

  return fullResponse;
};