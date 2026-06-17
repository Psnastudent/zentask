import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemeType = 'light' | 'dark';

export const lightColors = {
  background: '#F8F9FA',
  card: '#FFFFFF',
  text: '#111111',
  textSecondary: '#666666',
  tabBar: '#FFFFFF',
  tabBarIcon: '#888888',
  tabBarActive: '#000000',
  border: '#F1F3F5',
  pill: '#F1F3F5',
  pillText: '#111111',
  gradientCyan: ['#00C6FF', '#0072FF'] as const,
  gradientPink: ['#B224EF', '#FF6B6B'] as const,
  fab: '#111111',
  fabIcon: '#FFFFFF',
  statusActive: '#4DABF7',
};

export const darkColors = {
  background: '#000000',
  card: '#151515',
  text: '#FFFFFF',
  textSecondary: '#AAAAAA',
  tabBar: '#0A0A0A',
  tabBarIcon: '#666666',
  tabBarActive: '#FFFFFF',
  border: '#222222',
  pill: '#222222',
  pillText: '#FFFFFF',
  gradientCyan: ['#00C6FF', '#0072FF'] as const,
  gradientPink: ['#B224EF', '#FF6B6B'] as const,
  fab: '#FFFFFF',
  fabIcon: '#111111',
  statusActive: '#00C6FF',
};

export type ColorsType = typeof lightColors;

interface ThemeContextProps {
  theme: ThemeType;
  isDark: boolean;
  colors: ColorsType;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextProps>({
  theme: 'light',
  isDark: false,
  colors: lightColors,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeType>('light');

  useEffect(() => {
    AsyncStorage.getItem('@app_theme').then((savedTheme) => {
      if (savedTheme === 'dark' || savedTheme === 'light') {
        setTheme(savedTheme);
      }
    });
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    AsyncStorage.setItem('@app_theme', newTheme);
  };

  const isDark = theme === 'dark';
  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ theme, isDark, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
