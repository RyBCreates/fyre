import { AuthContext } from "@/context/AuthContext";
import { useRouter } from "expo-router";
import { useContext, useRef, useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SignIn() {
  const router = useRouter();

  const auth = useContext(AuthContext);
  if (auth === null) {
    throw new Error("Auth Provider is missing");
  }

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const isLoggingInRef = useRef(false);

  const handleLogIn = async () => {
    try {
      if (isLoggingInRef.current) {
        return;
      }

      if (email.trim() === "" || password.trim() === "") {
        Alert.alert("Password or Email must not be blank");
        return;
      }

      isLoggingInRef.current = true;
      setIsLoading(true);
      await auth.signIn(email, password);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Something went wrong";

      Alert.alert("Login Failed", message);
    } finally {
      isLoggingInRef.current = false;
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require("../../assets/images/fyre-logo/orange-yellow-fyre-logo.png")}
          style={styles.icon}
          resizeMode="contain"
        />
        <Text style={styles.title}>Welcome to Fyre!</Text>
      </View>
      <View style={styles.loginForm}>
        <Text style={styles.textInputLabel}>Email</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Email"
          placeholderTextColor="#666666"
          value={email}
          onChangeText={setEmail}
        ></TextInput>
        <Text style={styles.textInputLabel}>Password</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Password"
          placeholderTextColor="#666666"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        ></TextInput>
        <View style={styles.buttonContainer}>
          <Pressable
            style={[styles.button, styles.signUpButton]}
            onPress={() => router.push("/sign-up")}
          >
            <Text style={[styles.buttonText, styles.signUpButtonText]}>
              Sign Up
            </Text>
          </Pressable>
          <Pressable
            style={styles.button}
            onPress={handleLogIn}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? "Logging In" : "Log In"}
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#f7f7f5",
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: 20,
    gap: 10,
  },
  header: { alignItems: "center" },
  icon: {
    width: 120,
    height: 120,
  },
  title: { fontSize: 32 },
  loginForm: {
    backgroundColor: "#17191d2e",
    width: "80%",
    padding: 20,
    borderRadius: 20,
    gap: 10,
  },
  textInputLabel: {
    fontSize: 18,
    alignSelf: "flex-start",
  },
  textInput: {
    backgroundColor: "#FFF",
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 48,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
  },
  button: { backgroundColor: "#FF6B35", padding: 20, borderRadius: 14 },
  buttonText: {
    fontSize: 22,
  },
  signUpButton: {
    backgroundColor: "transparent",
  },
  signUpButtonText: {
    color: "#FF6B35",
    fontSize: 18,
    padding: 0,
  },
});
