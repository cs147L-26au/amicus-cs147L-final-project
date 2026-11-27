import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  colors,
  radius,
  shadows,
  spacing,
  typography,
} from "@/constants/theme";
import { SavedPost } from "@/data/savedPosts";

type SavedPostCardProps = {
  // Leave post out to draw the gray placeholder card from Figma.
  post?: SavedPost;
  onPress?: () => void;
};

// One saved post on the Saved Posts screen: title, preview, and note to self.
export default function SavedPostCard({ post, onPress }: SavedPostCardProps) {
  if (!post) {
    return (
      <View style={[styles.card, styles.placeholderCard]}>
        <View style={[styles.placeholderLine, { width: "75%", height: 10 }]} />
        <View style={[styles.placeholderLine, { width: "55%", height: 8 }]} />
        <View style={[styles.placeholderLine, { width: "85%", height: 8 }]} />
        <View style={[styles.placeholderLine, { width: "70%", height: 8 }]} />
        <View style={[styles.placeholderLine, { width: "45%", height: 8 }]} />
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Saved post: ${post.title}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <Text style={styles.title} numberOfLines={1}>
        {post.title}
      </Text>
      <Text style={styles.preview} numberOfLines={3}>
        {post.preview}
      </Text>

      {post.note ? (
        <View style={styles.noteSection}>
          <Text style={styles.noteLabel}>Note to self</Text>
          <Text style={styles.note} numberOfLines={2}>
            {post.note}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 150,
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    boxShadow: shadows.small,
  },
  placeholderCard: {
    width: 130,
    minHeight: 96,
  },
  pressed: {
    opacity: 0.8,
  },
  title: {
    ...typography.h4,
    color: colors.ink,
  },
  preview: {
    ...typography.caption,
    color: colors.slate,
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
    ...typography.bodySmall,
    color: colors.ink,
  },
  placeholderLine: {
    borderRadius: 5,
    backgroundColor: colors.border,
  },
});
