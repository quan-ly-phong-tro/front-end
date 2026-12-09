import { createContext, useContext } from 'react';

export type ThemeMode = 'light' | 'dark';

export interface ThemeTransitionOrigin {
  readonly x: number;
  readonly y: number;
}

export interface ThemeContextValue {
  readonly theme: ThemeMode;
  readonly setTheme: (mode: ThemeMode) => void;
  readonly toggleTheme: (origin?: ThemeTransitionOrigin) => void;
}

export const THEME_STORAGE_KEY = 'troviet-theme';

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme phải được sử dụng bên trong ThemeProvider.');
  }
  return context;
}
