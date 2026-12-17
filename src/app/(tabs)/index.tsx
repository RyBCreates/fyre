import FilterMenu from "@/components/FilterMenu";
import Header from "@/components/Header";
import RunEventCard from "@/components/RunEventCard";
import { BASE_URL } from "@/config/api";
import type { DifficultyFilter } from "@/types/DifficultyFilter";
import type { RunEvent } from "@/types/RunEvent";
import { useFocusEffect, useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useRef, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const router = useRouter();

  const [difficultyFilter, setDifficultyFilter] =
    useState<DifficultyFilter>("all");

  const [runsNeedRefresh, setRunsNeedRefresh] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");

  const [hasMoreRuns, setHasMoreRuns] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [runevents, setRunEvents] = useState<RunEvent[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  const [isLoadingRuns, setIsLoadingRuns] = useState(false);

  const [pendingRunIds, setPendingRunIds] = useState<Set<string>>(new Set());

  const pendingJoinRequestsRef = useRef<Set<string>>(new Set());
  const isLoadingMoreRef = useRef(false);
  const filterVersionRef = useRef(0);

  const handleToggleJoin = async (event: RunEvent) => {
    if (pendingJoinRequestsRef.current.has(event.id) || runsNeedRefresh) {
      return;
    }
    try {
      pendingJoinRequestsRef.current.add(event.id);
      setPendingRunIds((previous) => {
        const updated = new Set(previous);
        updated.add(event.id);
        return updated;
      });
      const method = event.isJoined ? "DELETE" : "POST";
      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${BASE_URL}/runs/${event.id}/join`, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to update attendance: ${response.status}`);
      }

      try {
        await fetchRuns();
      } catch (error) {
        setRunsNeedRefresh(true);
        console.error("Error fetching runs after update", error);
        Alert.alert("Network Error", "Would you like to try again?", [
          { text: "Cancel" },
          {
            text: "Retry",
            onPress: async () => {
              try {
                await fetchRuns();
              } catch (error) {
                setRunsNeedRefresh(true);
                console.error("Retry failed", error);

                Alert.alert(
                  "Still Unable to Refresh",
                  "Your attendance may have changed, but we couldn't retrieve the latest information. Please try again when your connection is restored.",
                );
              }
            },
          },
        ]);
      }
    } catch (error) {
      console.error("Error updating attendance", error);
      Alert.alert("An error has occurred", "Attendance not updated");
    } finally {
      pendingJoinRequestsRef.current.delete(event.id);
      setPendingRunIds((previous) => {
        const updated = new Set(previous);
        updated.delete(event.id);
        return updated;
      });
    }
  };

  const handleRefreshRuns = async () => {
    try {
      await fetchRuns();
    } catch (error) {
      console.error("Something went wrong with the refresh", error);
      Alert.alert(
        "Something went wrong",
        "Please check your connection and try again",
      );
    }
  };

  const handleHostRunPress = () => {
    router.push("/host-run");
  };

  const handleProfilePress = () => {
    router.push("/profile");
  };

  const fetchRuns = useCallback(async () => {
    const versionAtStart = filterVersionRef.current;

    try {
      setIsLoadingRuns(true);

      const query =
        difficultyFilter === "all" ? "" : `?difficulty=${difficultyFilter}`;

      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${BASE_URL}/runs${query}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch runs: ${response.status}`);
      }

      const fetchedRuns: unknown = await response.json();

      if (!Array.isArray(fetchedRuns)) {
        throw new Error("Expected an array of running events");
      }
      if (versionAtStart !== filterVersionRef.current) {
        return;
      }

      setRunEvents(fetchedRuns);
      setHasMoreRuns(fetchedRuns.length === 10);
      setRunsNeedRefresh(false);
    } catch (error) {
      console.error("Error fetching runs", error);
      throw error;
    } finally {
      if (versionAtStart === filterVersionRef.current) {
        setIsLoadingRuns(false);
      }
    }
  }, [difficultyFilter]);

  const handleLoadMore = async () => {
    if (isLoadingMoreRef.current || runsNeedRefresh || !hasMoreRuns) {
      return;
    }
    try {
      const versionAtStart = filterVersionRef.current;

      isLoadingMoreRef.current = true;
      setIsLoadingMore(true);
      const offset = runevents.length;
      const query =
        difficultyFilter === "all"
          ? `?offset=${offset}`
          : `?difficulty=${difficultyFilter}&offset=${offset}`;

      const token = await SecureStore.getItemAsync("fyre_session_token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      const response = await fetch(`${BASE_URL}/runs${query}`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error("Error Loading more Run Events");
      }

      const fetchedMoreRuns: unknown = await response.json();
      if (!Array.isArray(fetchedMoreRuns)) {
        throw new Error("Expected an array of running events");
      }

      if (versionAtStart !== filterVersionRef.current) {
        return;
      }
      setRunEvents((previous) => [...previous, ...fetchedMoreRuns]);
      setHasMoreRuns(fetchedMoreRuns.length === 10);
    } catch (error) {
      console.error("There was an error loading more", error);
    } finally {
      setIsLoadingMore(false);
      isLoadingMoreRef.current = false;
    }
  };

  const handleDifficultyChange = (difficulty: DifficultyFilter) => {
    if (difficulty === difficultyFilter) {
      return;
    }
    filterVersionRef.current += 1;
    setDifficultyFilter(difficulty);
    setRunEvents([]);
    setHasMoreRuns(false);
  };

  useFocusEffect(
    useCallback(() => {
      const loadRuns = async () => {
        try {
          await fetchRuns();
        } catch (error) {
          console.error("Failed to load run events", error);
          setRunsNeedRefresh(true);
        } finally {
          setIsLoading(false);
        }
      };
      loadRuns();
    }, [fetchRuns]),
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header onProfilePress={handleProfilePress} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.secondaryTitle}>Find Your Next Run</Text>

        <FilterMenu
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          handleDifficultyChange={handleDifficultyChange}
          difficultyFilter={difficultyFilter}
        />

        {runsNeedRefresh && (
          <View style={styles.refreshButtonContainer}>
            <Text style={styles.refreshButtonWarningTitle}>
              Unable to load running events
            </Text>
            <Text style={styles.refreshButtonWarningSubtitle}>
              {runevents.length === 0
                ? "Running Events aren't available right now."
                : "Some information may be outdated"}
            </Text>
            <Pressable style={styles.refreshButton} onPress={handleRefreshRuns}>
              <Text style={styles.refreshButtonText}>Refresh</Text>
            </Pressable>
          </View>
        )}
        {isLoadingRuns && (
          <View style={styles.runsLoadingContainer}>
            <ActivityIndicator size="large" color="#FFFFFF" />
            <Text style={styles.runsLoadingText}>
              Loading running events...
            </Text>
          </View>
        )}

        {!isLoading &&
          runevents.length > 0 &&
          runevents.map((event) => (
            <RunEventCard
              key={event.id}
              event={event}
              isJoined={event.isJoined}
              onJoinPress={() => handleToggleJoin(event)}
              isPending={pendingRunIds.has(event.id)}
              isRefreshRequired={runsNeedRefresh}
              onCardPress={() =>
                router.push({
                  pathname: "/run/[id]",
                  params: { id: event.id },
                })
              }
            />
          ))}
        {hasMoreRuns && !isLoading && !runsNeedRefresh && (
          <Pressable
            style={[styles.loadMoreButton, isLoadingMore && { opacity: 0.5 }]}
            onPress={handleLoadMore}
            disabled={isLoadingMore}
          >
            <Text>{isLoadingMore ? "Loading" : "Load More Runs"}</Text>
          </Pressable>
        )}
      </ScrollView>

      {!isLoading && (
        <View style={styles.buttonContainer}>
          <Pressable style={styles.hostButton} onPress={handleHostRunPress}>
            <Text style={styles.hostButtonText}>Host a Run</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FF6B35",
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 12,
    gap: 20,
  },
  scrollView: {
    flex: 1,
    width: "100%",
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 20,
    alignItems: "center",
  },
  secondaryTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    marginTop: 12,
  },

  runsLoadingContainer: {
    width: "90%",
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 24,
  },
  runsLoadingText: {
    fontSize: 18,
    color: "#FFFFFF",
    textAlign: "center",
  },
  loadMoreButton: { backgroundColor: "#FFF", borderRadius: 25, padding: 20 },
  buttonContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  hostButton: { backgroundColor: "#FFF", borderRadius: 25, padding: 20 },
  hostButtonText: {
    color: "#000000",
    fontSize: 28,
    fontWeight: "bold",
  },
  refreshButtonContainer: {
    alignItems: "center",
    gap: 10,
    width: "80%",
  },
  refreshButtonWarningTitle: {
    fontSize: 24,
    fontWeight: "bold",
  },
  refreshButtonWarningSubtitle: { fontSize: 18 },
  refreshButton: {
    backgroundColor: "#ffffff",
    borderRadius: 25,
    padding: 20,
    width: "90%",
    marginTop: 20,
  },
  refreshButtonText: {
    color: "#000000",
    fontSize: 28,
    textAlign: "center",
  },
});

// Color Pallette
// Charcoal: #17191D
// Background: #F7F7F5
// Fyre Orange: #FF6B35
// Primary action buttons: #FFD735
// Cards: #FFFFFF
