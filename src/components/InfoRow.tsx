import { StyleSheet, Text, View } from "react-native";
import Icon, { IconName } from "@/components/Icon";
import { colors, spacing, typography } from "@/constants/theme";

type InfoRowProps = {
  icon: IconName;
  text: string;
  iconColor?: string;
};

// Icon + text row used for a group's schedule, location, and members.
export default function InfoRow({ icon, text, iconColor = colors.slate }: InfoRowProps) {
  return (
    <View style={styles.row}>
      <Icon name={icon} size={20} color={iconColor} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  text: {
    ...typography.bodySmall,
    flex: 1,
    color: colors.ink,
  },
});
