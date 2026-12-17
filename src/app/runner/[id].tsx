import { getPublicProfile } from "@/services/usersAPI";
import type { PublicProfile } from "@/types/PublicProfile";
import { useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

export default function RunnerProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setProfile(null);

        const token = await SecureStore.getItemAsync("fyre_session_token");

        if (!token) {
          throw new Error("No authentication token found");
        }

        if (!id) {
          throw new Error("No runner ID provided");
        }

        const publicProfile = await getPublicProfile(id, token);

        setProfile(publicProfile);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unable to load profile";

        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, [id]);

  return (
    <View>
      <Text>Runner Profile</Text>
      {isLoading && <Text>Loading profile...</Text>}
      {error && <Text>{error}</Text>}
      {profile && <Text>{profile.displayName}</Text>}
    </View>
  );
}
