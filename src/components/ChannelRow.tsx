import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "@/constants/theme";

type ChannelRowProps = {
  name: string; // without the "#", e.g. "general"
  icon: string; // "#" or an emoji
  preview: string; // e.g. "jmart: Welcome, flower64!"
  onPress?: () => void;
};

// One channel in a group's channel list (Figma: Channel Row).
export default function ChannelRow({ name, icon, preview, onPress }: ChannelRowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name} channel. ${preview}`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <ChannelIcon icon={icon} />
      <View style={styles.text}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.preview} numberOfLines={1}>
          {preview}
        </Text>
      </View>
    </Pressable>
  );
}

// Light blue square with the channel's "#" or emoji. Also used on Channel info.
export function ChannelIcon({ icon, size = 40 }: { icon: string; size?: number }) {
  return (
    <View
      style={[styles.icon, { width: size, height: size, borderRadius: size / 4 }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text style={[styles.iconText, { fontSize: size * 0.45, lineHeight: size * 0.6 }]}>
        {icon}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.white,
  },
  pressed: {
    opacity: 0.85,
  },
  icon: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(63, 95, 239, 0.1)", // Amicus Blue at 10%
  },
  iconText: {
    fontFamily: typography.h4.fontFamily, // Poppins SemiBold, for "#"
    color: colors.amicusBlue,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  name: {
    ...typography.h4,
    color: colors.ink,
  },
  preview: {
    ...typography.bodySmall,
    color: colors.slate,
  },
});
