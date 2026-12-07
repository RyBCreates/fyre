import Ionicons from "@react-native-vector-icons/ionicons";
import { StyleSheet, Text, View } from "react-native";

export default function Avatar() {
  return (
    <View style={styles.container}>
      <View style={styles.profileAvatar}>
        <Ionicons
          name="person-outline"
          size={24}
          style={styles.icon}
        ></Ionicons>
        <Text style={styles.name}>Profile Name</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "flex-start",
  },
  profileAvatar: {
    alignItems: "center",
    gap: 8,
  },
  icon: { backgroundColor: "#FFF", borderRadius: 20, padding: 2, maxWidth: 29 },
  name: {
    fontSize: 10,
  },
});
