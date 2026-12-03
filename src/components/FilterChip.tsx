import { Pressable, StyleSheet, Text } from "react-native";
import { colors, radius, spacing, typography } from "@/constants/theme";

type FilterChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  // "small" is for the topic chips in Ask the Community.
  size?: "default" | "small";
};

export default function FilterChip({ label, selected, onPress, size = "default" }: FilterChipProps) {
  const small = size === "small";
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        small && styles.chipSmall,
        selected ? styles.chipSelected : styles.chipUnselected,
        !selected && small && styles.chipSmallUnselected,
      ]}
    >
      <Text
        style={[
          styles.label,
          small && styles.labelSmall,
          selected ? styles.labelSelected : styles.labelUnselected,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  chipSelected: {
    backgroundColor: colors.amicusBlue,
  },
  chipUnselected: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
    // Keep selected and unselected chips the same height.
    paddingVertical: spacing.sm - 1.5,
  },
  chipSmall: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  chipSmallUnselected: {
    paddingVertical: spacing.xs - 1.5,
  },
  label: {
    ...typography.tag,
  },
  labelSmall: {
    fontSize: 11,
    lineHeight: 14,
  },
  labelSelected: {
    color: colors.white,
  },
  labelUnselected: {
    color: colors.slate,
  },
});
