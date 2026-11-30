// Design tokens copied from the Amicus Figma file (Design System page).
// Use these instead of hard-coding colors, fonts, and spacing in screens.

export const colors = {
  amicusBlue: "#3F5FEF", // Brand/Amicus Blue
  skyBlue: "#75B9F2", // Brand/Sky Blue
  ink: "#1F2433", // Neutral/Ink
  slate: "#6B7280", // Neutral/Slate
  cloud: "#F4F4F0", // Neutral/Cloud
  border: "#E4E2D4", // Neutral/Border
  white: "#FFFFFF", // Neutral/White
  butter: "#F4EDB6", // Warm/Butter
  duckYellow: "#F0D054", // Warm/Duck Yellow
  success: "#34B27B", // Feedback/Success
  deepRed: "#E63946", // Feedback/Like
};

// Poppins weights loaded in src/app/_layout.tsx
export const fonts = {
  regular: "Poppins_400Regular",
  medium: "Poppins_500Medium",
  semiBold: "Poppins_600SemiBold",
};

// Text styles from Figma. Spread these into a StyleSheet, e.g. { ...typography.h2 }
export const typography = {
  h2: { fontFamily: fonts.semiBold, fontSize: 28, lineHeight: 36 },
  h3: { fontFamily: fonts.semiBold, fontSize: 20, lineHeight: 28 },
  h4: { fontFamily: fonts.semiBold, fontSize: 16, lineHeight: 24 },
  bodyLarge: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 26 },
  bodySmall: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 22 },
  button: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
  tag: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  inputLabel: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  caption: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 16 },
  eyebrow: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 1.32,
    textTransform: "uppercase" as const,
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
};

// Space between screen content and the left/right edges of the phone.
// Figma frames use 16, but that felt cramped on real phones, so screens use 24.
// Change it here to adjust every screen at once.
export const layout = {
  screenPadding: 24,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
};

export const shadows = {
  card: "0px 4px 16px 0px rgba(31, 36, 51, 0.08)", // Shadow/Card
  small: "0px 4px 8px 0px rgba(31, 36, 51, 0.08)",
  raised: "0px 8px 24px 0px rgba(31, 36, 51, 0.16)", // Shadow/Raised
};
