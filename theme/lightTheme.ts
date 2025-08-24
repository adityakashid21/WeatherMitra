import { Theme } from './types';

export const lightTheme: Theme = {
  colors: {
    primary: '#4A90E2',
    secondary: '#7ED321',
    background: '#FFFFFF',
    surface: '#F8F9FA',
    text: '#2C3E50',
    textSecondary: '#7F8C8D',
    accent: '#F39C12',
    border: '#E1E8ED',
    shadow: 'rgba(0, 0, 0, 0.1)',
  },
  gradients: {
    primary: ['#4A90E2', '#357ABD'],
    background: ['#FFFFFF', '#F8F9FA'],
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
  },
  typography: {
    h1: {
      fontSize: 32,
      fontWeight: '700',
      lineHeight: 40,
    },
    h2: {
      fontSize: 24,
      fontWeight: '600',
      lineHeight: 32,
    },
    body: {
      fontSize: 16,
      fontWeight: '400',
      lineHeight: 24,
    },
    caption: {
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 20,
    },
  },
};
