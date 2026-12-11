import {
  ApiError,
  getCurrentUser,
  loginUser,
  logoutUser,
} from "@/services/authAPI";
import * as SecureStore from "expo-secure-store";
import type { ReactNode } from "react";
import { createContext, useEffect, useState } from "react";

type AuthContextType = {
  isLoggedIn: boolean;
  isCheckingSession: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

type AuthProviderProps = {
  children: ReactNode;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export default function AuthProvider({ children }: AuthProviderProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);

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

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const token = await SecureStore.getItemAsync("fyre_session_token");
        if (!token) {
          setIsLoggedIn(false);
          return;
        }
        await getCurrentUser(token);
        setIsLoggedIn(true);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          await SecureStore.deleteItemAsync("fyre_session_token");
          setIsLoggedIn(false);
        } else {
          console.warn("Could not verify session. Keeping saved token.");
        }
      } finally {
        setIsCheckingSession(false);
      }
    };

    restoreSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        isCheckingSession,
        signIn: handleLogInUser,
        signOut: handleLogOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
