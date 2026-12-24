import AuthProvider, { AuthContext } from "@/context/AuthContext";
import { Stack } from "expo-router";
import { useContext } from "react";
import { ActivityIndicator, View } from "react-native";

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

export function RootNavigator() {
  const auth = useContext(AuthContext);
  if (auth === null) {
    throw new Error("Auth Provider is missing");
  }

  if (auth.isCheckingSession) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!auth.isLoggedIn}>
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        <Stack.Screen name="sign-up" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={auth.isLoggedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="host-run"
          options={{ headerShown: true, title: "Host A Run" }}
        />
        <Stack.Screen
          name="stopwatch"
          options={{
            headerShown: true,
            headerBackButtonDisplayMode: "minimal",
            title: "Stopwatch",
          }}
        />
        <Stack.Screen
          name="settings"
          options={{ headerShown: true, title: "Settings" }}
        />
        <Stack.Screen
          name="conversation/[id]"
          options={{ headerShown: true, title: "Conversation" }}
        />
        <Stack.Screen
          name="runner/[id]"
          options={{
            headerShown: true,
            title: "Runner Profile",
          }}
        />
        <Stack.Screen
          name="run/[id]"
          options={{
            headerShown: true,
            title: "Run Details",
          }}
        />
        <Stack.Screen
          name="friends/requests"
          options={{
            headerShown: true,
            title: "Incoming Friend Requests",
          }}
        />
        <Stack.Screen
          name="friends"
          options={{
            headerShown: true,
            title: "Friends List",
          }}
        />
      </Stack.Protected>
    </Stack>
  );
}
