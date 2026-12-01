import { Platform, ViewStyle } from 'react-native';

// Brand palette — pulled from the pastel gradient background + onboarding colors.
export const colors = {
  ink: '#2B2340',
  inkSoft: '#6B6480',
  white: '#FFFFFF',
  card: 'rgba(255,255,255,0.92)',
  line: '#EADFF0',
  orange: '#F9C194',
  pink: '#F598B6',
  lightPink: '#FFD5EA',
  teal: '#8EDAD9',
  tealDark: '#1DC8C0',
  periwinkle: '#C5CEF1',
  yellow: '#F7ECD1',
  accent: '#F84D89',
  danger: '#E5484D',
  success: '#2FB47C',
};

export const radius = { sm: 12, md: 18, lg: 26, pill: 999 };

export const spacing = { xs: 6, sm: 10, md: 16, lg: 24, xl: 32 };

// Rotating pastel tints used for event cards.
export const cardTints = [colors.orange, colors.lightPink, colors.teal, colors.pink, colors.yellow, colors.periwinkle];

export const shadow: ViewStyle = Platform.select<ViewStyle>({
  ios: {
    shadowColor: '#5B3F8C',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 14,
  },
  android: { elevation: 4 },
  default: {},
}) as ViewStyle;

export const background = require('./Images/background.jpg');
