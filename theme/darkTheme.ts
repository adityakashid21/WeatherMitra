import { Theme } from './types';

export const darkTheme: Theme = {
  colors: {
    primary: '#5BA3F5',
    secondary: '#8ED33F',
    background: '#1A1A1A',
    surface: '#2C2C2C',
    text: '#FFFFFF',
    textSecondary: '#B0B0B0',
    accent: '#FFB84D',
    border: '#3A3A3A',
    shadow: 'rgba(0, 0, 0, 0.3)',
  },
  gradients: {
    primary: ['#5BA3F5', '#4A90E2'],
    background: ['#1A1A1A', '#2C2C2C'],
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
