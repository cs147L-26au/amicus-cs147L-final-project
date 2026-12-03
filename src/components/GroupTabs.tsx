import { Pressable, StyleSheet, Text, View } from "react-native";
import Icon from "@/components/Icon";
import { colors, spacing, typography } from "@/constants/theme";

export type GroupTab = "home" | "about" | "members";

const TABS: { key: GroupTab; label: string }[] = [
  { key: "home", label: "Home" },
  { key: "about", label: "About" },
  { key: "members", label: "Members" },
];

type GroupTabsProps = {
  active: GroupTab;
  onChange: (tab: GroupTab) => void;
  // Before you join, only About opens. Home and Members show a lock and are grayed out.
  locked?: boolean;
};

// Home / About / Members tabs on a group's page (Figma: Group Tabs).
export default function GroupTabs({ active, onChange, locked = false }: GroupTabsProps) {
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {TABS.map((tab) => {
        const selected = tab.key === active;
        const disabled = locked && tab.key !== "about";
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            disabled={disabled}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected, disabled }}
            accessibilityHint={disabled ? "Join the group to open this tab" : undefined}
            style={styles.tab}
          >
            <View style={[styles.labelRow, disabled && styles.locked]}>
              {disabled ? <Icon name="lock" size={14} color={colors.slate} /> : null}
              <Text style={[styles.label, selected && styles.labelSelected]}>{tab.label}</Text>
            </View>
            {selected ? <View style={styles.indicator} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1, // three equal tabs
    alignItems: "center",
    paddingTop: spacing.sm,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingBottom: spacing.md,
  },
  locked: {
    opacity: 0.4,
  },
  label: {
    ...typography.button,
    color: colors.slate,
  },
  labelSelected: {
    fontFamily: typography.h4.fontFamily, // Poppins SemiBold
    color: colors.amicusBlue,
  },
  indicator: {
    position: "absolute",
    bottom: -1, // sits on top of the row's bottom border
    left: 0,
    right: 0,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.amicusBlue,
  },
});
