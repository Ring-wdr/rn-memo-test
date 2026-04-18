import type { ThemeMode } from '@local-note-copilot/shared';

export type ResolvedThemeMode = Exclude<ThemeMode, 'system'>;

export type ThemeColors = {
  background: string;
  panel: string;
  panelSoft: string;
  input: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentCyan: string;
  accentAmber: string;
  glowCyan: string;
  glowAmber: string;
  buttonPrimary: string;
  buttonPrimaryText: string;
  paper: string;
  paperRaised: string;
  tabInactive: string;
  divider: string;
  overlay: string;
  overlayScrim: string;
  successSoft: string;
  warningSoft: string;
  infoSoft: string;
  infoBorder: string;
  successBorder: string;
  warningBorder: string;
  warningText: string;
  dangerSoft: string;
  dangerBorder: string;
  dangerText: string;
  shadowColor: string;
};

const lightColors: ThemeColors = {
  background: '#f3ede4',
  panel: 'rgba(255, 251, 245, 0.94)',
  panelSoft: 'rgba(110, 84, 50, 0.06)',
  input: '#fbf6ef',
  border: 'rgba(74, 55, 35, 0.12)',
  borderStrong: 'rgba(43, 55, 71, 0.18)',
  textPrimary: '#1f1b17',
  textSecondary: 'rgba(55, 45, 36, 0.74)',
  textMuted: 'rgba(76, 65, 53, 0.46)',
  accentCyan: '#26435b',
  accentAmber: '#9f5c36',
  glowCyan: '#d5e1ea',
  glowAmber: '#ead8ca',
  buttonPrimary: '#243548',
  buttonPrimaryText: '#f8f5ef',
  paper: '#fffaf3',
  paperRaised: '#fffdf9',
  tabInactive: '#7d6a59',
  divider: 'rgba(74, 55, 35, 0.08)',
  overlay: 'rgba(30, 24, 19, 0.68)',
  overlayScrim: 'rgba(243, 237, 228, 0.78)',
  successSoft: '#e5efe7',
  warningSoft: '#f3e5d7',
  infoSoft: '#e1ebf2',
  infoBorder: 'rgba(38, 67, 91, 0.12)',
  successBorder: 'rgba(65, 96, 74, 0.12)',
  warningBorder: 'rgba(159, 92, 54, 0.14)',
  warningText: '#704224',
  dangerSoft: 'rgba(119, 28, 35, 0.4)',
  dangerBorder: 'rgba(255, 123, 135, 0.32)',
  dangerText: '#fff1f2',
  shadowColor: '#6a5746',
};

const darkColors: ThemeColors = {
  background: '#12161b',
  panel: 'rgba(27, 34, 41, 0.92)',
  panelSoft: 'rgba(213, 225, 234, 0.08)',
  input: '#1b232b',
  border: 'rgba(220, 226, 232, 0.12)',
  borderStrong: 'rgba(213, 225, 234, 0.18)',
  textPrimary: '#f3efe7',
  textSecondary: 'rgba(231, 224, 214, 0.72)',
  textMuted: 'rgba(213, 204, 193, 0.48)',
  accentCyan: '#8eb8d7',
  accentAmber: '#f0a873',
  glowCyan: '#203645',
  glowAmber: '#3e2b20',
  buttonPrimary: '#d4a07c',
  buttonPrimaryText: '#1a1511',
  paper: '#171d24',
  paperRaised: '#1b232b',
  tabInactive: '#8e857b',
  divider: 'rgba(220, 226, 232, 0.08)',
  overlay: 'rgba(7, 10, 14, 0.76)',
  overlayScrim: 'rgba(12, 16, 21, 0.82)',
  successSoft: 'rgba(58, 94, 70, 0.28)',
  warningSoft: 'rgba(112, 74, 43, 0.3)',
  infoSoft: 'rgba(52, 85, 112, 0.3)',
  infoBorder: 'rgba(142, 184, 215, 0.18)',
  successBorder: 'rgba(146, 201, 156, 0.16)',
  warningBorder: 'rgba(240, 168, 115, 0.18)',
  warningText: '#ffd3b6',
  dangerSoft: 'rgba(122, 42, 50, 0.42)',
  dangerBorder: 'rgba(255, 145, 154, 0.28)',
  dangerText: '#ffe1e3',
  shadowColor: '#05080b',
};

export const themeColors = {
  light: lightColors,
  dark: darkColors,
} as const;

export const colors = lightColors;

export function getColors(theme: ResolvedThemeMode) {
  return themeColors[theme];
}

export const spacing = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
};
