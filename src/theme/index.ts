import { Platform, TextStyle, ViewStyle } from 'react-native';

export const colors = {
  cream: '#FFF4DC',
  creamDeep: '#F6E4C3',
  paper: '#FFF9EC',
  white: '#FFFCF4',
  honey: '#F5B841',
  honeyLight: '#FFD778',
  honeyDeep: '#D98F19',
  leaf: '#5F8D4E',
  leafLight: '#A9C88B',
  leafSoft: '#DDEBCB',
  leafDeep: '#2F5A36',
  cocoa: '#3A2B1F',
  cocoaSoft: '#6F5A45',
  muted: '#94806A',
  mutedLight: '#B6A58E',
  line: 'rgba(58, 43, 31, 0.14)',
  lineStrong: 'rgba(58, 43, 31, 0.28)',
  coral: '#E2684D',
  coralDeep: '#B84831',
  coralSoft: '#F8D4C7',
  sky: '#D7EEE5',
  skyDeep: '#73A997',
  gold: '#F7D06B',
  plum: '#7C5A9E',
  plumSoft: '#E8DDF1',
  plumDeep: '#5A3E77',
  shadow: 'rgba(58, 43, 31, 0.18)',
  overlay: 'rgba(41, 30, 21, 0.55)',
} as const;

export const statusStyles = {
  'Least Concern': { color: '#4E7D43', soft: '#DDEBCF', short: 'LC' },
  Vulnerable: { color: '#A97014', soft: '#F6E3B8', short: 'VU' },
  Endangered: { color: '#B64A34', soft: '#F6D2C9', short: 'EN' },
} as const;

export type ConservationStatus = keyof typeof statusStyles;

export const rarityStyles = {
  common: { color: '#4E7D43', soft: '#DDEBCF', label: 'Common' },
  uncommon: { color: '#A97014', soft: '#F6E3B8', label: 'Uncommon' },
  rare: { color: '#7C5A9E', soft: '#E8DDF1', label: 'Rare' },
} as const;

export const fonts = {
  display: 'Fredoka_600SemiBold',
  displayBold: 'Fredoka_700Bold',
  displayMedium: 'Fredoka_500Medium',
  body: 'SpaceGrotesk_400Regular',
  medium: 'SpaceGrotesk_500Medium',
  semibold: 'SpaceGrotesk_600SemiBold',
  bold: 'SpaceGrotesk_700Bold',
} as const;

export const radius = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  pill: 999,
} as const;

export const shadow: ViewStyle = Platform.select({
  web: { boxShadow: '0 18px 44px rgba(58,43,31,.16)' } as ViewStyle,
  default: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 22,
    elevation: 8,
  },
}) as ViewStyle;

export const shadowSoft: ViewStyle = Platform.select({
  web: { boxShadow: '0 8px 22px rgba(58,43,31,.1)' } as ViewStyle,
  default: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.13,
    shadowRadius: 12,
    elevation: 4,
  },
}) as ViewStyle;

export const shadowTiny: ViewStyle = Platform.select({
  web: { boxShadow: '0 3px 10px rgba(58,43,31,.1)' } as ViewStyle,
  default: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 2,
  },
}) as ViewStyle;

export const type: Record<string, TextStyle> = {
  displayXL: {
    fontFamily: fonts.displayBold,
    fontSize: 44,
    lineHeight: 45,
    letterSpacing: -1.6,
    color: colors.cocoa,
  },
  displayL: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 36,
    letterSpacing: -1.1,
    color: colors.cocoa,
  },
  displayM: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 29,
    letterSpacing: -0.7,
    color: colors.cocoa,
  },
  displayS: {
    fontFamily: fonts.display,
    fontSize: 21,
    lineHeight: 24,
    letterSpacing: -0.35,
    color: colors.cocoa,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    color: colors.cocoaSoft,
  },
  bodySmall: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 17,
    color: colors.cocoaSoft,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    lineHeight: 12,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  button: {
    fontFamily: fonts.display,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: -0.2,
  },
  numeric: {
    fontFamily: fonts.displayBold,
    fontSize: 28,
    lineHeight: 30,
    letterSpacing: -0.8,
    color: colors.cocoa,
  },
};

export const layout = {
  maxWidth: 520,
  screenPadding: 18,
  tabBarHeight: 78,
} as const;
