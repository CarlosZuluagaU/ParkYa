import { TextStyle } from 'react-native';

/**
 * Nombres logicos de familia -> se registran con estos mismos keys en
 * `useLoadFonts`. Headings: Barlow Condensed. Cuerpo: Libre Franklin.
 */
export const fontFamily = {
  displayBold: 'BarlowCondensed-Bold',
  displayExtraBold: 'BarlowCondensed-ExtraBold',
  bodyRegular: 'LibreFranklin-Regular',
  bodyMedium: 'LibreFranklin-Medium',
  bodySemiBold: 'LibreFranklin-SemiBold',
  bodyBold: 'LibreFranklin-Bold',
} as const;

export type FontFamilyKey = keyof typeof fontFamily;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  display: 34,
  displayLg: 44,
} as const;

/** `fontVariant` para cifras que deben alinearse (precios, cronometro). */
export const tabularNums: TextStyle = { fontVariant: ['tabular-nums'] };

type Variant =
  | 'displayLg'
  | 'display'
  | 'title'
  | 'heading'
  | 'subtitle'
  | 'body'
  | 'bodyStrong'
  | 'caption'
  | 'overline'
  | 'button'
  | 'price'
  | 'timer';

export const textVariants: Record<Variant, TextStyle> = {
  displayLg: {
    fontFamily: fontFamily.displayExtraBold,
    fontSize: fontSize.displayLg,
    lineHeight: 48,
    letterSpacing: 0.2,
  },
  display: {
    fontFamily: fontFamily.displayExtraBold,
    fontSize: fontSize.display,
    lineHeight: 38,
    letterSpacing: 0.2,
  },
  title: {
    fontFamily: fontFamily.displayBold,
    fontSize: fontSize.xxl,
    lineHeight: 32,
  },
  heading: {
    fontFamily: fontFamily.displayBold,
    fontSize: fontSize.xl,
    lineHeight: 26,
  },
  subtitle: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.lg,
    lineHeight: 24,
  },
  body: {
    fontFamily: fontFamily.bodyRegular,
    fontSize: fontSize.md,
    lineHeight: 22,
  },
  bodyStrong: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.md,
    lineHeight: 22,
  },
  caption: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
    lineHeight: 18,
  },
  overline: {
    fontFamily: fontFamily.bodyBold,
    fontSize: fontSize.xs,
    lineHeight: 16,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  button: {
    fontFamily: fontFamily.bodyBold,
    fontSize: fontSize.md,
    letterSpacing: 0.3,
  },
  price: {
    fontFamily: fontFamily.displayBold,
    fontSize: fontSize.xl,
    ...tabularNums,
  },
  timer: {
    fontFamily: fontFamily.displayBold,
    fontSize: fontSize.displayLg,
    ...tabularNums,
  },
};

export const typography = { fontFamily, fontSize, textVariants, tabularNums };
export type Typography = typeof typography;
