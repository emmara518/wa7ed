export const BRAND_COLORS = {
  primaryGreen: '#004531',
  darkGreen: '#002D20',
  greenMid: '#005A40',
  orange: '#FF5A00',
  orangeHot: '#FF7A1A',
  orangeDark: '#D94800',
  cream: '#FFF4E5',
  paper: '#FFFDF9',
  white: '#FFFFFF',
  ink: '#0A261B',
  muted: '#526A5F',
} as const;

export const SPACING = {
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  6: '24px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
} as const;

export const RADII = {
  sm: '8px',
  md: '12px',
  lg: '16px',
  petal: '20px 6px 20px 6px',
} as const;

export const LAYOUT_RULES = {
  pageMaxWidth: 'max-w-6xl mx-auto',
  pagePaddingX: 'px-4',
  sectionGap: 'space-y-8',
  gridGap: 'gap-4',
  compactGridGap: 'gap-3',
  bottomNavReserve: 'pb-24',
} as const;
