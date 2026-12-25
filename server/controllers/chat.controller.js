// import mongoose from "mongoose";
// import Conversation from "../models/Conversation.js";
// import  {generateAIResponse} from "../services/openrouter.service.js";

// export const chatController = async (req, res) => {
//   try {
//     const { message, conversationId } = req.body;

//     // Validate message
//     if (!message || typeof message !== "string" || !message.trim()) {
//       return res.status(400).json({
//         success: false,
//         message: "Message is required",
//       });
//     }

//     let conversation;

//     // Find existing conversation
//     if (conversationId) {
//       if (!mongoose.Types.ObjectId.isValid(conversationId)) {
//         return res.status(400).json({
//           success: false,
//           message: "Invalid conversation ID",
//         });
//       }

//       conversation = await Conversation.findById(conversationId);

//       if (!conversation) {
//         return res.status(404).json({
//           success: false,
//           message: "Conversation not found",
//         });
//       }
//     } else {
//       // Create new conversation
//       conversation = await Conversation.create({
//         messages: [],
//       });
//     }

//     // Save user message
//     conversation.messages.push({
//       role: "user",
//       content: message.trim(),
//     });

//     // Prepare conversation history
//     const messages = conversation.messages.map((msg) => ({
//       role: msg.role,
//       content: msg.content,
//     }));

//     // Get AI response
//     const aiResponse = await generateAIResponse(messages);

//     // Save assistant response
//     conversation.messages.push({
//       role: "assistant",
//       content: aiResponse,
//     });

//     await conversation.save();

//     return res.status(200).json({
//       success: true,
//       conversationId: conversation._id,
//       data: {
//         reply: aiResponse,
//       },
//     });

//   } catch (error) {
//     console.error("Chat Controller Error:", error.message);

//     return res.status(500).json({
//       success: false,
//       message: "Failed to generate AI response",
//     });
//   }
// };




import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import { generateAIResponse } from "../services/openrouter.service.js";

export const chatController = async (req, res) => {
  try {
    const { message, conversationId } = req.body;

    // Validate message
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    let conversation;

    // Find existing conversation
    if (conversationId) {
      if (!mongoose.Types.ObjectId.isValid(conversationId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid conversation ID",
        });
      }

      conversation = await Conversation.findById(conversationId);

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: "Conversation not found",
        });
      }
    } else {
      // Create new conversation
      conversation = await Conversation.create({
        messages: [],
      });
    }

    // Save user message
    conversation.messages.push({
      role: "user",
      content: message.trim(),
    });

    // Prepare conversation history
    const messages = conversation.messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    // Set SSE headers
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");

    res.flushHeaders();

    let aiResponse = "";

    // Stream AI response
    await generateAIResponse(messages, (chunk) => {
      aiResponse += chunk;

      res.write(
        `data: ${JSON.stringify({
          type: "chunk",
          content: chunk,
        })}\n\n`
      );
    });

    // Save complete assistant response
    conversation.messages.push({
      role: "assistant",
      content: aiResponse,
    });

    await conversation.save();

    // Notify client that streaming is complete
    res.write(
      `data: ${JSON.stringify({
        type: "done",
        conversationId: conversation._id,
      })}\n\n`
    );

    res.end();

  } catch (error) {
    console.error("Chat Controller Error:", error.message);

    if (res.headersSent) {
      res.write(
        `data: ${JSON.stringify({
          type: "error",
          message: "Failed to generate AI response",
        })}\n\n`
      );

      return res.end();
    }

    return res.status(500).json({
      success: false,
      message: "Failed to generate AI response",
    });
  }
};

export const getConversation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid conversation ID" });
    }

    const conversation = await Conversation.findById(id);

    if (!conversation) {
      return res.status(404).json({ success: false, message: "Conversation not found" });
    }

    return res.status(200).json({
      success: true,
      messages: conversation.messages.map(({ role, content }) => ({ role, content })),
    });
  } catch (error) {
    console.error("Get Conversation Error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to load conversation" });
  }
};
