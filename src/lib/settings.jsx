import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api';

const Ctx = createContext({});
export function SettingsProvider({ children }) {
  const [s, setS] = useState({});
  useEffect(() => { api('/settings').then(setS).catch(() => {}); }, []);
  return <Ctx.Provider value={s}>{children}</Ctx.Provider>;
}
export const useSettings = () => useContext(Ctx);
