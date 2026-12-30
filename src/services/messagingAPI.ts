import { BASE_URL } from "@/config/api";
import type {
    Conversation,
    DirectConversation,
    Message,
    PaginatedMessages,
} from "@/types/Messaging";
import { ApiError } from "./authAPI";

export async function getConversations(token: string): Promise<Conversation[]> {
  const response = await fetch(`${BASE_URL}/conversations`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      data.error || "Unable to Get Conversations",
      response.status,
    );
  }

  return data;
}

export async function getOrCreateDirectConversation(
  receiverId: string,
  token: string,
): Promise<DirectConversation> {
  const response = await fetch(`${BASE_URL}/conversations/direct`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ receiverId }),
  });
  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      data.error || "Unable to Get or Create a Direct Conversation",
      response.status,
    );
  }

  return data;
}

export async function getMessages(
  conversationId: string,
  token: string,
  before?: string,
): Promise<PaginatedMessages> {
  const MESSAGES_URL = before
    ? `${BASE_URL}/conversations/${conversationId}/messages?before=${before}`
    : `${BASE_URL}/conversations/${conversationId}/messages`;

  const response = await fetch(`${MESSAGES_URL}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(data.error || "Unable to Get Messages", response.status);
  }

  return data;
}

export async function sendMessage(
  conversationId: string,
  content: string,
  token: string,
): Promise<Message> {
  const response = await fetch(
    `${BASE_URL}/conversations/${conversationId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content }),
    },
  );
  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(data.error || "Unable to send Message", response.status);
  }

  return data;
}

export async function markMessagesAsRead(
  conversationId: string,
  messageIds: string[],
  token: string,
): Promise<{ markedCount: number }> {
  const response = await fetch(
    `${BASE_URL}/conversations/${conversationId}/read`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messageIds }),
    },
  );
  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      data.error || "Unable to Update Read Messages",
      response.status,
    );
  }

  return data;
}
