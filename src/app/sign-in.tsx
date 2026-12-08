import { AuthContext } from "@/context/AuthContext";
import { useContext, useState } from "react";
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
  const auth = useContext(AuthContext);
  if (auth === null) {
    throw new Error("Auth Provider is missing");
  }

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogIn = () => {
    if (email.trim() === "" || password.trim() === "") {
      Alert.alert("Password or Email must not be blank");
      return;
    }
    auth.signIn();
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
          <Pressable style={styles.button} onPress={handleLogIn}>
            <Text style={styles.buttonText}>Log In</Text>
          </Pressable>
          <Pressable style={styles.button}>
            <Text style={styles.buttonText}>Sign Up</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F7F7F5",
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
    backgroundColor: "#17191D50",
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
});
