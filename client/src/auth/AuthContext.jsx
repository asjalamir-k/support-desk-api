import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/index.js";

// Holds "who is logged in" for the whole app.
// status: "loading" while we try to restore a session on page load, then "ready".
const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    // If the refresh fails later (e.g. after logout elsewhere), drop the user;
    // ProtectedRoute then sends them to /login.
    api.setOnSessionExpired(() => setUser(null));

    // Page load: the access token is gone (memory), but the refresh cookie
    // may still be valid. Try to get a new access token and the user.
    api
      .refreshAccessToken()
      .then((ok) => (ok ? api.request("/auth/me") : null))
      .then((me) => setUser(me))
      .catch(() => setUser(null))
      .finally(() => setStatus("ready"));
  }, []);

  const login = async (email, password) => {
    setUser(await api.login(email, password));
  };

  const signup = async (fullName, email, password) => {
    await api.request("/auth/signup", {
      method: "POST",
      body: { fullName, email, password },
    });
    await login(email, password);
  };

  const logout = async () => {
    try {
      await api.logout();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, status, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => useContext(AuthContext);

export { AuthProvider, useAuth };
