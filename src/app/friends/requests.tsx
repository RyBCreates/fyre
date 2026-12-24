import { useFriendRequests } from "@/hooks/useFriendRequests";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FriendRequests() {
  const {
    isLoading,
    errorMessage,
    incomingRequests,
    acceptingSenderId,
    decliningSenderId,
    declineRequest,
    acceptRequest,
  } = useFriendRequests();

  const isProcessingRequest =
    acceptingSenderId !== null || decliningSenderId !== null;

  const handleAcceptPress = async (senderId: string) => {
    try {
      await acceptRequest(senderId);
    } catch (error) {
      Alert.alert(
        "Something went wrong",
        "Could not accept friend request, please try again",
      );
    }
  };

  const handleDeclinePress = async (senderId: string) => {
    try {
      await declineRequest(senderId);
    } catch (error) {
      Alert.alert(
        "Something went wrong",
        "Could not decline friend request, please try again",
      );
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
                disabled={isProcessingRequest}
              >
                <Text style={styles.incomingRequestAcceptButtonText}>
                  Accept
                </Text>
              </Pressable>
              <Pressable
                style={styles.incomingRequestDeclineButton}
                onPress={() => handleDeclinePress(request.senderId)}
                disabled={isProcessingRequest}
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
