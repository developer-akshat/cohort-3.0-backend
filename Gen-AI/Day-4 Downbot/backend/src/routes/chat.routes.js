import { Router } from "express";
import { body, param } from "express-validator";
import {
  createConversation,
  deleteConversation,
  getConversation,
  listConversations,
  sendMessage,
} from "../controller/chat.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

const chatRouter = Router();

chatRouter.use(requireAuth);
chatRouter.get("/conversations", listConversations);
chatRouter.post(
  "/conversations",
  body("title").optional().isString().withMessage("Title must be text").bail()
    .trim().isLength({ min: 1, max: 80 }).withMessage("Title must be between 1 and 80 characters"),
  validate,
  createConversation,
);
chatRouter.get(
  "/conversations/:conversationId",
  param("conversationId").isMongoId().withMessage("Invalid conversation ID"),
  validate,
  getConversation,
);
chatRouter.delete(
  "/conversations/:conversationId",
  param("conversationId").isMongoId().withMessage("Invalid conversation ID"),
  validate,
  deleteConversation,
);
chatRouter.post(
  "/conversations/:conversationId/messages",
  param("conversationId").isMongoId().withMessage("Invalid conversation ID"),
  body("content").isString().withMessage("Message must be text").bail()
    .trim().notEmpty().withMessage("Message cannot be empty").bail()
    .isLength({ max: 8000 }).withMessage("Message must be 8000 characters or fewer"),
  validate,
  sendMessage,
);

export function createChatRouter() {
  return chatRouter;
}
