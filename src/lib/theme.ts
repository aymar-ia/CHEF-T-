import { Platform, type TextStyle, type ViewStyle } from 'react-native';

/** Palette reprise du site chef-t.tg (fond noir chaud, rouge signature, or). */
export const colors = {
  bg: '#0D0B0A',
  bgSoft: '#141110',
  card: '#191614',
  cardHi: '#221D19',
  line: '#2E2823',
  cream: '#F2ECE3',
  dim: '#A79E93',
  faint: '#756C62',
  red: '#DB2424',
  redDark: '#A31A1A',
  gold: '#D3A128',
  goldSoft: '#E9C980',
  green: '#3E9E6A',
  overlay: 'rgba(8,6,5,0.72)',
} as const;

export const font = {
  display: 'PlayfairDisplay_700Bold',
  displayBlack: 'PlayfairDisplay_900Black',
  body: 'Montserrat_400Regular',
  medium: 'Montserrat_500Medium',
  semi: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;

export const shadow = Platform.select<ViewStyle>({
  web: { boxShadow: '0 12px 32px rgba(0,0,0,0.45)' } as ViewStyle,
  default: {
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
  } as ViewStyle,
}) as ViewStyle;

export const text = {
  display: {
    fontFamily: font.display,
    color: colors.cream,
    fontSize: 34,
    lineHeight: 40,
  } satisfies TextStyle,
  h2: {
    fontFamily: font.display,
    color: colors.cream,
    fontSize: 24,
    lineHeight: 30,
  } satisfies TextStyle,
  h3: {
    fontFamily: font.semi,
    color: colors.cream,
    fontSize: 16,
    lineHeight: 22,
  } satisfies TextStyle,
  body: {
    fontFamily: font.body,
    color: colors.cream,
    fontSize: 14,
    lineHeight: 21,
  } satisfies TextStyle,
  small: {
    fontFamily: font.body,
    color: colors.dim,
    fontSize: 12,
    lineHeight: 17,
  } satisfies TextStyle,
  label: {
    fontFamily: font.semi,
    color: colors.goldSoft,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  } satisfies TextStyle,
} as const;

export const MAX_W = 520;
export const MAX_W_ADMIN = 1120;
