import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, shadows, spacing, typography } from "@/constants/theme";
import Icon from "@/components/Icon";
import { Community } from "@/data/communities";

type CommunityHeaderProps = {
  group: Community;
  onNewPost?: () => void;
};

export default function CommunityHeader({ group, onNewPost }: CommunityHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.titles}>
        <Text style={styles.name}>{group.name}</Text>
        <Text style={styles.memberCount}>
          {group.memberCount.toLocaleString()} members statewide
        </Text>
      </View>
      <Pressable
        onPress={onNewPost}
        style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
      >
        <Icon name="plus" size={24} color={colors.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  titles: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    ...typography.h2,
    color: colors.ink,
  },
  memberCount: {
    ...typography.caption,
    color: colors.slate,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.duckYellow,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
  },
  addButtonPressed: {
    opacity: 0.8,
  },
});
