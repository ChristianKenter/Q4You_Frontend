import { useState } from "react";
import { AuthContext } from "./AuthContext";
import * as api from "../api/apiFacade";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(api.getSavedUser);
  const [sessionMessage, setSessionMessage] = useState("");

  function login(response) {
    setUser(api.saveAuth(response));
    setSessionMessage("");
  }

  function logout(message = "") {
    api.logout();
    setSessionMessage(message);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, sessionMessage, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
