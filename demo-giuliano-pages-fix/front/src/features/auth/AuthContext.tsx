import { createContext, useContext, useMemo, useState, type PropsWithChildren } from "react";
import { tokenStore } from "@/lib/tokenStore";

type AuthContextValue = {
  isAuthenticated: boolean;
  signIn: (accessToken: string) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [token, setToken] = useState<string | null>(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: Boolean(token),
      signIn: (accessToken: string) => {
        tokenStore.set(accessToken);
        setToken(accessToken);
      },
      signOut: () => {
        tokenStore.clear();
        setToken(null);
      },
    }),
    [token],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe utilizarse dentro de AuthProvider");
  return context;
}
