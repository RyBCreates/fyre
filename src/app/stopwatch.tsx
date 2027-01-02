import { useLocationTracking } from "@/hooks/useLocationTracking";
import type { Activity } from "@/types/Activity";
import { formatDuration } from "@/utils/formatDuration";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStopwatch } from "../hooks/useStopwatch";

export default function StopWatch() {
  const router = useRouter();

  const {
    elapsedMilliseconds,
    isRunning,
    laps,
    startStopwatch,
    pauseStopwatch,
    resetStopwatch,
    increaseLap,
  } = useStopwatch();

  const { distanceMeters, startTracking, resetTracking } =
    useLocationTracking();

  const { days, time } = formatDuration(elapsedMilliseconds);

  const hasStarted = elapsedMilliseconds > 0;

  const handleFinishRun = () => {
    const finalDuration = pauseStopwatch();

    Alert.alert("Finish Run?", "Do you want to finish this run?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Finish",
        onPress: async () => {
          const finishedActivity: Activity = {
            id: String(Date.now()),
            type: "run",
            distanceMiles: 1,
            completedAt: new Date().toISOString(),
            durationMilliseconds: finalDuration,
          };

          try {
            let userData;
            const savedUserData = await AsyncStorage.getItem("fyreUserData");
            if (savedUserData === null) {
              userData = {
                miles: 0,
                totalRuns: 0,
                activities: [],
              };
            } else {
              userData = JSON.parse(savedUserData);
            }
            const updatedData = {
              ...userData,
              miles: userData.miles + 1,
              totalRuns: userData.totalRuns + 1,
              activities: [...userData.activities, finishedActivity],
            };
            await AsyncStorage.setItem(
              "fyreUserData",
              JSON.stringify(updatedData),
            );
            router.back();
          } catch (error) {
            console.error("There was an error saving this activity", error);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Run in Progress</Text>
      <View style={styles.timer}>
        {days > 0 && <Text style={styles.timerDays}>{days}d</Text>}
        <Text style={styles.timerHours}>{time} </Text>
      </View>
      <View style={styles.stopwatchButtonContainer}>
        <Pressable
          style={styles.stopwatchButton}
          onPress={isRunning ? increaseLap : resetStopwatch}
          disabled={!isRunning && !hasStarted}
        >
          <Text style={styles.stopwatchButtonText}>
            {isRunning ? "Lap" : hasStarted ? "Reset" : "Lap"}
          </Text>
        </Pressable>

        <Pressable
          style={styles.stopwatchButton}
          onPress={isRunning ? pauseStopwatch : startStopwatch}
        >
          <Text style={styles.stopwatchButtonText}>
            {isRunning ? "Pause" : hasStarted ? "Resume" : "Start Run"}
          </Text>
        </Pressable>
      </View>
      <FlatList
        style={styles.lapList}
        data={laps}
        keyExtractor={(lap) => {
          return String(lap.lapId);
        }}
        renderItem={({ item: lap }) => {
          const { days: lapDays, time: lapTime } = formatDuration(lap.time);

          return (
            <Text style={styles.stopwatchLapText}>
              Lap {lap.lapNumber}: {lapDays > 0 ? `${lapDays}d ` : ""}
              {lapTime}
            </Text>
          );
        }}
      ></FlatList>
      {hasStarted && (
        <Pressable
          style={[styles.stopwatchButton, styles.stopwatchFinishRunButton]}
          onPress={handleFinishRun}
        >
          <Text style={styles.stopwatchButtonText}>Finish Run</Text>
        </Pressable>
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
    paddingTop: 60,
    gap: 24,
  },
  title: { fontSize: 24 },
  timer: { flexDirection: "row", gap: 12, alignItems: "center" },
  timerDays: { fontSize: 60, color: "#FFF" },
  timerHours: { fontSize: 60, color: "#FFF" },
  stopwatchButtonContainer: {
    width: "80%",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stopwatchButton: { backgroundColor: "#FFF", padding: 20, borderRadius: 10 },
  stopwatchButtonText: {
    fontSize: 30,
    textAlign: "center",
  },
  lapList: { flex: 1, width: "80%" },
  stopwatchLapText: {
    fontSize: 18,
    textAlign: "center",
  },
  stopwatchFinishRunButton: { width: "80%" },
});
