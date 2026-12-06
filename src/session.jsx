import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, clearSession, currentUser, setSession } from "./api.js";

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const [user, setUser] = useState(() => currentUser());
  useEffect(() => {
    if (!localStorage.getItem("hustle_token")) return;
    api("/api/me").then((fresh) => {
      setSession(localStorage.getItem("hustle_token"), fresh);
      setUser(fresh);
    }).catch(() => {});
  }, []);
  const value = useMemo(() => ({
    user,
    setUser,
    login(token, nextUser) {
      setSession(token, nextUser);
      setUser(nextUser);
    },
    logout() {
      clearSession();
      setUser(null);
    }
  }), [user]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  return useContext(SessionContext);
}

export function isStaff(user) {
  return user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
}
