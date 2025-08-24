import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { Theme, ThemeType } from './types';
import { lightTheme } from './lightTheme';
import { darkTheme } from './darkTheme';

interface ThemeContextType {
  theme: Theme;
  themeType: ThemeType;
  toggleTheme: () => void;
  isSystemTheme: boolean;
  setSystemTheme: (useSystem: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [isSystemTheme, setIsSystemTheme] = useState(true);
  const [manualTheme, setManualTheme] = useState<ThemeType>('light');

  const currentThemeType: ThemeType = isSystemTheme 
    ? (systemColorScheme === 'dark' ? 'dark' : 'light')
    : manualTheme;

  const theme = currentThemeType === 'dark' ? darkTheme : lightTheme;

  const toggleTheme = () => {
    if (isSystemTheme) {
      setIsSystemTheme(false);
      setManualTheme(currentThemeType === 'dark' ? 'light' : 'dark');
    } else {
      setManualTheme(manualTheme === 'dark' ? 'light' : 'dark');
    }
  };

  const setSystemTheme = (useSystem: boolean) => {
    setIsSystemTheme(useSystem);
    if (useSystem) {
      setManualTheme(systemColorScheme === 'dark' ? 'dark' : 'light');
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeType: currentThemeType,
        toggleTheme,
        isSystemTheme,
        setSystemTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
