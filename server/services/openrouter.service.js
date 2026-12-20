import SYSTEM_PROMPT from "../config/systemPrompt.js";
import weatherTool from "../tools/weather.tool.js";
import getWeather from "./weather.service.js";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

// - First LLM request = Decides which tool to use.
// - Backend = Actually executes the tool.
// - Second LLM request = Uses the tool result to prepare the final answer.

export const generateAIResponse = async (messages) => {
  // Add system prompt
  let conversationMessages = [
    {
      role: "system",
      content: SYSTEM_PROMPT,
    },
    ...messages,
  ];

  // First LLM request
  let response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL,
      messages: conversationMessages,
      tools: [weatherTool],
      tool_choice: "auto",
    }),
  });

  let data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "OpenRouter request failed");
  }

  let assistantMessage = data.choices[0].message;

  // Check whether LLM requested a tool
  if (assistantMessage.tool_calls?.length) {
    // Add LLM tool request to conversation
    conversationMessages.push(assistantMessage);

    // Execute requested tools
    for (const toolCall of assistantMessage.tool_calls) {
      const toolName = toolCall.function.name;

      const args = JSON.parse(toolCall.function.arguments);

      let toolResult;

      if (toolName === "get_weather") {
        toolResult = await getWeather(args.city);
      } else {
        throw new Error(`Unknown tool: ${toolName}`);
      }

      // Send tool result back to LLM
      conversationMessages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: JSON.stringify(toolResult),
      });
    }

    // Second LLM request
    response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL,
        messages: conversationMessages,
      }),
    });

    data = await response.json();

    if (!response.ok) {
      throw new Error(data.error?.message || "OpenRouter request failed");
    }

    assistantMessage = data.choices[0].message;
  }

  return assistantMessage.content;
};
