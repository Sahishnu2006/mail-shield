import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = logged out

  function login(email, password) {
    // Mock login - accept any credentials
    return new Promise((resolve) => {
      setTimeout(() => {
        setUser({ email, name: email.split('@')[0], plan: 'Free plan', avatar: email.charAt(0).toUpperCase() });
        resolve({ success: true });
      }, 900);
    });
  }

  function loginWithGoogle() {
    return new Promise((resolve) => {
      setTimeout(() => {
        setUser({ email: 'user@gmail.com', name: 'Google User', plan: 'Free plan', avatar: 'G', isGoogle: true });
        resolve({ success: true });
      }, 800);
    });
  }

  function signup(email, password) {
    return new Promise((resolve) => {
      setTimeout(() => {
        setUser({ email, name: email.split('@')[0], plan: 'Free plan', avatar: email.charAt(0).toUpperCase() });
        resolve({ success: true });
      }, 900);
    });
  }

  function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, loginWithGoogle, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
