/**
 * RentSafe AI: Design Token Colors
 *
 * Single source of truth for application color tokens.
 * Synchronized with src/app/globals.css (@theme) and documented in DESIGN.md.
 * Color Philosophy:
 * - Primary (Corporate Navy): Trust, legal authority, security
 * - Secondary (Slate Tech): Structural neutral depth
 * - Accent (Safety Amber): High-visibility focal actions
 */

export const colors = {
  primary: {
    50: '#F0F4F9',
    100: '#DCE4F1',
    200: '#BDCDE5',
    300: '#8FABD3',
    400: '#5C84BE',
    500: '#0B2147',
    600: '#091A39',
    700: '#07142B',
    800: '#050D1D',
    900: '#030811',
    950: '#010408',
  },

  secondary: {
    50: '#F8FAFC',
    100: '#F1F5F9',
    200: '#E2E8F0',
    300: '#CBD5E1',
    400: '#94A3B8',
    500: '#64748B',
    600: '#475569',
    700: '#334155',
    800: '#1E293B',
    900: '#0F172A',
    950: '#020617',
  },

  accent: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#E38B29',
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
    950: '#451A03',
  },

  success: {
    50: '#F0FDF4',
    100: '#DCFCE7',
    200: '#BBF7D0',
    300: '#86EFAC',
    400: '#4ADE80',
    500: '#22C55E',
    600: '#16A34A',
    700: '#15803D',
    800: '#166534',
    900: '#14532D',
    950: '#052E16',
  },

  warning: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B',
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
    950: '#451A03',
  },

  error: {
    50: '#FFF1F2',
    100: '#FFE4E6',
    200: '#FECDD3',
    300: '#FDA4AF',
    400: '#FB7185',
    500: '#F43F5E',
    600: '#E11D48',
    700: '#BE123C',
    800: '#9F1239',
    900: '#881337',
    950: '#4C0519',
  },

  info: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#3B82F6',
    600: '#2563EB',
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
    950: '#172554',
  },

  neutral: {
    50: '#F8FAFC',
    100: '#F1F5F9',
    200: '#E2E8F0',
    300: '#CBD5E1',
    400: '#94A3B8',
    500: '#64748B',
    600: '#475569',
    700: '#334155',
    800: '#1E293B',
    900: '#0F172A',
    950: '#020617',
  },
} as const;

export const lightTheme = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceHover: '#F0F4F9',
  foreground: '#0B2147',
  foregroundMuted: '#475569',
  border: colors.neutral[200],
  borderHover: colors.neutral[300],
  ring: colors.accent[500],
} as const;

export const darkTheme = {
  background: '#050D1D',
  surface: '#0B2147',
  surfaceHover: '#091A39',
  foreground: '#F0F4F9',
  foregroundMuted: '#CBD5E1',
  border: '#1E293B',
  borderHover: '#334155',
  ring: colors.accent[500],
} as const;

export const gradients = {
  hero: 'linear-gradient(to bottom, #F0F4F9, #FFFFFF)',
  heroDark: 'linear-gradient(to bottom, #050D1D, #0B2147)',
  primaryCta: 'linear-gradient(135deg, #0B2147, #091A39)',
  accentGlow: 'linear-gradient(135deg, #E38B29, #D97706)',
  statsDark: 'linear-gradient(135deg, #0B2147, #050D1D)',
} as const;

export type ColorScale = typeof colors.primary;
export type ThemeTokens = typeof lightTheme;
