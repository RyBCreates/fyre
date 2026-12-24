import { getFriendsList, removeFriend } from "@/services/friendsAPI";
import type { Friend } from "@/types/Friend";
import { useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";

export function useFriends() {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [isGettingFriends, setIsGettingFriends] = useState(true);
  const [friendsLoadError, setFriendsLoadError] = useState(false);

  const [removingFriendId, setRemovingFriendId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      const loadUserFriends = async () => {
        try {
          setIsGettingFriends(true);
          setFriendsLoadError(false);

          const token = await SecureStore.getItemAsync("fyre_session_token");

          if (!token) {
            throw new Error("No authentication token found");
          }

          const currentFriends = await getFriendsList(token);

          setFriends(currentFriends);
        } catch (error) {
          setFriendsLoadError(true);
        } finally {
          setIsGettingFriends(false);
        }
      };

      loadUserFriends();
    }, []),
  );

  const removeExistingFriend = async (friendId: string) => {
    try {
      if (!friendId) {
        throw new Error("Id missing or not provided");
      }
      
      setRemovingFriendId(friendId);

      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      await removeFriend(friendId, token);

      setFriends((previousFriends) =>
        previousFriends.filter((friend) => friend.userId !== friendId),
      );
    } finally {
      setRemovingFriendId(null);
    }
  };

  return {
    friends,
    isGettingFriends,
    friendsLoadError,
    removingFriendId,
    removeExistingFriend,
  };
}
