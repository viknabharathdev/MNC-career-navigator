import { createContext, useContext, useState } from 'react';
const Context = createContext(null);
export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark');
  function toggle() {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('mnc-theme', next); } catch {}
    setDark(!dark);
  }
  return <Context.Provider value={{dark,toggle}}>{children}</Context.Provider>;
}
export function useTheme() { return useContext(Context); }
