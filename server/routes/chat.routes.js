import express from "express";
import { chatController, getConversation } from "../controllers/chat.controller.js";

const router = express.Router();

router.post("/", chatController);
router.get("/:id", getConversation);

export default router;
