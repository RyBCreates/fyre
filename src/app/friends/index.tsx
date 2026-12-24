import FriendBanner from "@/components/FriendBanner";
import { useFriendRequests } from "@/hooks/useFriendRequests";
import { useFriends } from "@/hooks/useFriends";
import { useRouter } from "expo-router";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FriendsList() {
  const router = useRouter();

  const {
    friends,
    isGettingFriends,
    friendsLoadError,
    removingFriendId,
    removeExistingFriend,
  } = useFriends();

  const { isLoading, errorMessage, incomingRequests } = useFriendRequests();

  const handleIncomingRequestsPress = () => {
    router.push("/friends/requests");
  };

  const handleRemoveFriend = async (friendId: string) => {
    try {
      await removeExistingFriend(friendId);
    } catch (error) {
      Alert.alert(
        "Something went wrong",
        "Could not remove friend, please try again",
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.friendsListContent}>
        <Text style={styles.friendsTitle}>Friends</Text>
        <Pressable
          style={styles.incomingRequestsButton}
          onPress={handleIncomingRequestsPress}
        >
          <Text style={styles.incomingRequestsText}>Incoming Requests</Text>
          {!isLoading && !errorMessage && (
            <Text style={styles.incomingRequestsNumber}>
              {incomingRequests.length}
            </Text>
          )}
        </Pressable>
        <Text style={styles.friendsListTitle}>
          All Friends ({friends.length})
        </Text>
        <View style={styles.friendsListBanners}>
          {friendsLoadError && <Text>Could not load friends list</Text>}
          {isGettingFriends && <ActivityIndicator />}
          {!isGettingFriends && !friendsLoadError && friends.length === 0 && (
            <Text style={styles.noContent}>No Friends Yet!</Text>
          )}
          {!isGettingFriends && !friendsLoadError && friends.length > 0 && (
            <FlatList
              data={friends}
              keyExtractor={(friend) => friend.userId}
              renderItem={({ item }) => (
                <FriendBanner
                  friend={item}
                  onRemoveFriend={() => handleRemoveFriend(item.userId)}
                  isRemovingFriend={removingFriendId !== null}
                />
              )}
            />
          )}
        </View>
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
  friendsListContent: { width: "100%", gap: 10, flex: 1 },
  friendsTitle: {
    fontSize: 28,
    borderBottomColor: "#000",
    borderBottomWidth: 1,
    paddingHorizontal: 20,
    fontWeight: 500,
  },
  incomingRequestsButton: {
    backgroundColor: "#FFF",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 15,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 10,
    borderWidth: 1,
  },
  incomingRequestsText: { fontSize: 22 },
  incomingRequestsNumber: {
    backgroundColor: "#FF6B35",
    padding: 6,
    borderRadius: 25,
  },
  friendsListTitle: {
    fontSize: 24,
    borderBottomColor: "#000",
    borderBottomWidth: 1,
    paddingHorizontal: 20,
  },

  friendsListBanners: { width: "100%", flex: 1 },
  noContent: {
    paddingHorizontal: 20,
    textAlign: "center",
  },
});
