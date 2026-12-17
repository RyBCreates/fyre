import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

export default function RunnerProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <View>
      <Text>Run Information for event: {id}</Text>
    </View>
  );
}
