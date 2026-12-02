import { Pressable, StyleSheet, Text, View } from "react-native";
import TopicTag from "@/components/TopicTag";
import {
  colors,
  radius,
  shadows,
  spacing,
  typography,
} from "@/constants/theme";
import type { SavedPost } from "@/lib/savedPosts";

type SavedPostCardProps = {
  width: number;
  // Leave saved out to draw the gray placeholder card from Figma.
  saved?: SavedPost;
  onPress?: () => void;
};

// One card in the Saved Posts grid: topic, excerpt, and note to self.
export default function SavedPostCard({
  width,
  saved,
  onPress,
}: SavedPostCardProps) {
  if (!saved) {
    return (
      <View style={[styles.card, { width }]}>
        <View style={[styles.placeholderLine, { width: "75%", height: 10 }]} />
        <View style={[styles.placeholderLine, { width: "55%", height: 8 }]} />
        <View style={[styles.placeholderLine, { width: "85%", height: 8 }]} />
        <View style={[styles.placeholderLine, { width: "45%", height: 8 }]} />
      </View>
    );
  }

  const { post, note } = saved;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Saved post about ${post.topic}: ${post.content}`}
      style={({ pressed }) => [
        styles.card,
        { width },
        pressed && styles.pressed,
      ]}>
      <TopicTag label={post.topic} />
      <Text style={styles.excerpt} numberOfLines={5}>
        {post.content}
      </Text>

      {note ? (
        <View style={styles.noteSection}>
          <Text style={styles.noteLabel}>Note to self</Text>
          <Text style={styles.note} numberOfLines={2}>
            {note}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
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
  noteSection: {
    gap: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  noteLabel: {
    ...typography.eyebrow,
    color: colors.amicusBlue,
  },
  note: {
    ...typography.caption,
    fontSize: 12,
    color: colors.ink,
  },
  placeholderLine: {
    borderRadius: 5,
    backgroundColor: colors.border,
  },
});
