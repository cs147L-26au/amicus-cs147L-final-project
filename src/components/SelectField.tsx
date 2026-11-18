import { Pressable, StyleSheet, Text, View } from "react-native";
import Icon from "@/components/Icon";
import { colors, radius, shadows, spacing, typography } from "@/constants/theme";

type SelectFieldProps = {
  label: string;
  placeholder: string;
  options: string[];
  value: string | null;
  open: boolean;
  // The parent decides which menu is open, so only one is open at a time.
  onToggle: () => void;
  onSelect: (option: string) => void;
};

// Dropdown from Figma (Select Field + Dropdown Menu + Dropdown Option).
export default function SelectField({
  label,
  placeholder,
  options,
  value,
  open,
  onToggle,
  onSelect,
}: SelectFieldProps) {
  let fieldText;
  if (value) {
    fieldText = <Text style={styles.valueText}>{value}</Text>;
  } else {
    fieldText = <Text style={styles.placeholderText}>{placeholder}</Text>;
  }

  return (
    // Raise the open field above the fields below it so the menu can overlap them.
    <View style={[styles.container, open && styles.containerOpen]}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open }}
        style={[styles.field, open && styles.fieldOpen]}
      >
        {fieldText}
        <Icon
          name={open ? "chevron-up" : "chevron-down"}
          size={20}
          color={open ? colors.amicusBlue : colors.ink}
        />
      </Pressable>

      {open ? (
        <View style={styles.menu}>
          {options.map((option) => {
            const selected = option === value;
            return (
              <Pressable
                key={option}
                onPress={() => onSelect(option)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={({ pressed }) => [
                  styles.option,
                  (selected || pressed) && styles.optionSelected,
                ]}
              >
                <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                  {option}
                </Text>
                {selected ? <Icon name="check" size={20} color={colors.amicusBlue} /> : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: spacing.xs,
  },
  containerOpen: {
    zIndex: 10,
    elevation: 10,
  },
  label: {
    ...typography.inputLabel,
    color: colors.ink,
  },
  field: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.white,
  },
  fieldOpen: {
    borderWidth: 2,
    borderColor: colors.amicusBlue,
    paddingHorizontal: spacing.lg - 1,
  },
  valueText: {
    ...typography.bodySmall,
    flex: 1,
    color: colors.ink,
  },
  placeholderText: {
    ...typography.bodySmall,
    flex: 1,
    color: colors.slate,
  },
  menu: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    marginTop: spacing.xs,
    padding: spacing.xs,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    boxShadow: shadows.raised,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.sm,
  },
  optionSelected: {
    backgroundColor: colors.cloud,
  },
  optionText: {
    ...typography.bodySmall,
    flex: 1,
    color: colors.ink,
  },
  optionTextSelected: {
    color: colors.amicusBlue,
  },
});
