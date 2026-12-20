import { createContext, useContext, useEffect, useState } from 'react';
import { readStorage, writeStorage } from '../lib/storage.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStorage('session', null)); // { token, user } or null

  useEffect(() => writeStorage('session', session), [session]);

  const value = {
    user: session?.user ?? null,
    token: session?.token ?? null,
    login: setSession,
    logout: () => setSession(null),
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}
