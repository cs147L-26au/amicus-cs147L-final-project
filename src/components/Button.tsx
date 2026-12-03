import { Pressable, StyleSheet, Text } from "react-native";
import Icon, { IconName } from "@/components/Icon";
import { colors, radius, spacing, typography } from "@/constants/theme";

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "destructive";
  disabled?: boolean;
  // Optional icon after the label, e.g. the check on the "Joined" button.
  icon?: IconName;
};

// Red for Destructive (not in theme.ts yet; same red as Delete on Create group)
const DANGER = "#E5484D";

// Pill button from Figma (Button component: Primary, Secondary, Destructive, Disabled).
export default function Button({ label, onPress, variant = "primary", disabled = false, icon }: ButtonProps) {
  let containerStyle;
  let labelStyle;
  if (disabled) {
    containerStyle = styles.disabled;
    labelStyle = styles.disabledLabel;
  } else if (variant === "secondary") {
    containerStyle = styles.secondary;
    labelStyle = styles.secondaryLabel;
  } else if (variant === "destructive") {
    containerStyle = styles.destructive;
    labelStyle = styles.destructiveLabel;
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
      style={({ pressed }) => [styles.base, containerStyle, pressed && onPress && styles.pressed]}
    >
      <Text style={[styles.label, labelStyle]}>{label}</Text>
      {icon ? <Icon name={icon} size={18} color={labelStyle.color} /> : null}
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
    flexDirection: "row",
    gap: spacing.sm,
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
  destructive: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: DANGER,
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
  destructiveLabel: {
    color: DANGER,
  },
  disabledLabel: {
    color: colors.slate,
  },
});
