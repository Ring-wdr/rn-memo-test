import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { useColorScheme } from 'react-native';
import * as SystemUI from 'expo-system-ui';
import type { ThemeMode } from '@local-note-copilot/shared';
import { getColors, type ResolvedThemeMode } from '@/constants/ui';

type AppThemeContextValue = {
  colors: ReturnType<typeof getColors>;
  resolvedTheme: ResolvedThemeMode;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
};

const AppThemeContext = createContext<AppThemeContextValue | null>(null);

export function AppThemeProvider({
  children,
  initialThemeMode,
}: PropsWithChildren<{
  initialThemeMode: ThemeMode;
}>) {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>(initialThemeMode);

  const resolvedTheme: ResolvedThemeMode =
    themeMode === 'system' ? (systemColorScheme === 'dark' ? 'dark' : 'light') : themeMode;
  const colors = getColors(resolvedTheme);

  useEffect(() => {
    setThemeMode(initialThemeMode);
  }, [initialThemeMode]);

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.background).catch(() => {
      // Ignore unsupported platforms while keeping theme updates centralized.
    });
  }, [colors.background]);

  return (
    <AppThemeContext.Provider
      value={{
        colors,
        resolvedTheme,
        themeMode,
        setThemeMode,
      }}>
      {children}
    </AppThemeContext.Provider>
  );
}

export function useAppTheme() {
  const value = useContext(AppThemeContext);

  if (!value) {
    throw new Error('useAppTheme must be used inside AppThemeProvider.');
  }

  return value;
}
