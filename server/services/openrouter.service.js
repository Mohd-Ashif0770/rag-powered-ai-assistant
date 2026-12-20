const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
import SYSTEM_PROMPT from "../config/systemPrompt.js";

export const generateAIResponse = async (messages) => {
  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL,
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
       ...messages
      ]
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || "OpenRouter API request failed");
  }

  return data.choices[0].message.content;
};
