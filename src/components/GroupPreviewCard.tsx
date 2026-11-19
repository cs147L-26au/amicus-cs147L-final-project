import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import Icon from "@/components/Icon";
import { colors, radius, shadows, spacing, typography } from "@/constants/theme";
import { Group } from "@/data/groups";

type GroupPreviewCardProps = {
  // Leave group out to draw the gray placeholder version from Figma,
  // which stands in for groups that aren't part of the prototype yet.
  group?: Group;
  onPress?: () => void;
};

// Tappable group suggestion on "Groups for you". Opens Group details.
export default function GroupPreviewCard({ group, onPress }: GroupPreviewCardProps) {
  let info;
  if (group) {
    info = (
      <View style={styles.info}>
        <Text style={styles.name}>{group.name}</Text>
        <Text style={styles.schedule}>{group.scheduleShort}</Text>
        <Text style={styles.meta}>
          {group.city} · {group.memberCount} members
        </Text>
      </View>
    );
  } else {
    info = (
      <View style={styles.info}>
        <View style={[styles.placeholderLine, { height: 10 }]} />
        <View style={[styles.placeholderLine, { height: 8 }]} />
        <View style={[styles.placeholderLine, { height: 7 }]} />
      </View>
    );
  }

  let thumbnail;
  if (group) {
    thumbnail = (
      <Image
        source={group.photo}
        style={styles.thumbnail}
        accessibilityLabel={`Photo for ${group.name}`}
      />
    );
  } else {
    thumbnail = (
      <View style={styles.thumbnail}>
        <Icon name="pin" size={28} color={colors.white} />
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={!group}
      accessibilityRole={group ? "button" : undefined}
      accessibilityLabel={group ? `${group.name}, ${group.scheduleShort}` : undefined}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {thumbnail}
      {info}
      <Icon name="chevron-right" size={20} color={colors.slate} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    boxShadow: shadows.small,
  },
  pressed: {
    opacity: 0.8,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.skyBlue,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    ...typography.h4,
    color: colors.ink,
  },
  schedule: {
    ...typography.bodySmall,
    color: colors.slate,
  },
  meta: {
    ...typography.caption,
    color: colors.slate,
  },
  placeholderLine: {
    width: 154,
    maxWidth: "100%",
    borderRadius: 5,
    backgroundColor: colors.border,
  },
});
