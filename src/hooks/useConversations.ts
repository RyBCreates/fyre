import { getConversations } from "@/services/messagingAPI";
import type { Conversation } from "@/types/Messaging";
import { useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isGettingConversations, setIsGettingConversations] = useState(true);
  const [conversationsLoadError, setConversationsLoadError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      const loadUserConversations = async () => {
        try {
          setIsGettingConversations(true);
          setConversationsLoadError(false);

          const token = await SecureStore.getItemAsync("fyre_session_token");

          if (!token) {
            throw new Error("No authentication token found");
          }

          const currentConversations = await getConversations(token);

          if (isActive) {
            setConversations(currentConversations);
          }
        } catch (error) {
          if (isActive) {
            setConversationsLoadError(true);
          }
        } finally {
          if (isActive) {
            setIsGettingConversations(false);
          }
        }
      };

      loadUserConversations();

      return () => {
        isActive = false;
      };
    }, []),
  );

  return {
    conversations,
    isGettingConversations,
    conversationsLoadError,
  };
}
