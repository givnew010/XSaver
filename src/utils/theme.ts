// src/utils/theme.ts

export const colors = {
  bg: '#0a0f1a',
  bgCard: '#0f172a',
  bgElevated: '#1e293b',
  bgInput: '#0f172a',
  border: '#1e293b',
  borderLight: '#334155',

  primary: '#1d9bf0',
  primaryDark: '#0c7abf',
  primaryBg: 'rgba(29,155,240,0.12)',

  text: '#f8fafc',
  textSecondary: '#94a3b8',
  textMuted: '#475569',

  success: '#00ba7c',
  error: '#ef4444',
  warning: '#f59e0b',

  white: '#ffffff',
};

export const GROUP_COLORS = [
  '#1d9bf0', // X blue
  '#00ba7c', // Green
  '#ff7a00', // Orange
  '#f43f5e', // Rose
  '#6366f1', // Indigo
  '#8b5cf6', // Purple
  '#ec4899', // Pink
  '#14b8a6', // Teal
  '#f59e0b', // Amber
  '#10b981', // Emerald
];

export const GROUP_ICONS = [
  '💡', '📌', '🔖', '⭐', '💻', '🎬', '📚',
  '🏆', '🔥', '🎯', '💎', '🌟', '🎵', '🌍',
  '💼', '🏋️', '🍔', '🎮', '✈️', '📰',
];

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 999,
};

export const typography = {
  h1: { fontSize: 24, fontWeight: '800' as const, color: colors.text },
  h2: { fontSize: 20, fontWeight: '700' as const, color: colors.text },
  h3: { fontSize: 16, fontWeight: '700' as const, color: colors.text },
  body: { fontSize: 15, fontWeight: '400' as const, color: colors.text },
  bodySmall: { fontSize: 13, fontWeight: '400' as const, color: colors.textSecondary },
  caption: { fontSize: 12, fontWeight: '600' as const, color: colors.textMuted },
};
