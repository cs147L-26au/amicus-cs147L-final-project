import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import InfoRow from "@/components/InfoRow";
import RoleBadge from "@/components/RoleBadge";
import { colors, radius, shadows, spacing, typography } from "@/constants/theme";
import { Group } from "@/data/groups";

type GroupFeatureCardProps = {
  group: Group;
  role?: "Member" | "Leader";
  // In Figma, tapping the card opens the group chat (Task 2). Pass onPress once
  // that screen exists; until then the card is not tappable.
  onPress?: () => void;
};

// Large card for a joined group on Home.
export default function GroupFeatureCard({ group, role = "Member", onPress }: GroupFeatureCardProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Image
        source={group.photo}
        style={styles.photo}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <View style={styles.info}>
        <RoleBadge role={role} />
        <Text style={styles.name}>{group.name}</Text>
        <InfoRow icon="calendar" text={group.scheduleShort} />
        <InfoRow icon="pin" text={group.location} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    boxShadow: shadows.card,
  },
  pressed: {
    opacity: 0.85,
  },
  photo: {
    width: "100%",
    height: 112,
  },
  info: {
    gap: spacing.xs,
    padding: spacing.lg,
  },
  name: {
    ...typography.h3,
    color: colors.ink,
  },
});
