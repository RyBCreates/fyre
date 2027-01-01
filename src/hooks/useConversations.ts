import { getConversations } from "@/services/messagingAPI";
import { socket } from "@/services/socket";
import type { Conversation } from "@/types/Messaging";
import { useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isGettingConversations, setIsGettingConversations] =
    useState(true);
  const [conversationsLoadError, setConversationsLoadError] =
    useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      let isLoading = false;
      let refreshRequested = false;
      let hasLoaded = false;

      const loadUserConversations = async () => {
        if (!isActive) {
          return;
        }

        if (isLoading) {
          refreshRequested = true;
          return;
        }

        isLoading = true;

        if (!hasLoaded) {
          setIsGettingConversations(true);
          setConversationsLoadError(false);
        }

        try {
          const token =
            await SecureStore.getItemAsync("fyre_session_token");

          if (!token) {
            throw new Error("No authentication token found");
          }

          const currentConversations = await getConversations(token);

          if (isActive) {
            setConversations(currentConversations);
            setConversationsLoadError(false);
            hasLoaded = true;
          }
        } catch (error) {
          if (isActive && !hasLoaded) {
            setConversationsLoadError(true);
          }

          console.error("Unable to load conversations", error);
        } finally {
          isLoading = false;

          if (isActive) {
            setIsGettingConversations(false);

            if (refreshRequested) {
              refreshRequested = false;
              void loadUserConversations();
            }
          }
        }
      };

      const refreshConversations = () => {
        void loadUserConversations();
      };

      socket.on("message:new", refreshConversations);
      socket.on("message:read", refreshConversations);
      socket.on("connect", refreshConversations);

      void loadUserConversations();

      return () => {
        isActive = false;

        socket.off("message:new", refreshConversations);
        socket.off("message:read", refreshConversations);
        socket.off("connect", refreshConversations);
      };
    }, []),
  );

  return {
    conversations,
    isGettingConversations,
    conversationsLoadError,
  };
}