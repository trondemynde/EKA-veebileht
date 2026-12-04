import { Platform, TextStyle, ViewStyle } from 'react-native';

export const colors = {
  paper: '#F5EFE3',
  paperDeep: '#EDE3D2',
  paperSoft: '#FAF5EA',
  card: '#FFFCF5',
  white: '#FFFDF8',
  ink: '#17271D',
  inkSoft: '#405345',
  muted: '#768276',
  mutedLight: '#99A095',
  line: 'rgba(23, 39, 29, 0.14)',
  lineStrong: 'rgba(23, 39, 29, 0.28)',
  forest: '#1E3A2A',
  forestLight: '#2E513A',
  forestMuted: '#53705A',
  moss: '#6E8C5D',
  sage: '#A9B79B',
  sageLight: '#DDE4D3',
  red: '#B43C28',
  redDeep: '#8A2B1C',
  redSoft: '#EFD6CD',
  amber: '#B67B25',
  amberSoft: '#F1E4C8',
  gold: '#D6A249',
  water: '#4F7C78',
  waterSoft: '#DCE9E5',
  overlay: 'rgba(14, 24, 17, 0.58)',
  black: '#0B140E',
  transparent: 'transparent',
} as const;

export const statusColors = {
  CR: { color: '#A52C20', soft: '#F0D9D2', label: 'Kriitilises seisundis', short: 'CR' },
  EN: { color: '#BA4E2E', soft: '#F3DFD2', label: 'Väljasuremisohus', short: 'EN' },
  VU: { color: '#9D7121', soft: '#F1E6C9', label: 'Ohualtid', short: 'VU' },
  LC: { color: '#3F7A4E', soft: '#DFEEDD', label: 'Elinvõimeline', short: 'LC' },
} as const;

export const fonts = {
  display: 'Fraunces_600SemiBold',
  displayBold: 'Fraunces_700Bold',
  displayItalic: 'Fraunces_600SemiBold_Italic',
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
  xl: 32,
  pill: 999,
} as const;

export const shadow: ViewStyle = Platform.select({
  web: {
    boxShadow: '0 22px 60px rgba(23, 39, 29, 0.13)',
  } as ViewStyle,
  default: {
    shadowColor: '#17271D',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.13,
    shadowRadius: 28,
    elevation: 8,
  },
}) as ViewStyle;

export const shadowSoft: ViewStyle = Platform.select({
  web: {
    boxShadow: '0 8px 26px rgba(23, 39, 29, 0.08)',
  } as ViewStyle,
  default: {
    shadowColor: '#17271D',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
}) as ViewStyle;

export const type: Record<string, TextStyle> = {
  displayXL: {
    fontFamily: fonts.display,
    fontSize: 46,
    lineHeight: 47,
    letterSpacing: -1.7,
    color: colors.ink,
  },
  displayL: {
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 38,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  displayM: {
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 31,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  displayS: {
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 26,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  italic: {
    fontFamily: fonts.displayItalic,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 23,
    color: colors.inkSoft,
  },
  bodySmall: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkSoft,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  button: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.1,
  },
};

export const layout = {
  screenPadding: 22,
  maxWidth: 560,
  tabBarHeight: 76,
} as const;

export const HABITAT_LABELS: Record<string, string> = {
  kõik: 'Kõik elupaigad',
  mets: 'Mets',
  nõmm: 'Nõmm',
  soo: 'Sood',
  niit: 'Niit',
  vesi: 'Vesi',
  park: 'Pargid',
};
