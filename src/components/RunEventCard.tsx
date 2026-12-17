import type { RunEvent } from "@/types/RunEvent";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

type RunEventCardProps = {
  event: RunEvent;
  onCardPress: () => void;
  isJoined: boolean;
  onJoinPress: () => void;
  isPending: boolean;
  isRefreshRequired: boolean;
};

export default function RunEventCard({
  event,
  onCardPress,
  isJoined,
  onJoinPress,
  isPending,
  isRefreshRequired,
}: RunEventCardProps) {
  const router = useRouter();

  const cannotPress = isPending || isRefreshRequired;
  const startDate = new Date(event.startsAt);
  const formattedDate = startDate.toLocaleDateString();
  const formattedTime = startDate.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  const upperCaseDifficulty = event.difficulty.charAt(0).toUpperCase();
  const difficulty = upperCaseDifficulty + event.difficulty.slice(1);

  const badgeColor =
    event.difficulty === "beginner"
      ? "#DCFCE7"
      : event.difficulty === "intermediate"
        ? "#FEF3C7"
        : "#FEE2E2";

  const badgeTextColor =
    event.difficulty === "beginner"
      ? "#166534"
      : event.difficulty === "intermediate"
        ? "#92400E"
        : "#991B1B";

  const handleHostPress = () => {
    if (!event.hostUserId) {
      return;
    }

    router.push({
      pathname: "/runner/[id]",
      params: { id: event.hostUserId },
    });
  };

  return (
    <View style={styles.card}>
      <Pressable
        style={styles.cardContent}
        onPress={onCardPress}
        accessibilityRole="button"
      >
        <View style={styles.header}>
          <Text style={styles.title}>{event.title}</Text>
          <View
            style={[styles.difficultyBadge, { backgroundColor: badgeColor }]}
          >
            <Text
              style={[styles.difficultyBadgeText, { color: badgeTextColor }]}
            >
              {difficulty}
            </Text>
          </View>
        </View>
        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={20} color="#777777" />
            <Text>{event.startLocation}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={20} color="#777777" />
            <Text>
              {formattedDate} @ {formattedTime}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="footsteps-outline" size={20} color="#777777" />
            <Text>{event.distanceMiles} miles</Text>
          </View>
        </View>
      </Pressable>
      <View style={styles.cardFooter}>
        <View style={styles.attendeesInfo}>
          <View style={styles.hostInfo}>
            <Text>Host:</Text>
            <Pressable
              style={styles.hostLink}
              onPress={handleHostPress}
              disabled={!event.hostUserId}
            >
              <Ionicons
                name="person-circle-outline"
                size={20}
                color="#777777"
              />
              <Text style={styles.hostName} numberOfLines={1}>
                {event.hostDisplayName ?? "Unknown host"}
              </Text>
            </Pressable>
          </View>
          <Text style={styles.attendeesJoined}>
            {event.attendeeCount} runners joined
          </Text>
        </View>
        <Pressable
          style={[
            styles.joinButton,
            isJoined && styles.leaveButton,
            cannotPress && { opacity: 0.5 },
          ]}
          onPress={onJoinPress}
          disabled={cannotPress}
        >
          <Text style={styles.joinButtonText}>
            {isPending
              ? isJoined
                ? "Leaving..."
                : "Joining..."
              : isJoined
                ? "Leave Run"
                : "Join Run"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignSelf: "stretch",
    alignItems: "flex-start",
    backgroundColor: "#FFF",
    borderRadius: 25,
    padding: 15,
    marginLeft: 15,
    marginRight: 15,
    gap: 10,
  },
  cardContent: {
    alignSelf: "stretch",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  title: { fontSize: 18, fontWeight: "bold" },
  difficultyBadge: {
    padding: 8,
    borderRadius: 25,
  },
  difficultyBadgeText: {
    fontSize: 16,
  },

  infoContainer: {
    gap: 5,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    width: "100%",
  },
  attendeesInfo: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },
  hostInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  hostLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flexShrink: 1,
  },
  hostName: {
    fontWeight: "600",
    flexShrink: 1,
    textDecorationLine: "underline",
    color: "#17191D",
  },
  attendeesJoined: {
    color: "#5e5e5e",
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
  },
  leaveButton: {
    backgroundColor: "#ef4949",
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },
  joinButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
});
