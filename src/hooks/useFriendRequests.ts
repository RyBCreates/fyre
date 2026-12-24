import {
    acceptFriendRequest,
    declineFriendRequest,
    getFriendRequests,
} from "@/services/friendsAPI";
import type { IncomingFriendRequest } from "@/types/IncomingFriendRequest";
import { useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";

export function useFriendRequests() {
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [incomingRequests, setIncomingRequests] = useState<
    IncomingFriendRequest[]
  >([]);
  const [acceptingSenderId, setAcceptingSenderId] = useState<string | null>(
    null,
  );
  const [decliningSenderId, setDecliningSenderId] = useState<string | null>(
    null,
  );

  useFocusEffect(
    useCallback(() => {
      const loadFriendRequests = async () => {
        try {
          setIsLoading(true);
          setErrorMessage(null);
          setIncomingRequests([]);

          const token = await SecureStore.getItemAsync("fyre_session_token");

          if (!token) {
            throw new Error("No authentication token found");
          }

          const friendRequests = await getFriendRequests(token);
          setIncomingRequests(friendRequests);
        } catch (error) {
          const message =
            error instanceof Error
              ? error.message
              : "Unable to load friend requests";

          setErrorMessage(message);
        } finally {
          setIsLoading(false);
        }
      };
      loadFriendRequests();
    }, []),
  );

  const acceptRequest = async (senderId: string) => {
    try {
      setAcceptingSenderId(senderId);

      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      await acceptFriendRequest(senderId, token);

      setIncomingRequests((previousRequests) =>
        previousRequests.filter((request) => request.senderId !== senderId),
      );
    } finally {
      setAcceptingSenderId(null);
    }
  };

  const declineRequest = async (senderId: string) => {
    try {
      setDecliningSenderId(senderId);

      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      await declineFriendRequest(senderId, token);

      setIncomingRequests((previousRequests) =>
        previousRequests.filter((request) => request.senderId !== senderId),
      );
    } finally {
      setDecliningSenderId(null);
    }
  };

  return {
    isLoading,
    errorMessage,
    incomingRequests,
    acceptingSenderId,
    decliningSenderId,
    acceptRequest,
    declineRequest,
  };
}
