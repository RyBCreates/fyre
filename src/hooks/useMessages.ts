import {
  getMessages,
  markMessagesAsRead,
  sendMessage,
} from "@/services/messagingAPI";
import { socket } from "@/services/socket";
import type {
  Message,
  MessageReadEvent,
} from "@/types/Messaging";
import { useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useRef, useState } from "react";

type ConversationSession = {
  conversationId: string;
  userId: string | undefined;
  nextCursor: string | null;
  isLoading: boolean;
  pendingMessages: Message[] | null;
  readReceipts: Map<string, string>;
};

function applyReadReceipt(
  message: Message,
  receipts: Map<string, string>,
): Message {
  const readAt = receipts.get(message.messageId);

  return readAt ? { ...message, readAt } : message;
}

export function useMessages(
  conversationId: string,
  currentUserId: string | undefined,
) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isGettingMessages, setIsGettingMessages] = useState(true);
  const [messagesLoadError, setMessagesLoadError] = useState(false);
  const [isSendingMessage, setIsSendingMessage] = useState(false);
  const [isLoadingOlderMessages, setIsLoadingOlderMessages] =
    useState(false);

  const [refreshVersion, setRefreshVersion] = useState(0);

  const paginationRef = useRef<ConversationSession | null>(null);
  const sendingRef = useRef(false);

  const markIncomingMessagesAsRead = useCallback(
    async (loadedMessages: Message[], token: string) => {
      if (!currentUserId) {
        return;
      }

      try {
        const incomingMessageIds = loadedMessages
          .filter((message) => message.senderId !== currentUserId)
          .map((message) => message.messageId);

        for (let i = 0; i < incomingMessageIds.length; i += 100) {
          await markMessagesAsRead(
            conversationId,
            incomingMessageIds.slice(i, i + 100),
            token,
          );
        }
      } catch (error) {
        console.error("Failure to update messages as read", error);
      }
    },
    [conversationId, currentUserId],
  );

  const addMessage = useCallback((newMessage: Message) => {
    const session = paginationRef.current;

    if (
      !session ||
      newMessage.conversationId !== session.conversationId
    ) {
      return;
    }

    if (session.pendingMessages !== null) {
      session.pendingMessages.push(newMessage);
      return;
    }

    const updatedMessage = applyReadReceipt(
      newMessage,
      session.readReceipts,
    );

    setMessages((previousMessages) => {
      const alreadyExists = previousMessages.some(
        (message) => message.messageId === updatedMessage.messageId,
      );

      if (alreadyExists) {
        return previousMessages;
      }

      return [updatedMessage, ...previousMessages];
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      let sessionToken: string | null = null;

      const session: ConversationSession = {
        conversationId,
        userId: currentUserId,
        nextCursor: null,
        isLoading: false,
        pendingMessages: [],
        readReceipts: new Map(),
      };

      paginationRef.current = session;

      setIsLoadingOlderMessages(false);

      const handleNewMessage = (newMessage: Message) => {
        if (
          !isActive ||
          newMessage.conversationId !== conversationId
        ) {
          return;
        }

        addMessage(newMessage);

        if (session.pendingMessages === null && sessionToken) {
          void markIncomingMessagesAsRead([newMessage], sessionToken);
        }
      };

      const handleReadReceipt = (event: MessageReadEvent) => {
        if (
          !isActive ||
          !currentUserId ||
          event.conversationId !== conversationId ||
          event.readerId === currentUserId
        ) {
          return;
        }

        const receivedReceipts = new Map<string, string>();

        for (const receipt of event.receipts) {
          session.readReceipts.set(
            receipt.messageId,
            receipt.readAt,
          );

          receivedReceipts.set(
            receipt.messageId,
            receipt.readAt,
          );
        }

        setMessages((previousMessages) =>
          previousMessages.map((message) =>
            message.senderId === currentUserId
              ? applyReadReceipt(message, receivedReceipts)
              : message,
          ),
        );
      };

      const handleReconnect = () => {
        if (isActive) {
          setRefreshVersion((previous) => previous + 1);
        }
      };

      const loadUserMessages = async () => {
        try {
          setIsGettingMessages(true);
          setMessagesLoadError(false);

          const token =
            await SecureStore.getItemAsync("fyre_session_token");

          if (!token) {
            throw new Error("No authentication token found");
          }

          const currentMessages = await getMessages(
            conversationId,
            token,
          );

          if (!isActive) {
            return;
          }

          sessionToken = token;

          const initialMessages = [...currentMessages.messages];

          for (const message of session.pendingMessages ?? []) {
            const alreadyExists = initialMessages.some(
              (item) => item.messageId === message.messageId,
            );

            if (!alreadyExists) {
              initialMessages.unshift(message);
            }
          }

          session.pendingMessages = null;
          session.nextCursor = currentMessages.nextCursor;

          const updatedMessages = initialMessages.map((message) =>
            applyReadReceipt(message, session.readReceipts),
          );

          setMessages(updatedMessages);

          await markIncomingMessagesAsRead(updatedMessages, token);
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

      socket.on("message:new", handleNewMessage);
      socket.on("message:read", handleReadReceipt);
      socket.on("connect", handleReconnect);

      void loadUserMessages();

      return () => {
        isActive = false;

        if (paginationRef.current === session) {
          paginationRef.current = null;
        }

        socket.off("message:new", handleNewMessage);
        socket.off("message:read", handleReadReceipt);
        socket.off("connect", handleReconnect);
      };
    }, [
      conversationId,
      currentUserId,
      markIncomingMessagesAsRead,
      addMessage,
      refreshVersion,
    ]),
  );

  const sendNewMessage = async (content: string) => {
    const normalizedContent = content.trim();

    if (!normalizedContent) {
      throw new Error("Content must not be blank");
    }

    if (sendingRef.current) {
      throw new Error("A message is already being sent");
    }

    if (!paginationRef.current) {
      throw new Error("Conversation is not active");
    }

    sendingRef.current = true;
    setIsSendingMessage(true);

    try {
      const token =
        await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const sentMessage = await sendMessage(
        conversationId,
        normalizedContent,
        token,
      );

      const session = paginationRef.current;

      if (
        session?.conversationId === conversationId &&
        session.userId === currentUserId
      ) {
        addMessage(sentMessage);
      }
    } finally {
      sendingRef.current = false;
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
      const token =
        await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      if (paginationRef.current !== session) {
        return;
      }

      const olderMessages = await getMessages(
        conversationId,
        token,
        cursor,
      );

      if (paginationRef.current !== session) {
        return;
      }

      const updatedMessages = olderMessages.messages.map(
        (message) => applyReadReceipt(message, session.readReceipts),
      );

      setMessages((previousMessages) => {
        const existingIds = new Set(
          previousMessages.map((message) => message.messageId),
        );

        const uniqueOlderMessages = updatedMessages.filter(
          (message) => !existingIds.has(message.messageId),
        );

        return [...previousMessages, ...uniqueOlderMessages];
      });

      session.nextCursor = olderMessages.nextCursor;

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