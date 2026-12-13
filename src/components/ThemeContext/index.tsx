import {
  createContext,
  use,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ThemeMode } from "../../types";

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: (theme: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<ThemeMode>("dark");

  const toggleTheme = useCallback((theme: ThemeMode) => {
    if (theme === "dark") {
      setTheme("midnight");
      return;
    }
    setTheme("dark");
  }, []);

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext value={value}>{children}</ThemeContext>;
};
// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = use(ThemeContext); // или useContext(ThemeContext)
  if (!ctx) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return ctx;
}
