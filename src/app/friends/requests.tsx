import { acceptFriendRequest, getFriendRequests } from "@/services/friendsAPI";
import type { IncomingFriendRequest } from "@/types/IncomingFriendRequest";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FriendRequests() {
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [incomingRequests, setIncomingRequests] = useState<
    IncomingFriendRequest[]
  >([]);

  const [acceptingSenderId, setAcceptingSenderId] = useState<string | null>(
    null,
  );

  useEffect(() => {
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
  }, []);

  const handleAcceptPress = async (senderId: string) => {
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
    } catch (error) {
      Alert.alert(
        "Something went wrong",
        "Could not accept friend request, please try again",
      );
    } finally {
      setAcceptingSenderId(null);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.friendRequestsContent}>
        {isLoading && <Text>Loading requests...</Text>}
        {errorMessage && <Text>{errorMessage}</Text>}
        {!isLoading && !errorMessage && incomingRequests.length === 0 && (
          <Text>No Pending Friend Requests</Text>
        )}
        {incomingRequests.map((request) => (
          <View key={request.senderId} style={styles.incomingRequest}>
            <View style={styles.incomingRequestTextContent}>
              <Text style={styles.incomingRequestSender}>
                {request.senderDisplayName}
              </Text>
              <Text style={styles.incomingRequestStatus}>{request.status}</Text>
            </View>
            <View style={styles.incomingRequestButtons}>
              <Pressable
                style={styles.incomingRequestAcceptButton}
                onPress={() => handleAcceptPress(request.senderId)}
                disabled={acceptingSenderId !== null}
              >
                <Text style={styles.incomingRequestAcceptButtonText}>
                  Accept
                </Text>
              </Pressable>
              <Pressable
                style={styles.incomingRequestDeclineButton}
                disabled={true}
              >
                <Text style={styles.incomingRequestDeclineButtonText}>
                  Decline
                </Text>
              </Pressable>
            </View>
          </View>
        ))}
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
    width: "100%",
  },
  friendRequestsContent: { width: "100%", gap: 10, alignItems: "center" },
  incomingRequest: {
    width: "85%",
    gap: 5,
    backgroundColor: "#FFF",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
  },
  incomingRequestTextContent: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  incomingRequestSender: { fontSize: 24 },
  incomingRequestStatus: { fontSize: 18 },
  incomingRequestButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  incomingRequestAcceptButton: {
    borderColor: "#000",
    borderWidth: 1,
    padding: 5,
    borderRadius: 5,
    width: "40%",
  },
  incomingRequestAcceptButtonText: {
    textAlign: "center",
    fontSize: 18,
  },
  incomingRequestDeclineButton: {
    borderColor: "#000",
    borderWidth: 1,
    padding: 5,
    borderRadius: 5,
    width: "40%",
  },
  incomingRequestDeclineButtonText: { textAlign: "center", fontSize: 18 },
});
