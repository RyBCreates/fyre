import type { Friend } from "@/types/Friend";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

type AvatarProps = {
  friend: Friend;
};

export default function Avatar({ friend }: AvatarProps) {
  const router = useRouter();

  const handleAvatarPress = () => {
    if (!friend.userId) {
      return;
    }

    router.push({
      pathname: "/runner/[id]",
      params: { id: friend.userId },
    });
  };
  return (
    <View style={styles.container}>
      <Pressable style={styles.profileAvatar} onPress={handleAvatarPress}>
        <Ionicons
          name="person-outline"
          size={36}
          style={styles.icon}
        ></Ionicons>
        <Text style={styles.name}>{friend.displayName}</Text>
      </Pressable>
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
    borderColor: "#000",
    borderWidth: 1,
    minWidth: 80,
    padding: 5,
    borderRadius: 5,
  },
  icon: { backgroundColor: "#FFF", borderRadius: 25, padding: 4 },
  name: {
    fontSize: 14,
    fontWeight: 500,
  },
});
