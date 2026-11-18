import { StyleSheet, Text, View } from "react-native";
import Icon from "@/components/Icon";
import { colors, radius, spacing, typography } from "@/constants/theme";

// One upcoming meeting on Home, e.g. "Tue, Nov 3 · Palo Alto Divorce".
export default function SessionRow({ label }: { label: string }) {
  return (
    <View style={styles.row}>
      <Icon name="calendar" size={20} color={colors.amicusBlue} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.cloud,
  },
  label: {
    ...typography.button,
    flex: 1,
    color: colors.ink,
  },
});
