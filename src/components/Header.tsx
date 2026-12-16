import { AuthContext } from "@/context/AuthContext";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useContext } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

type HeaderProps = {
  onProfilePress: () => void;
};

export default function Header({ onProfilePress }: HeaderProps) {
  const auth = useContext(AuthContext);

  if (auth === null) {
    throw new Error("Auth Provider is missing");
  }

  const currentUser = auth.currentUser;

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
          <Text style={styles.settingsText}>
            {currentUser ? currentUser.displayName : "Profile"}
          </Text>
          <Ionicons
            name="person-outline"
            size={24}
            style={{ backgroundColor: "#FFF", borderRadius: 20, padding: 2 }}
          />
        </Pressable>
      </View>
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
  profileButton: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsText: { fontSize: 24 },
});
