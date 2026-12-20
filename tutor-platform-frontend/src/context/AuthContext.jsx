// import {
//   createContext,
//   useContext,
//   useState,
//   useEffect,
//   useCallback,
// } from "react";
// import { authApi } from "../services/api";

// const AuthContext = createContext(null);

// // Sync Helper
// // In AuthContext.jsx
// const updateUser = (patchOrUser) => {
//   setUser((prev) => {
//     const next =
//       typeof patchOrUser === "function"
//         ? patchOrUser(prev)
//         : { ...(prev || {}), ...patchOrUser };

//     if (next) {
//       localStorage.setItem("user", JSON.stringify(next));
//     }
//     return next;
//   });
// };

// /**
//  * AuthProvider – centralized auth state using React Context.
//  * Stores token + user (including passport_url when available) in localStorage.
//  */
// export function AuthProvider({ children }) {
//   const [token, setToken] = useState(() => localStorage.getItem("tutor_token"));
//   const [user, setUser] = useState(() => {
//     try {
//       const raw = localStorage.getItem("tutor_user");
//       return raw ? JSON.parse(raw) : null;
//     } catch {
//       return null;
//     }
//   });
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     if (token) localStorage.setItem("tutor_token", token);
//     else localStorage.removeItem("tutor_token");
//   }, [token]);

//   useEffect(() => {
//     if (user) localStorage.setItem("tutor_user", JSON.stringify(user));
//     else localStorage.removeItem("tutor_user");
//   }, [user]);

//   const login = useCallback(async (email, password) => {
//     setLoading(true);
//     try {
//       const { data } = await authApi.login({ email, password });
//       // Keep any passport_url the backend may return; otherwise preserve previous local value
//       const prev = (() => {
//         try {
//           return JSON.parse(localStorage.getItem("tutor_user") || "null");
//         } catch {
//           return null;
//         }
//       })();
//       const nextUser = {
//         ...data.user,
//         passport_url: data.user.passport_url || prev?.passport_url || null,
//         phone: data.user.phone || prev?.phone || null,
//       };
//       setToken(data.token);
//       setUser(nextUser);
//       return { success: true, user: nextUser };
//     } catch (err) {
//       const msg = err.response?.data?.error || "Login failed";
//       return { success: false, error: msg };
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   const logout = useCallback(() => {
//     setToken(null);
//     setUser(null);
//     localStorage.removeItem("tutor_token");
//     localStorage.removeItem("tutor_user");
//   }, []);

//   const updateUser = useCallback((partial) => {
//     setUser((prev) => (prev ? { ...prev, ...partial } : null));
//   }, []);

//   const isAuthenticated = !!token && !!user;

//   const value = {
//     token,
//     user,
//     loading,
//     login,
//     logout,
//     updateUser,
//     isAuthenticated,
//     setUser,
//     updateUser,
//   };

//   return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
// }

// export function useAuth() {
//   const ctx = useContext(AuthContext);
//   if (!ctx) throw new Error("useAuth must be used within AuthProvider");
//   return ctx;
// }

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { authApi } from "../services/api";

const AuthContext = createContext(null);

const USER_STORAGE_KEY = "tutor_user";
const TOKEN_STORAGE_KEY = "tutor_token";

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * AuthProvider – centralized auth state using React Context.
 * Stores token + user (including passport_url when available) in localStorage.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY),
  );
  const [user, setUser] = useState(() => readStoredUser());
  const [profileExtras, setProfileExtras] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_STORAGE_KEY);
  }, [user]);

  const updateUser = useCallback((patchOrUpdater) => {
    setUser((prev) => {
      const next =
        typeof patchOrUpdater === "function"
          ? patchOrUpdater(prev)
          : prev
            ? { ...prev, ...patchOrUpdater }
            : patchOrUpdater;

      if (next) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(next));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
      return next;
    });
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!localStorage.getItem(TOKEN_STORAGE_KEY)) return null;
    try {
      const { data } = await authApi.getMe();
      const nextUser = data.user || data;
      if (nextUser && nextUser.id) {
        updateUser((prev) => ({
          ...(prev || {}),
          ...nextUser,
          passport_url: nextUser.passport_url ?? prev?.passport_url ?? null,
        }));
      }
      setProfileExtras({
        children: data.children || [],
        certificates: data.certificates || [],
      });
      return nextUser;
    } catch (err) {
      console.error("[AuthContext] refreshProfile failed:", err);
      return null;
    }
  }, [updateUser]);

  const login = useCallback(async (email, password) => {
    setLoading(true);
    try {
      const { data } = await authApi.login({ email, password });
      const prev = readStoredUser();
      const nextUser = {
        ...data.user,
        passport_url: data.user.passport_url || prev?.passport_url || null,
        phone: data.user.phone || prev?.phone || null,
      };
      setToken(data.token);
      setUser(nextUser);
      return { success: true, user: nextUser };
    } catch (err) {
      const msg = err.response?.data?.error || "Login failed";
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setProfileExtras(null);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  }, []);

  const isAuthenticated = !!token && !!user;

  const value = {
    token,
    user,
    setUser,
    profileExtras,
    setProfileExtras,
    loading,
    login,
    logout,
    updateUser,
    refreshProfile,
    isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
