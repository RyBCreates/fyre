import { AuthContext } from "@/context/AuthContext";
import { useContext } from "react";
import { Alert, Pressable, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Settings() {
  const auth = useContext(AuthContext);

  // const handleDeleteProfile = () => {
  //   Alert.alert("Delete Profile", "Are You Sure?", [
  //     { text: "Cancel", style: "cancel" },
  //     {
  //       text: "Delete Profile",
  //       style: "destructive",
  //       onPress: async () => {
  //         try {
  //           const keysToDelete = [
  //             "fyreUserData",
  //             "fyreMiles",
  //             "fyreTotalRuns",
  //             "fyreActivities",
  //           ];
  //           await AsyncStorage.multiRemove(keysToDelete);
  //           console.log("Profile has successfully been Deleted!");
  //         } catch (error) {
  //           console.error("There was an error deleting the profile.", error);
  //         }
  //       },
  //     },
  //   ]);
  // };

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

  return (
    <SafeAreaView style={styles.container}>
      <Text>Settings</Text>
      <Pressable>
        <Text>Preferences</Text>
      </Pressable>
      {/* <Pressable onPress={handleDeleteProfile}>
        <Text>Delete Profile</Text>
      </Pressable> */}
      <Pressable onPress={handleLogOutPress}>
        <Text>Log Out</Text>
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
    gap: 24,
  },
});
