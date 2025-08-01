/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const tintColorLight = '#007AFF';  // iOS blue
const tintColorDark = '#0A84FF';   // iOS blue for dark mode
const accentLight = '#FF3B30';     // Red accent
const accentDark = '#FF453A';      // Red accent for dark mode

export const Colors = {
  light: {
    text: '#1C1C1E',
    background: '#F2F2F7',
    card: '#FFFFFF',
    cardSecondary: '#F8F9FA',
    border: '#D1D1D6',
    borderLight: '#E5E5EA',
    tint: tintColorLight,
    accent: accentLight,
    success: '#34C759',
    warning: '#FF9500',
    icon: '#8E8E93',
    tabIconDefault: '#8E8E93',
    tabIconSelected: tintColorLight,
    placeholder: '#8E8E93',
    shadow: '#000000',
  },
  dark: {
    text: '#FFFFFF',
    background: '#000000',
    card: '#1C1C1E',
    cardSecondary: '#2C2C2E',
    border: '#38383A',
    borderLight: '#48484A',
    tint: tintColorDark,
    accent: accentDark,
    success: '#32D74B',
    warning: '#FF9F0A',
    icon: '#8E8E93',
    tabIconDefault: '#8E8E93',
    tabIconSelected: tintColorDark,
    placeholder: '#8E8E93',
    shadow: '#000000',
  },
};
