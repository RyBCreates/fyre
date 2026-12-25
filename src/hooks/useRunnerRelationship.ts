import {
    acceptFriendRequest,
    cancelFriendRequest,
    declineFriendRequest,
    getRelationshipStatus,
    removeFriend,
    sendFriendRequest,
} from "@/services/friendsAPI";
import type { RelationshipStatus } from "@/types/RelationshipStatus";
import { useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";

export function useRunnerRelationship(runnerId: string) {
  const [relationship, setRelationship] = useState<RelationshipStatus | null>(
    null,
  );

  const [isLoadingRelationship, setIsLoadingRelationship] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (isProcessing) {
        return;
      }
      let isActive = true;

      const loadUserRelationship = async () => {
        try {
          setRelationship(null);
          setIsLoadingRelationship(true);
          setErrorMessage(null);

          const token = await SecureStore.getItemAsync("fyre_session_token");

          if (!token) {
            throw new Error("No authentication token found");
          }

          const currentRelationshipStatus = await getRelationshipStatus(
            runnerId,
            token,
          );
          if (isActive) {
            setRelationship(currentRelationshipStatus);
          }
        } catch (error) {
          const message =
            error instanceof Error
              ? error.message
              : "Unable to load relationship status";
          if (isActive) {
            setErrorMessage(message);
          }
        } finally {
          if (isActive) {
            setIsLoadingRelationship(false);
          }
        }
      };

      loadUserRelationship();

      return () => {
        isActive = false;
      };
    }, [runnerId, isProcessing]),
  );

  const sendRequest = async () => {
    try {
      setIsProcessing(true);

      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }
      await sendFriendRequest(runnerId, token);

      setRelationship("outgoingPending");
    } finally {
      setIsProcessing(false);
    }
  };

  const cancelRequest = async () => {
    try {
      setIsProcessing(true);

      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }
      await cancelFriendRequest(runnerId, token);

      setRelationship("none");
    } finally {
      setIsProcessing(false);
    }
  };

  const acceptRequest = async () => {
    try {
      setIsProcessing(true);

      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }
      await acceptFriendRequest(runnerId, token);

      setRelationship("friends");
    } finally {
      setIsProcessing(false);
    }
  };

  const declineRequest = async () => {
    try {
      setIsProcessing(true);

      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }
      await declineFriendRequest(runnerId, token);

      setRelationship("canReconsider");
    } finally {
      setIsProcessing(false);
    }
  };

  const removeExistingFriend = async () => {
    try {
      setIsProcessing(true);

      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }
      await removeFriend(runnerId, token);

      setRelationship("none");
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    relationship,
    isLoadingRelationship,
    isProcessing,
    errorMessage,
    sendRequest,
    cancelRequest,
    acceptRequest,
    declineRequest,
    removeExistingFriend,
  };
}
