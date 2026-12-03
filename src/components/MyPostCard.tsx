import { Pressable, StyleSheet, Text, View } from "react-native";
import Icon from "@/components/Icon";
import TopicTag from "@/components/TopicTag";
import {
  colors,
  radius,
  shadows,
  spacing,
  typography,
} from "@/constants/theme";
import type { Post } from "@/data/posts";

type MyPostCardProps = {
  post: Post;
  width: number; // Profile shows two cards per row, like Saved Posts
  onPress?: () => void;
};

// A post you wrote, shown on Profile under "Your posts".
export default function MyPostCard({ post, width, onPress }: MyPostCardProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Your post about ${post.topic}: ${post.content}`}
      style={({ pressed }) => [styles.card, { width }, pressed && styles.pressed]}>
      <TopicTag label={post.topic} />
      <Text style={styles.excerpt} numberOfLines={4}>
        {post.content}
      </Text>

      {/* Pushes the counts to the bottom so cards line up */}
      <View style={styles.spacer} />

      <View style={styles.counts}>
        <View style={styles.count}>
          <Icon name="like" size={16} color={colors.slate} />
          <Text style={styles.countText}>{post.likes}</Text>
        </View>
        <View style={styles.count}>
          <Icon name="comment" size={16} color={colors.slate} />
          <Text style={styles.countText}>{post.comments}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 160,
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    boxShadow: shadows.small,
  },
  pressed: { opacity: 0.8 },
  excerpt: {
    ...typography.caption,
    fontSize: 12,
    lineHeight: 18,
    color: colors.ink,
  },
  spacer: { flex: 1 },
  counts: {
    flexDirection: "row",
    gap: spacing.lg,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  count: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  countText: { ...typography.caption, color: colors.slate },
});