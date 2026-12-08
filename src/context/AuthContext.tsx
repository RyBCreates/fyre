import type { ReactNode } from "react";
import { createContext, useState } from "react";

type AuthContextType = {
  isLoggedIn: boolean;
  signIn: () => void;
};

type AuthProviderProps = {
  children: ReactNode;
};

export const AuthContext = createContext<AuthContextType | null>(null);

export default function AuthProvider({ children }: AuthProviderProps) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogInUser = () => {
    setIsLoggedIn(true);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, signIn: handleLogInUser }}>
      {children}
    </AuthContext.Provider>
  );
}
