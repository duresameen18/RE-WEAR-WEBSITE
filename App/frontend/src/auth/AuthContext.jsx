import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { STORAGE_KEYS, readStored, writeStored } from "../data/store.js";
import {
  clearAccessToken,
  changePassword,
  getAccessToken,
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  setAccessToken,
} from "../../services/Api.js";

// Shared context exposes the signed-in MongoDB account and authentication actions.
const AuthContext = createContext(null);
// Restore the current server session and keep legacy local profiles free of credentials.
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function restoreServerSession() {
      const users = readStored(STORAGE_KEYS.users, []);
      const safeUsers = users.map(({ passwordHash, passwordSalt, ...user }) => user);
      if (users.some((user) => "passwordHash" in user || "passwordSalt" in user)) {
        writeStored(STORAGE_KEYS.users, safeUsers);
      }
      window.localStorage.removeItem(STORAGE_KEYS.session);
      if (!getAccessToken()) {
        if (!cancelled) setReady(true);
        return;
      }

      try {
        const { user } = await getCurrentUser();
        if (!cancelled) setCurrentUser(user);
      } catch (error) {
        if (error.status === 401) {
          clearAccessToken();
        } else {
          console.error("Could not restore the RE-WEAR server session.", error);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    }

    restoreServerSession().catch((error) => {
      console.error("Could not initialize RE-WEAR authentication.", error);
      if (!cancelled) setReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Create an account on the backend; the server hashes the password and issues an access token.
  async function signUp({ name, email, password, role, phone, shopName }) {
    if (!["buyer", "seller"].includes(role)) {
      throw new Error("Choose either a buyer or seller account.");
    }
    if (!name.trim()) throw new Error("Enter your full name.");
    if (password.length < 8) throw new Error("Use a password with at least 8 characters.");
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) throw new Error("Enter your email address.");
    const { user, accessToken } = await registerUser({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone?.trim() || "",
      shopName: shopName?.trim() || "",
      role,
      password,
    });
    setAccessToken(accessToken);
    setCurrentUser(user);
    return user;
  }

  // Validate credentials on the backend and restore the account returned by MongoDB.
  async function login({ email, password, role }) {
    const { user, accessToken } = await loginUser({
      email: email.trim().toLowerCase(),
      password,
      role,
    });
    setAccessToken(accessToken);
    setCurrentUser(user);
    return user;
  }

  function acceptSession({ user, accessToken }) {
    setAccessToken(accessToken);
    setCurrentUser(user);
    return user;
  }

  // Revoke the server token version and clear the local access token.
  async function logout() {
    try {
      await logoutUser();
    } finally {
      clearAccessToken();
      setCurrentUser(null);
    }
  }

  async function updatePassword(currentPassword, newPassword) {
    await changePassword(currentPassword, newPassword);
    clearAccessToken();
    setCurrentUser(null);
  }

  const value = useMemo(
    () => ({ currentUser, ready, signUp, login, logout, updatePassword, acceptSession }),
    [currentUser, ready],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Expose authentication context and report accidental use outside its provider.
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
