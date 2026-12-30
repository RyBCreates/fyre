import {
    getMessages,
    markMessagesAsRead,
    sendMessage,
} from "@/services/messagingAPI";
import type { Message } from "@/types/Messaging";
import { useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useRef, useState } from "react";

export function useMessages(
  conversationId: string,
  currentUserId: string | undefined,
) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGettingMessages, setIsGettingMessages] = useState(true);
  const [messagesLoadError, setMessagesLoadError] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  const [isSendingMessage, setIsSendingMessage] = useState(false);

  const [isLoadingOlderMessages, setIsLoadingOlderMessages] = useState(false);

  const paginationRef = useRef<{
    nextCursor: string | null;
    isLoading: boolean;
  } | null>(null);

  const markIncomingMessagesAsRead = useCallback(
    async (loadedMessages: Message[], token: string) => {
      if (!currentUserId) {
        return;
      }
      try {
        const incomingMessageIds = loadedMessages
          .filter((message) => message.senderId !== currentUserId)
          .map((message) => message.messageId);

        if (incomingMessageIds.length === 0) {
          return;
        }
        await markMessagesAsRead(conversationId, incomingMessageIds, token);
      } catch (error) {
        console.error("Failure to update messages as read", error);
      }
    },
    [conversationId, currentUserId],
  );

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const paginationSession = {
        nextCursor: null as string | null,
        isLoading: false,
      };

      paginationRef.current = paginationSession;

      setIsLoadingOlderMessages(false);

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

            await markIncomingMessagesAsRead(currentMessages.messages, token);

            if (isActive) {
              paginationSession.nextCursor = currentMessages.nextCursor;
            }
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
        paginationRef.current = null;
      };
    }, [conversationId, currentUserId, markIncomingMessagesAsRead]),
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

  const loadOlderMessages = async () => {
    const session = paginationRef.current;

    if (
      !session ||
      !session.nextCursor ||
      session.isLoading ||
      isGettingMessages ||
      messagesLoadError
    ) {
      return;
    }

    const cursor = session.nextCursor;

    session.isLoading = true;
    setIsLoadingOlderMessages(true);

    try {
      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      if (paginationRef.current !== session) {
        return;
      }

      const olderMessages = await getMessages(conversationId, token, cursor);

      if (paginationRef.current !== session) {
        return;
      }

      setMessages((previousMessages) => [
        ...previousMessages,
        ...olderMessages.messages,
      ]);

      session.nextCursor = olderMessages.nextCursor;

      setHasMore(olderMessages.hasMore);
      setNextCursor(olderMessages.nextCursor);

      await markIncomingMessagesAsRead(olderMessages.messages, token);
    } catch (error) {
      console.error("Failure to load older messages", error);
    } finally {
      if (paginationRef.current === session) {
        session.isLoading = false;
        setIsLoadingOlderMessages(false);
      }
    }
  };
  return {
    messages,
    isGettingMessages,
    messagesLoadError,
    isSendingMessage,
    isLoadingOlderMessages,
    loadOlderMessages,
    sendNewMessage,
  };
}
