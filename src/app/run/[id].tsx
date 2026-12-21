import { getRunDetails } from "@/services/runsAPI";
import type { RunDetails } from "@/types/RunDetails";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function RunDetails() {
  const router = useRouter();

  const { id } = useLocalSearchParams<{ id: string }>();

  const [details, setDetails] = useState<RunDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDetails = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setDetails(null);

        const token = await SecureStore.getItemAsync("fyre_session_token");

        if (!token) {
          throw new Error("No authentication token found");
        }

        if (!id) {
          throw new Error("No run ID provided");
        }

        const runDetails = await getRunDetails(id, token);
        setDetails(runDetails);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unable to load run details";

        setError(message);
      } finally {
        setIsLoading(false);
      }
    };
    loadDetails();
  }, [id]);

  const handleAttendeePress = (userId: string) => {
    if (!details) {
      return;
    }

    router.push({
      pathname: "/runner/[id]",
      params: { id: userId },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.runDetailsContent}>
        {isLoading && <Text>Loading details...</Text>}
        {error && <Text>{error}</Text>}
        {details && (
          <View>
            <View>
              <Text style={styles.runEventTitle}>{details.event.title}</Text>
              <Text>{details.event.difficulty}</Text>
              <Text>Distance (miles):{details.event.distanceMiles}</Text>
              <Text>Host:{details.event.hostDisplayName}</Text>
              <Text>{details.event.startLocation}</Text>
              <Text>{details.event.startsAt}</Text>

              <Text>Runners Attending: {details.event.attendeeCount}</Text>
            </View>
            <Text style={styles.attendeesTitle}>Current Attendees</Text>

            <View style={styles.attendeesSection}>
              {details.attendees.map((attendee) => (
                <Pressable
                  key={attendee.userId}
                  onPress={() => handleAttendeePress(attendee.userId)}
                  style={styles.attendeeButton}
                >
                  <Ionicons
                    name="person-circle-outline"
                    size={40}
                    color="#000000"
                  />
                  <Text style={styles.attendeeName}>
                    {attendee.displayName}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
        <Pressable style={styles.joinButton} disabled={true}>
          <Text style={styles.joinButtonText}>Join Run</Text>
        </Pressable>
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
    gap: 24,
    paddingHorizontal: 20,
  },
  runDetailsContent: { paddingHorizontal: 20 },
  runEventTitle: { fontSize: 24, fontWeight: 500 },
  attendeesTitle: { fontSize: 24 },
  attendeesSection: {
    justifyContent: "flex-start",
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 5,
  },
  attendeeButton: { alignItems: "center" },
  attendeeName: {
    fontSize: 16,
    fontWeight: 600,
    textDecorationLine: "underline",
  },
  joinButton: {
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
  joinButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
});
