import { createContext, useContext, useState, useLayoutEffect, ReactNode } from "react";

const key = "search_dark_mode";
const ThemeContext = createContext({ darkMode: false, toggleDarkMode: () => {} });
export const useTheme = () => useContext(ThemeContext);

function preference() {
  try {
    const stored = localStorage.getItem(key);
    if (stored === "true" || stored === "false") return stored === "true";
  } catch {
    /* Storage may be disabled. */
  }
  return undefined;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState(preference);
  const [system, setSystem] = useState(() => matchMedia("(prefers-color-scheme: dark)").matches);
  const darkMode = choice ?? system;

  useLayoutEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystem(media.matches);
    const sync = (event: StorageEvent) => {
      if (event.key === key || event.key === null) setChoice(preference());
    };
    media.addEventListener("change", update);
    window.addEventListener("storage", sync);
    return () => {
      media.removeEventListener("change", update);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = darkMode ? "dark" : "light";
  }, [darkMode]);

  function toggleDarkMode() {
    setChoice(!darkMode);
    try {
      localStorage.setItem(key, String(!darkMode));
    } catch {
      /* Keep session theme. */
    }
  }
  return <ThemeContext.Provider value={{ darkMode, toggleDarkMode }}>{children}</ThemeContext.Provider>;
}
