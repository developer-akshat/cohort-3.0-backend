import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import { ConversationModel } from "../models/conversation.model.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";

function writeSseEvent(res, event, data) {
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

function getChunkText(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";

  return content
    .map((part) => (typeof part === "string" ? part : part.type === "text" ? part.text || "" : ""))
    .join("");
}

function serializeConversation(conversation) {
  return {
    id: String(conversation._id),
    title: conversation.title,
    updatedAt: conversation.updatedAt,
    messages: conversation.messages.map((message) => ({
      id: String(message._id),
      role: message.role,
      content: message.content,
      createdAt: message.createdAt,
    })),
  };
}

async function findUserConversation(conversationId, userId) {
  if (!mongoose.isValidObjectId(conversationId)) {
    throw new AppError(400, "Invalid conversation ID");
  }

  const conversation = await ConversationModel.findOne({
    _id: conversationId,
    userId,
  });
  if (!conversation) throw new AppError(404, "Conversation not found");
  return conversation;
}

export const listConversations = asyncHandler(async (req, res) => {
  const conversations = await ConversationModel.find({ userId: req.user._id })
    .sort({ updatedAt: -1 })
    .select("title updatedAt")
    .lean();

  return sendSuccess(
    res,
    200,
    "Conversations loaded",
    {
      conversations: conversations.map((conversation) => ({
        id: String(conversation._id),
        title: conversation.title,
        updatedAt: conversation.updatedAt,
      })),
    },
  );
});

export const createConversation = asyncHandler(async (req, res) => {
  const conversation = await ConversationModel.create({
    userId: req.user._id,
    title: req.body.title?.trim() || "New chat",
  });

  return sendSuccess(res, 201, "Conversation created", {
    conversation: serializeConversation(conversation),
  });
});

export const getConversation = asyncHandler(async (req, res) => {
  const conversation = await findUserConversation(req.params.conversationId, req.user._id);
  return sendSuccess(res, 200, "Conversation loaded", {
    conversation: serializeConversation(conversation),
  });
});

export const deleteConversation = asyncHandler(async (req, res) => {
  const conversation = await findUserConversation(req.params.conversationId, req.user._id);
  await conversation.deleteOne();
  return sendSuccess(res, 200, "Conversation deleted", {});
});

export const sendMessage = asyncHandler(async (req, res) => {
  if (!env.cohereApiKey) {
    throw new AppError(
      503,
      "AI chat is not configured. Add COHERE_API_KEY to the backend environment.",
    );
  }

  const conversation = await findUserConversation(req.params.conversationId, req.user._id);
  const content = req.body.content.trim();
  const history = conversation.messages.slice(-20).map((message) =>
    message.role === "user"
      ? new HumanMessage(message.content)
      : new AIMessage(message.content),
  );
  const model = new ChatOpenAI({
    model: "command-a-plus-05-2026",
    apiKey: env.cohereApiKey,
    configuration: {
      baseURL: "https://api.cohere.ai/compatibility/v1",
    },
  });

  res.status(200).set({
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.flushHeaders();

  const abortController = new AbortController();
  res.on("close", () => {
    if (!res.writableEnded) abortController.abort();
  });

  let answer = "";
  try {
    const stream = await model.stream(
      [
        new SystemMessage(
          "You are Downbot, a thoughtful and helpful AI assistant. Be clear, friendly, and honest about uncertainty.",
        ),
        ...history,
        new HumanMessage(content),
      ],
      { signal: abortController.signal },
    );

    for await (const chunk of stream) {
      if (abortController.signal.aborted) return;
      const text = getChunkText(chunk.content);
      if (!text) continue;
      answer += text;
      writeSseEvent(res, "token", { text });
    }
  } catch (error) {
    if (abortController.signal.aborted) return;
    console.error("LangChain stream failed:", error);
    writeSseEvent(res, "error", {
      message: "The AI service could not complete your message. Please try again.",
    });
    return res.end();
  }

  if (!answer.trim()) {
    writeSseEvent(res, "error", {
      message: "The AI service returned an empty response. Please try again.",
    });
    return res.end();
  }

  if (abortController.signal.aborted || res.destroyed) return;

  if (conversation.title === "New chat") {
    conversation.title = content.slice(0, 77) + (content.length > 77 ? "..." : "");
  }
  conversation.messages.push(
    { role: "user", content },
    { role: "assistant", content: answer },
  );

  try {
    await conversation.save();
  } catch (error) {
    console.error("Could not save streamed conversation:", error);
    writeSseEvent(res, "error", {
      message: "The response was generated but could not be saved. Please try again.",
    });
    return res.end();
  }

  writeSseEvent(res, "complete", {
    conversation: serializeConversation(conversation),
  });
  return res.end();
});
