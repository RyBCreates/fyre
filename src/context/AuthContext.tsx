import {
  ApiError,
  getCurrentUser,
  loginUser,
  logoutUser,
} from "@/services/authAPI";
import { socket } from "@/services/socket";
import type { CurrentUserResponse } from "@/types/Auth";
import * as SecureStore from "expo-secure-store";
import type { ReactNode } from "react";
import { createContext, useEffect, useState } from "react";

type AuthContextType = {
  isLoggedIn: boolean;
  isCheckingSession: boolean;
  currentUser: CurrentUserResponse | null;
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

  const [currentUser, setCurrentUser] = useState<CurrentUserResponse | null>(
    null,
  );

  const handleLogInUser = async (email: string, password: string) => {
    const user = await loginUser(email, password);
    await SecureStore.setItemAsync("fyre_session_token", user.token);
    setIsLoggedIn(true);
    setCurrentUser(user);
  };

  const handleLogOutUser = async () => {
    const token = await SecureStore.getItemAsync("fyre_session_token");

    if (token) {
      await logoutUser(token);
    }
    await SecureStore.deleteItemAsync("fyre_session_token");
    setIsLoggedIn(false);
    setCurrentUser(null);
  };

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const token = await SecureStore.getItemAsync("fyre_session_token");
        if (!token) {
          setIsLoggedIn(false);
          return;
        }
        const user = await getCurrentUser(token);
        setCurrentUser(user);
        setIsLoggedIn(true);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          await SecureStore.deleteItemAsync("fyre_session_token");
          setIsLoggedIn(false);
          setCurrentUser(null);
        } else {
          console.warn("Could not verify session. Keeping saved token.");
        }
      } finally {
        setIsCheckingSession(false);
      }
    };

    restoreSession();
  }, []);

  const currentUserId = currentUser?.userId;

  useEffect(() => {
    if (!isLoggedIn || !currentUserId || isCheckingSession) {
      return;
    }

    let isActive = true;

    const connectSocket = async () => {
      try {
        const token = await SecureStore.getItemAsync("fyre_session_token");

        if (!token || !isActive) {
          return;
        }

        socket.auth = { token };
        socket.connect();
      } catch (error) {
        console.error("Unable to connect socket", error);
      }
    };

    const handleConnect = () => {
      console.log("Socket connected");
    };

    const handleConnectError = (error: Error) => {
      console.error("Socket connection failed", error.message);
    };

    socket.on("connect", handleConnect);
    socket.on("connect_error", handleConnectError);

    connectSocket();

    return () => {
      isActive = false;

      socket.off("connect", handleConnect);
      socket.off("connect_error", handleConnectError);

      socket.disconnect();
      socket.auth = {};
    };
  }, [isLoggedIn, currentUserId, isCheckingSession]);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        isCheckingSession,
        currentUser,
        signIn: handleLogInUser,
        signOut: handleLogOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
