import { Pressable, StyleSheet, Text, View, ScrollView } from "react-native";
import Icon from "@/components/Icon";
import {
  colors,
  radius,
  shadows,
  spacing,
  typography,
} from "@/constants/theme";

type SelectFieldProps = {
  label: string;
  placeholder: string;
  options: string[];
  value: string | null;
  open: boolean;
  // The parent decides which menu is open, so only one is open at a time.
  onToggle: () => void;
  onSelect: (option: string) => void;
  // Shows "Loading…" and blocks opening while options are being fetched.
  loading?: boolean;
  // Greys the field out, e.g. County before a state is picked.
  disabled?: boolean;
  // Shown inside the open menu when there are no options.
  emptyText?: string;
};

export default function SelectField({
  label,
  placeholder,
  options,
  value,
  open,
  onToggle,
  onSelect,
  loading = false,
  disabled = false,
  emptyText = "No options",
}: SelectFieldProps) {
  const blocked = loading || disabled;

  let fieldText;
  if (loading) {
    fieldText = <Text style={styles.placeholderText}>Loading…</Text>;
  } else if (value) {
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
        disabled={blocked}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{
          expanded: open,
          disabled: blocked,
          busy: loading,
        }}
        style={[
          styles.field,
          open && styles.fieldOpen,
          blocked && styles.fieldDisabled,
        ]}>
        {fieldText}
        <Icon
          name={open ? "chevron-up" : "chevron-down"}
          size={20}
          color={open ? colors.amicusBlue : colors.ink}
        />
      </Pressable>

      {open && !blocked ? (
        <View style={styles.menu}>
          <ScrollView
            style={styles.menuScroll}
            contentContainerStyle={styles.menuContent}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled">
            {options.length === 0 ? (
              <Text style={styles.emptyText}>{emptyText}</Text>
            ) : null}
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
                  ]}>
                  <Text
                    style={[
                      styles.optionText,
                      selected && styles.optionTextSelected,
                    ]}>
                    {option}
                  </Text>
                  {selected ? (
                    <Icon name="check" size={20} color={colors.amicusBlue} />
                  ) : null}
                </Pressable>
              );
            })}
          </ScrollView>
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
  fieldDisabled: {
    opacity: 0.5,
  },
  menuScroll: {
    maxHeight: 240,
  },
  menuContent: {
    gap: spacing.xs,
  },
  emptyText: {
    ...typography.bodySmall,
    color: colors.slate,
    padding: spacing.md,
  },
});
