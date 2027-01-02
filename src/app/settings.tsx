import { AuthContext } from "@/context/AuthContext";
import { useLocationTracking } from "@/hooks/useLocationTracking";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useContext, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Settings() {
  const auth = useContext(AuthContext);

  const { locationPermission, manageLocationPermission } =
    useLocationTracking();

  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);

  const isLocationGranted = locationPermission?.granted === true;

  const locationPermissionStatus = !locationPermission
    ? "Checking..."
    : isLocationGranted
      ? "Allowed"
      : locationPermission.status === "undetermined"
        ? "Not requested"
        : "Denied";

  const handleLogOutPress = async () => {
    try {
      if (!auth) {
        return;
      }
      await auth.signOut();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong";

      Alert.alert("Logout Failed", message);
    }
  };

  const handleManageLocationPermission = async () => {
    try {
      await manageLocationPermission();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to manage location permissions";

      Alert.alert("Location Permissions", message);
    }
  };

  const handlePreferencesToggle = () => {
    setIsPreferencesOpen(!isPreferencesOpen);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Pressable style={styles.sectionButton} onPress={handlePreferencesToggle}>
        <Text style={styles.sectionButtonText}>Preferences</Text>
        <Ionicons
          name={isPreferencesOpen ? "caret-up" : "caret-down"}
          size={20}
        ></Ionicons>
      </Pressable>
      {isPreferencesOpen && (
        <View style={styles.locationPreferences}>
          <Text style={styles.locationPreferencesTitle}>
            Location & Privacy
          </Text>
          <View style={styles.locationPreferencesOptionContainer}>
            <View style={styles.locationPreferencesOptionTextContainer}>
              <Text style={styles.locationPreferencesOptionTitle}>
                Location Access
              </Text>
              <Text style={styles.locationPreferencesOptionSubtitle}>
                Used for activity tracking and finding nearby events.
              </Text>
            </View>
            <Text
              style={[
                styles.locationPreferencesOptionStatus,
                isLocationGranted
                  ? styles.locationPreferencesOptionStatusAccepted
                  : locationPermission?.status === "denied"
                    ? styles.locationPreferencesOptionStatusDeclined
                    : undefined,
              ]}
            >
              {locationPermissionStatus}
            </Text>
          </View>
          <View style={styles.locationPreferencesManageOptionsContainer}>
            <Text style={styles.locationPreferencesManageOptionsText}>
              Manage location permissions
            </Text>
            <Pressable
              style={styles.locationPreferencesManageOptionsButton}
              onPress={handleManageLocationPermission}
            >
              <Text style={styles.locationPreferencesManageOptionsButtonText}>
                {locationPermission?.canAskAgain && !isLocationGranted
                  ? "Enable"
                  : "Manage"}
              </Text>
            </Pressable>
          </View>
          <Text style={styles.locationPreferencesSubtext}>
            Your personal location is not publicly shared with other runners
          </Text>
        </View>
      )}
      <Pressable style={styles.logOutButton} onPress={handleLogOutPress}>
        <Text style={styles.logOutButtonText}>Log Out</Text>
      </Pressable>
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
    gap: 10,
  },
  sectionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 5,
    gap: 5,
    width: "90%",
    borderBottomWidth: 1,
  },
  sectionButtonText: { fontSize: 24, fontWeight: 500 },
  locationPreferences: {
    backgroundColor: "#d3d3d37b",
    width: "90%",
    padding: 5,
    borderRadius: 15,
    gap: 5,
  },
  locationPreferencesTitle: {
    fontSize: 18,
    fontWeight: 500,
    padding: 10,
    marginHorizontal: 5,
    borderBottomWidth: 1,
  },
  locationPreferencesOptionContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    paddingBottom: 10,
    paddingHorizontal: 20,
    marginHorizontal: 5,
  },
  locationPreferencesOptionTextContainer: {
    gap: 2,
    justifyContent: "space-between",
  },
  locationPreferencesOptionTitle: {
    fontSize: 16,
    fontWeight: 500,
  },
  locationPreferencesOptionSubtitle: {
    maxWidth: "80%",
    fontSize: 12,
    flexWrap: "wrap",
  },
  locationPreferencesOptionStatus: {
    borderRadius: 15,
    paddingVertical: 4,
    paddingHorizontal: 8,
    textAlign: "center",
  },
  locationPreferencesOptionStatusAccepted: { backgroundColor: "green" },
  locationPreferencesOptionStatusDeclined: { backgroundColor: "red" },
  locationPreferencesManageOptionsContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 10,
    justifyContent: "space-between",
    marginHorizontal: 10,
    borderBottomWidth: 1,
    paddingVertical: 10,
  },
  locationPreferencesManageOptionsText: { fontSize: 18, fontWeight: 500 },
  locationPreferencesManageOptionsButton: {
    borderRadius: 15,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: "#FFF",
  },
  locationPreferencesManageOptionsButtonText: {},
  locationPreferencesSubtext: {
    marginHorizontal: 10,
    fontSize: 12,
  },

  logOutButton: { backgroundColor: "red", padding: 10, borderRadius: 15 },
  logOutButtonText: { fontSize: 24, fontWeight: 500 },
});
