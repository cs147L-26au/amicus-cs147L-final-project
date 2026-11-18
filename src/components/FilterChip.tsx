import { Pressable, StyleSheet, Text } from "react-native";
import { colors, radius, spacing, typography } from "@/constants/theme";

type FilterChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

export default function FilterChip({ label, selected, onPress }: FilterChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[styles.chip, selected ? styles.chipSelected : styles.chipUnselected]}
    >
      <Text style={[styles.label, selected ? styles.labelSelected : styles.labelUnselected]}>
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
  label: {
    ...typography.tag,
  },
  labelSelected: {
    color: colors.white,
  },
  labelUnselected: {
    color: colors.slate,
  },
});
