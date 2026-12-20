import axios from "axios";

const chatClient = axios.create({
  baseURL: "/api/v1/chat",
  headers: { "Content-Type": "application/json" },
});

function authHeaders(accessToken) {
  return { headers: { Authorization: `Bearer ${accessToken}` } };
}

export function getChatApiErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || "Unable to reach Downbot. Please try again.";
  }
  if (error instanceof Error) return error.message;
  return "Unable to reach Downbot. Please try again.";
}

export async function listConversationsRequest(accessToken) {
  const { data } = await chatClient.get("/conversations", authHeaders(accessToken));
  return data.data.conversations;
}

export async function createConversationRequest(accessToken, title) {
  const { data } = await chatClient.post("/conversations", { title }, authHeaders(accessToken));
  return data.data.conversation;
}

export async function getConversationRequest(accessToken, conversationId) {
  const { data } = await chatClient.get(
    `/conversations/${encodeURIComponent(conversationId)}`,
    authHeaders(accessToken),
  );
  return data.data.conversation;
}

function parseSseFrame(frame) {
  let eventName = "message";
  const dataLines = [];

  for (const line of frame.split("\n")) {
    if (!line || line.startsWith(":")) continue;
    const separator = line.indexOf(":");
    const field = separator < 0 ? line : line.slice(0, separator);
    let value = separator < 0 ? "" : line.slice(separator + 1);
    if (value.startsWith(" ")) value = value.slice(1);
    if (field === "event") eventName = value;
    if (field === "data") dataLines.push(value);
  }

  if (!dataLines.length) return null;
  return { eventName, payload: JSON.parse(dataLines.join("\n")) };
}

export async function sendMessageStreamRequest(accessToken, conversationId, content, onToken) {
  const response = await fetch(
    `/api/v1/chat/conversations/${encodeURIComponent(conversationId)}/messages`,
    {
      method: "POST",
      headers: {
        Accept: "text/event-stream",
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content }),
    },
  );

  if (!response.ok) {
    let payload;
    try {
      payload = await response.json();
    } catch {
      throw new Error(`Chat request failed (${response.status}).`);
    }
    throw new Error(payload.message || `Chat request failed (${response.status}).`);
  }

  if (!response.body) throw new Error("Streaming is not supported by this browser.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let conversation = null;
  const handleFrame = (frame) => {
    const parsed = parseSseFrame(frame);
    if (!parsed) return;

    if (parsed.eventName === "token") {
      if (typeof parsed.payload.text !== "string") {
        throw new Error("Received an invalid chat stream event.");
      }
      onToken(parsed.payload.text);
    } else if (parsed.eventName === "error") {
      throw new Error(parsed.payload.message || "The chat stream failed.");
    } else if (parsed.eventName === "complete") {
      conversation = parsed.payload.conversation;
    }
  };

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (value) buffer += decoder.decode(value, { stream: true });
      if (done) buffer += decoder.decode();
      buffer = buffer.replace(/\r\n/g, "\n");

      let frameEnd = buffer.indexOf("\n\n");
      while (frameEnd !== -1) {
        handleFrame(buffer.slice(0, frameEnd));
        buffer = buffer.slice(frameEnd + 2);
        frameEnd = buffer.indexOf("\n\n");
      }

      if (done) {
        if (buffer.trim()) handleFrame(buffer);
        break;
      }
    }
  } finally {
    reader.releaseLock();
  }

  if (!conversation) throw new Error("The chat stream ended before completion.");
  return conversation;
}

export async function deleteConversationRequest(accessToken, conversationId) {
  const { data } = await chatClient.delete(
    `/conversations/${encodeURIComponent(conversationId)}`,
    authHeaders(accessToken),
  );
  return data;
}
