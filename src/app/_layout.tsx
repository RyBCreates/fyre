import AuthProvider, { AuthContext } from "@/context/AuthContext";
import { Stack } from "expo-router";
import { useContext } from "react";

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

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!auth.isLoggedIn}>
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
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
      </Stack.Protected>
    </Stack>
  );
}
