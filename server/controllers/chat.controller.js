import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import  {generateAIResponse} from "../services/openrouter.service.js";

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

    // Get AI response
    const aiResponse = await generateAIResponse(messages);

    // Save assistant response
    conversation.messages.push({
      role: "assistant",
      content: aiResponse,
    });

    await conversation.save();

    return res.status(200).json({
      success: true,
      conversationId: conversation._id,
      data: {
        reply: aiResponse,
      },
    });

  } catch (error) {
    console.error("Chat Controller Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to generate AI response",
    });
  }
};


