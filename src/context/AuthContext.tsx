import { loginUser, logoutUser } from "@/services/authAPI";
import * as SecureStore from "expo-secure-store";
import type { ReactNode } from "react";
import { createContext, useState } from "react";

type AuthContextType = {
  isLoggedIn: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

type AuthProviderProps = {
  children: ReactNode;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export default function AuthProvider({ children }: AuthProviderProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogInUser = async (email: string, password: string) => {
    const user = await loginUser(email, password);
    await SecureStore.setItemAsync("fyre_session_token", user.token);
    setIsLoggedIn(true);
  };

  const handleLogOutUser = async () => {
    const token = await SecureStore.getItemAsync("fyre_session_token");

    if (token) {
      await logoutUser(token);
    }
    await SecureStore.deleteItemAsync("fyre_session_token");
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider
      value={{ isLoggedIn, signIn: handleLogInUser, signOut: handleLogOutUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}
