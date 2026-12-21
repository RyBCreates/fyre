import { sendFriendRequest } from "@/services/friendsAPI";
import { getPublicProfile } from "@/services/usersAPI";
import type { PublicProfile } from "@/types/PublicProfile";
import { useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RunnerProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isSending, setIsSending] = useState(false);
  const [requestSent, setRequestSent] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setProfile(null);
        setRequestSent(false);

        const token = await SecureStore.getItemAsync("fyre_session_token");

        if (!token) {
          throw new Error("No authentication token found");
        }

        if (!id) {
          throw new Error("No runner ID provided");
        }

        const publicProfile = await getPublicProfile(id, token);

        setProfile(publicProfile);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unable to load profile";

        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, [id]);

  const handleAddFriend = async (id: string) => {
    try {
      setIsSending(true);
      const token = await SecureStore.getItemAsync("fyre_session_token");
      if (!token) {
        throw new Error("No authentication token found");
      }

      if (!id) {
        throw new Error("No runner ID provided");
      }

      await sendFriendRequest(id, token);

      setRequestSent(true);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to send friend request";
      Alert.alert("Request Failed", message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View>
        <Text>Runner Profile</Text>
        {isLoading && <Text>Loading profile...</Text>}
        {error && <Text>{error}</Text>}
        {profile && (
          <View>
            <Text>{profile.displayName}</Text>
            <Pressable
              style={styles.friendRequestButton}
              onPress={() => {
                handleAddFriend(id);
              }}
              disabled={isSending || isLoading || requestSent}
            >
              <Text style={styles.friendRequestButtonText}>
                {isSending
                  ? "Sending Request..."
                  : requestSent
                    ? "Request Sent"
                    : "Add Friend"}
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FF6B35",
    flex: 1,
    justifyContent: "flex-start",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  friendRequestButton: {
    backgroundColor: "#ffd735",
    minWidth: 112,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  friendRequestButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
});
