import { useRunnerRelationship } from "@/hooks/useRunnerRelationship";
import { getOrCreateDirectConversation } from "@/services/messagingAPI";
import { getPublicProfile } from "@/services/usersAPI";
import type { PublicProfile } from "@/types/PublicProfile";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RunnerProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <RunnerProfileContent key={id} id={id} />;
}

function RunnerProfileContent({ id }: { id: string }) {
  const animation = useRef(new Animated.Value(0)).current;

  const animatedHeight = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 75],
  });

  const router = useRouter();

  const {
    relationship,
    isLoadingRelationship,
    isProcessing,
    errorMessage,
    sendRequest,
    cancelRequest,
    acceptRequest,
    declineRequest,
    removeExistingFriend,
  } = useRunnerRelationship(id);

  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isManagingFriendship, setIsManagingFriendship] = useState(false);

  const [isStartingConversation, setIsStartingConversation] = useState(false);

  useEffect(() => {
    let isActive = true;

    const loadProfile = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setProfile(null);

        const token = await SecureStore.getItemAsync("fyre_session_token");

        if (!token) {
          throw new Error("No authentication token found");
        }

        if (!id) {
          throw new Error("No runner ID provided");
        }

        const publicProfile = await getPublicProfile(id, token);

        if (isActive) {
          setProfile(publicProfile);
        }
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unable to load profile";

        if (isActive) {
          setError(message);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    loadProfile();
    return () => {
      isActive = false;
    };
  }, [id]);

  const handleAddFriend = async () => {
    try {
      await sendRequest();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to send friend request";
      Alert.alert("Request Failed", message);
    }
  };

  const handleCancelRequest = async () => {
    try {
      await cancelRequest();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to cancel friend request";
      Alert.alert("Request Failed", message);
    }
  };

  const handleAcceptPress = async () => {
    try {
      await acceptRequest();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to Accept Request";
      Alert.alert("Request failed", message);
    }
  };

  const handleDeclinePress = async () => {
    try {
      await declineRequest();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to Decline Request";
      Alert.alert("Request failed", message);
    }
  };

  const handleManageFriendshipPress = () => {
    const nextManagingFriendshipPress = !isManagingFriendship;

    setIsManagingFriendship(nextManagingFriendshipPress);

    Animated.timing(animation, {
      toValue: nextManagingFriendshipPress ? 1 : 0,
      duration: 350,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  };

  const handleRemoveFriendPress = () => {
    Alert.alert(
      "Remove friend",
      "Are you sure you want to remove this friend?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove Friend",
          style: "destructive",
          onPress: async () => {
            try {
              await removeExistingFriend();
              setIsManagingFriendship(false);
              animation.setValue(0);
            } catch (error) {
              const message =
                error instanceof Error
                  ? error.message
                  : "Failed to Remove friend";
              Alert.alert("Request failed", message);
            }
          },
        },
      ],
    );
  };

  const handleStartConversation = async () => {
    try {
      setIsStartingConversation(true);

      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const conversation = await getOrCreateDirectConversation(id, token);

      router.push({
        pathname: "/conversation/[id]",
        params: { id: conversation.conversationId },
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to Get or Create Direct Conversation";
      Alert.alert("Request failed", message);
    } finally {
      setIsStartingConversation(false);
    }
  };

  const renderRelationshipActions = () => {
    switch (relationship) {
      case "none":
      case "canReconsider":
        return (
          <Pressable
            style={[
              styles.relationshipStatusButton,
              styles.sendFriendRequestButton,
            ]}
            onPress={handleAddFriend}
            disabled={isProcessing}
          >
            <Ionicons name="add" size={20}></Ionicons>
            <Text style={styles.friendRequestButtonText}>Add Friend</Text>
          </Pressable>
        );

      case "outgoingPending":
        return (
          <Pressable
            style={[
              styles.relationshipStatusButton,
              styles.cancelFriendRequestButton,
            ]}
            onPress={handleCancelRequest}
            disabled={isProcessing}
          >
            <Text
              style={[
                styles.friendRequestButtonText,
                styles.cancelFriendRequestButtonText,
              ]}
            >
              Cancel Request
            </Text>
          </Pressable>
        );

      case "unavailable":
        return (
          <Pressable
            style={[
              styles.relationshipStatusButton,
              styles.disabledFriendRequestButton,
            ]}
            disabled={true}
          >
            <Text style={styles.friendRequestButtonText}>
              Request Unavailable
            </Text>
          </Pressable>
        );

      case "incomingPending":
        return (
          <View style={styles.relationshipButtonContainer}>
            <Pressable
              style={[
                styles.relationshipStatusButton,
                styles.acceptFriendRequestButton,
              ]}
              onPress={handleAcceptPress}
              disabled={isProcessing}
            >
              <Text style={styles.friendRequestButtonText}>Accept</Text>
            </Pressable>
            <Pressable
              style={[
                styles.relationshipStatusButton,
                styles.declineFriendRequestButton,
              ]}
              onPress={handleDeclinePress}
              disabled={isProcessing}
            >
              <Text
                style={[
                  styles.friendRequestButtonText,
                  styles.declineFriendRequestButtonText,
                ]}
              >
                Decline
              </Text>
            </Pressable>
          </View>
        );

      case "friends":
        return (
          <View>
            <View style={[styles.relationshipButtonContainer]}>
              <Pressable
                style={[
                  styles.relationshipStatusButton,
                  styles.messageFriendButton,
                ]}
                onPress={handleStartConversation}
                disabled={isStartingConversation}
              >
                <Ionicons name="chatbubble-outline"></Ionicons>
                <Text style={styles.friendRequestButtonText}>Message</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.relationshipStatusButton,
                  styles.manageFriendshipButton,
                ]}
                onPress={handleManageFriendshipPress}
                disabled={isProcessing}
              >
                <Text style={styles.friendRequestButtonText}>
                  Manage Friendship
                </Text>
              </Pressable>
            </View>

            <Animated.View
              style={{
                height: animatedHeight,
                opacity: animation,
                overflow: "hidden",
              }}
              pointerEvents={isManagingFriendship ? "auto" : "none"}
            >
              <Pressable
                style={styles.removeFriendButton}
                onPress={handleRemoveFriendPress}
                disabled={isProcessing}
              >
                <Text>Remove Friend</Text>
              </Pressable>
            </Animated.View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.profileContent}>
        <Ionicons name="person-circle-outline" size={80}></Ionicons>
        {isLoading && <Text>Loading profile...</Text>}
        {error && <Text>{error}</Text>}
        {profile && (
          <View style={styles.profileDetails}>
            <Text style={styles.profileName}>{profile.displayName}</Text>
            {isLoadingRelationship && <ActivityIndicator />}
            {errorMessage && <Text>{errorMessage}</Text>}
            {!isLoadingRelationship &&
              !errorMessage &&
              renderRelationshipActions()}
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
    paddingTop: 40,
    paddingHorizontal: 20,
  },
  profileContent: { alignItems: "center" },
  profileDetails: { width: "100%" },
  profileName: { textAlign: "center", fontSize: 24 },
  relationshipStatusButton: {
    backgroundColor: "#ffd735",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    flexDirection: "row",
    gap: 4,
  },

  friendRequestButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },

  sendFriendRequestButton: { width: "100%" },
  sendFriendRequestButtonText: { textAlign: "center" },
  cancelFriendRequestButton: { backgroundColor: "#fff", width: "100%" },
  cancelFriendRequestButtonText: { color: "red" },
  disabledFriendRequestButton: {},
  relationshipButtonContainer: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  acceptFriendRequestButton: { flex: 1 },
  declineFriendRequestButton: { flex: 1, backgroundColor: "#FFF" },
  declineFriendRequestButtonText: { color: "red" },
  messageFriendButton: { flex: 1 },
  manageFriendshipButton: { flex: 1, backgroundColor: "#FFF" },
  removeFriendButton: {
    backgroundColor: "red",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
    borderWidth: 1,
  },
});
