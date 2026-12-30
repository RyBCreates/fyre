import { getMessages, sendMessage } from "@/services/messagingAPI";
import type { Message } from "@/types/Messaging";
import { useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";

export function useMessages(conversationId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGettingMessages, setIsGettingMessages] = useState(true);
  const [messagesLoadError, setMessagesLoadError] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  const [isSendingMessage, setIsSendingMessage] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadUserMessages = async () => {
        try {
          setIsGettingMessages(true);
          setMessagesLoadError(false);

          const token = await SecureStore.getItemAsync("fyre_session_token");

          if (!token) {
            throw new Error("No authentication token found");
          }

          const currentMessages = await getMessages(conversationId, token);

          if (isActive) {
            setMessages(currentMessages.messages);
            setHasMore(currentMessages.hasMore);
            setNextCursor(currentMessages.nextCursor);
          }
        } catch (error) {
          if (isActive) {
            setMessagesLoadError(true);
          }
        } finally {
          if (isActive) {
            setIsGettingMessages(false);
          }
        }
      };

      loadUserMessages();

      return () => {
        isActive = false;
      };
    }, [conversationId]),
  );

  const sendNewMessage = async (content: string) => {
    const normalizedContent = content.trim();

    if (normalizedContent === "") {
      throw new Error("Content must not be blank");
    }

    try {
      setIsSendingMessage(true);

      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const sentMessage = await sendMessage(
        conversationId,
        normalizedContent,
        token,
      );

      setMessages((previousMessages) => [sentMessage, ...previousMessages]);
    } finally {
      setIsSendingMessage(false);
    }
  };

  return {
    messages,
    isGettingMessages,
    messagesLoadError,
    hasMore,
    nextCursor,
    isSendingMessage,
    sendNewMessage,
  };
}
