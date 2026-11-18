import { Pressable, StyleSheet, Text } from "react-native";
import { colors, radius, typography } from "@/constants/theme";

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
};

// Pill button from Figma (Button component: Primary, Secondary, Disabled).
export default function Button({ label, onPress, variant = "primary", disabled = false }: ButtonProps) {
  let containerStyle;
  let labelStyle;
  if (disabled) {
    containerStyle = styles.disabled;
    labelStyle = styles.disabledLabel;
  } else if (variant === "secondary") {
    containerStyle = styles.secondary;
    labelStyle = styles.secondaryLabel;
  } else {
    containerStyle = styles.primary;
    labelStyle = styles.primaryLabel;
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.base, containerStyle, pressed && styles.pressed]}
    >
      <Text style={[styles.label, labelStyle]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: "100%",
    minHeight: 40,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  primary: {
    backgroundColor: colors.amicusBlue,
  },
  secondary: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.amicusBlue,
  },
  disabled: {
    backgroundColor: colors.cloud,
  },
  pressed: {
    opacity: 0.8,
  },
  label: {
    ...typography.button,
  },
  primaryLabel: {
    color: colors.white,
  },
  secondaryLabel: {
    color: colors.amicusBlue,
  },
  disabledLabel: {
    color: colors.slate,
  },
});
