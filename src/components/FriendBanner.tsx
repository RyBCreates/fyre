import type { Friend } from "@/types/Friend";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
    Alert,
    Animated,
    Easing,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

type FriendBannerProps = {
  friend: Friend;
  onRemoveFriend: () => Promise<void>;
  isRemovingFriend: boolean;
};

export default function FriendBanner({
  friend,
  onRemoveFriend,
  isRemovingFriend,
}: FriendBannerProps) {
  const animation = useRef(new Animated.Value(0)).current;

  const animatedHeight = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 75],
  });

  const router = useRouter();

  const [isExpanded, setIsExpanded] = useState(false);

  const handleExpandPress = () => {
    const nextExpanded = !isExpanded;

    setIsExpanded(nextExpanded);

    Animated.timing(animation, {
      toValue: nextExpanded ? 1 : 0,
      duration: 350,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  };

  const handleFriendBannerPress = () => {
    if (!friend.userId) {
      return;
    }

    router.push({
      pathname: "/runner/[id]",
      params: { id: friend.userId },
    });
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
            await onRemoveFriend();
          },
        },
      ],
    );
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.friendBanner}>
        <View style={styles.friendBannerContent}>
          <Pressable
            style={styles.friendBannerProfileInfo}
            onPress={handleFriendBannerPress}
          >
            <Ionicons
              name="person-outline"
              size={36}
              style={styles.avatar}
            ></Ionicons>
            <View>
              <Text style={styles.name}>{friend.displayName}</Text>
              <Text style={styles.viewProfileText}>View Profile</Text>
            </View>
          </Pressable>
          <View style={styles.iconContainer}>
            <Pressable style={styles.messagesIcon}>
              <Ionicons name="chatbubble-outline" size={25}></Ionicons>
            </Pressable>
            <Pressable onPress={handleExpandPress}>
              <Ionicons name="ellipsis-vertical" size={25}></Ionicons>
            </Pressable>
          </View>
        </View>
        <Animated.View
          style={{
            height: animatedHeight,
            opacity: animation,
            overflow: "hidden",
          }}
          pointerEvents={isExpanded ? "auto" : "none"}
        >
          <View style={styles.expandedMenuContent}>
            <Pressable
              style={[
                styles.deleteFriendButton,
                isRemovingFriend && { opacity: 0.5 },
              ]}
              onPress={handleRemoveFriendPress}
              disabled={isRemovingFriend}
            >
              <Text style={styles.deleteFriendButtonText}>Remove Friend</Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "flex-start",
    width: "100%",
  },
  friendBanner: {
    borderColor: "#000",
    borderWidth: 1,
    padding: 15,
    borderRadius: 5,
    backgroundColor: "#FFF",
    width: "100%",
    justifyContent: "space-between",
  },
  friendBannerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  friendBannerProfileInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: { backgroundColor: "#cdcdcd", borderRadius: 25, padding: 4 },
  name: {
    fontSize: 24,
    fontWeight: 500,
  },
  viewProfileText: { fontSize: 16, color: "#8f8f8f" },
  iconContainer: { flexDirection: "row", gap: 8 },
  messagesIcon: {},

  expandedMenuContent: { width: "80%", alignSelf: "center", paddingTop: 15 },
  deleteFriendButton: {
    backgroundColor: "#ef4949",
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
  },
  deleteFriendButtonText: {
    textAlign: "center",
    fontSize: 24,
  },
});
