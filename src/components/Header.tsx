import { Ionicons } from "@react-native-vector-icons/ionicons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

type HeaderProps = {
  onProfilePress: () => void;
};

export default function Header({ onProfilePress }: HeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.menu}>
        <View style={styles.logo}>
          <Image
            source={require("../../assets/images/fyre-logo/black-fyre-logo.png")}
            style={styles.icon}
            resizeMode="contain"
          />
          <Text style={styles.title}>Fyre</Text>
        </View>
        <Pressable onPress={onProfilePress} style={styles.profileButton}>
          <Text style={styles.settingsText}>Profile</Text>
          <Ionicons
            name="person-outline"
            size={24}
            style={{ backgroundColor: "#FFF", borderRadius: 20, padding: 2 }}
          />
        </Pressable>
      </View>
      <Text style={styles.subtitle}>Find Your Next Run</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    width: "100%",
  },
  menu: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  logo: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    width: 40,
    height: 40,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
  },
  subtitle: {
    color: "#FFFFFF",
    fontSize: 16,
    marginTop: 12,
  },
  profileButton: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsText: { fontSize: 24 },
});
