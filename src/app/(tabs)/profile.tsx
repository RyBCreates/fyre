import ActivityCard from "@/components/ActivityCard";
import Avatar from "@/components/Avatar";
import StatsCard from "@/components/StatsCard";
import { AuthContext } from "@/context/AuthContext";
import { getFriendsList } from "@/services/friendsAPI";
import type { Activity } from "@/types/Activity";
import type { Friend } from "@/types/Friend";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useFocusEffect, useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useContext, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Profile() {
  const router = useRouter();

  const [activities, setActivities] = useState<Activity[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);

  const [miles, setMiles] = useState(0);
  const [totalRuns, setTotalRuns] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [isGettingFriends, setIsGettingFriends] = useState(true);
  const [friendsLoadError, setFriendsLoadError] = useState(false);

  const handleSettingsPress = () => {
    router.push("/settings");
  };

  const value = `${miles} miles`;
  const detailValue = String(totalRuns);

  const auth = useContext(AuthContext);

  if (auth === null) {
    throw new Error("Auth Provider is missing");
  }

  const currentUser = auth.currentUser;

  useFocusEffect(
    useCallback(() => {
      const loadUserInfo = async () => {
        try {
          let loadedNewData = false;
          const savedUserData = await AsyncStorage.getItem("fyreUserData");
          const savedMiles = await AsyncStorage.getItem("fyreMiles");
          const savedTotalRuns = await AsyncStorage.getItem("fyreTotalRuns");
          const savedActivities = await AsyncStorage.getItem("fyreActivities");

          if (savedUserData !== null) {
            try {
              const parsedUserData = JSON.parse(savedUserData);
              if (
                parsedUserData !== null &&
                typeof parsedUserData === "object" &&
                !Array.isArray(parsedUserData)
              ) {
                const validMiles =
                  Number.isFinite(parsedUserData.miles) &&
                  parsedUserData.miles >= 0;
                const validTotalRuns =
                  Number.isFinite(parsedUserData.totalRuns) &&
                  Number.isInteger(parsedUserData.totalRuns) &&
                  parsedUserData.totalRuns >= 0;
                const validActivities = Array.isArray(
                  parsedUserData.activities,
                );

                if (validMiles && validTotalRuns && validActivities) {
                  setMiles(parsedUserData.miles);
                  setTotalRuns(parsedUserData.totalRuns);
                  setActivities(parsedUserData.activities);
                  loadedNewData = true;
                } else {
                  setLoadError(true);
                }
              } else {
                setLoadError(true);
              }
            } catch (error) {
              console.error("Invalid Saved User Data", error);
              setLoadError(true);
            }
          }
          if (!loadedNewData) {
            if (savedMiles !== null) {
              setMiles(Number(savedMiles));
            }
            if (savedTotalRuns !== null) {
              setTotalRuns(Number(savedTotalRuns));
            }
            if (savedActivities !== null) {
              try {
                const parsedActivities = JSON.parse(savedActivities);
                if (Array.isArray(parsedActivities)) {
                  setActivities(parsedActivities);
                }
              } catch (error) {
                console.error("Invalid legacy activity data:", error);
                setLoadError(true);
              }
            }
          }
        } catch (err) {
          console.error("An error has occured", err);
          setLoadError(true);
        } finally {
          setIsLoading(false);
        }
      };
      loadUserInfo();
    }, []),
  );

  const handleIncomingRequestsPress = () => {
    router.push("/friends/requests");
  };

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

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.profileHeader}>
          {currentUser && (
            <Text style={styles.profileTitle}>{currentUser.displayName}</Text>
          )}
          <Pressable
            onPress={handleSettingsPress}
            style={styles.settingsButton}
          >
            <Ionicons name="settings-outline" size={24} />
          </Pressable>
        </View>
        <View style={[styles.allTimeStatsSection, styles.section]}>
          <Text style={[styles.statsTitle, styles.sectionTitle]}>
            All Time Stats:
          </Text>
          <StatsCard
            title="All Time Distance"
            value={value}
            detailLabel="Completed Runs"
            detailValue={detailValue}
          />
        </View>
        {!isLoading && !loadError && activities.length === 0 && (
          <Text style={styles.noActivities}>
            No Activities Yet, Your first run will show up here!
          </Text>
        )}
        {!isLoading &&
          activities.length > 0 &&
          activities
            .slice(-3)
            .toReversed()
            .map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
        <View style={styles.section}>
          <View style={styles.friendsListHeader}>
            <Text style={styles.friendsListTitle}>
              Friends {friends.length > 0 ? `- (${friends.length})` : ""}
            </Text>
            <Pressable
              style={styles.friendRequests}
              onPress={handleIncomingRequestsPress}
            >
              <Text style={styles.friendRequestsText}>Incoming Requests</Text>
            </Pressable>
          </View>
          <View style={styles.friendsListAvatars}>
            {friendsLoadError && <Text>Could not load friends list</Text>}
            {isGettingFriends && <ActivityIndicator />}
            {!isGettingFriends && !friendsLoadError && friends.length === 0 && (
              <Text style={styles.noActivities}>No Friends Yet!</Text>
            )}
            {!isGettingFriends &&
              !friendsLoadError &&
              friends.length > 0 &&
              friends.map((friend) => (
                <Avatar key={friend.userId} friend={friend} />
              ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FF6B35",
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: 20,
    gap: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 20,
    alignItems: "center",
  },
  profileHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "90%",
  },
  profileTitle: {
    fontSize: 24,
  },
  section: { width: "100%" },
  sectionTitle: {
    fontSize: 32,
    width: "100%",
    fontWeight: "bold",
    alignSelf: "flex-start",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    paddingLeft: 20,
    marginBottom: 10,
  },
  settingsButton: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsText: { fontSize: 24 },
  allTimeStatsSection: {},
  statsTitle: {},
  noActivities: {
    paddingHorizontal: 20,
    textAlign: "center",
  },
  friendsListHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    marginBottom: 10,
  },
  friendsListTitle: {
    fontSize: 24,
    fontWeight: "bold",
    alignSelf: "flex-start",
    paddingLeft: 20,
  },
  friendRequests: {},
  friendRequestsText: { fontSize: 16, textDecorationLine: "underline" },
  friendsListAvatars: { flexDirection: "row", gap: 8 },
});
