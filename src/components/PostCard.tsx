import { Pressable, StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import {
  colors,
  radius,
  shadows,
  spacing,
  typography,
} from "@/constants/theme";
import Icon from "@/components/Icon";
import { setPostLiked } from "@/lib/communityPosts";
import { Post } from "@/data/posts";
import { setPostSaved } from "@/lib/savedPosts";

type PostCardProps = {
  post: Post;
  onPress?: () => void;
  isHighlighted?: boolean;
};

export default function PostCard({
  post,
  onPress,
  isHighlighted,
}: PostCardProps) {
  const [liked, setLiked] = useState(post.liked ?? false);
  const [bookmarked, setBookmarked] = useState(post.saved ?? false);
  const [likeCount, setLikeCount] = useState(post.likes);

  const timeAgo = getTimeAgo(post.timestamp);

  const handleLike = (e: any) => {
    e.stopPropagation();
    const nowLiked = !liked;
    // Update the heart right away, then save in the background.
    setLiked(nowLiked);
    setLikeCount(nowLiked ? likeCount + 1 : likeCount - 1);
    setPostLiked(post.id, nowLiked);
  };

  const handleBookmark = (e: any) => {
    e.stopPropagation();
    const nowSaved = !bookmarked;
    setBookmarked(nowSaved);
    setPostSaved(post.id, nowSaved).then((ok) => {
      if (!ok) setBookmarked(!nowSaved);
    });
  };

  // The comment bubble opens the full post, where the comments are.
  const handleComment = (e: any) => {
    e.stopPropagation();
    onPress?.();
  };

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Post by ${post.authorName}: ${post.content}`}
      style={({ pressed }) => [
        styles.card,
        isHighlighted && styles.cardHighlighted,
        pressed && styles.pressed,
      ]}>
      {/* Header with author info */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Icon name="profile" size={22} color={colors.slate} />
        </View>
        <View style={styles.authorInfo}>
          <Text style={styles.authorName}>{post.authorName}</Text>
          <Text style={styles.timestamp}>{timeAgo}</Text>
        </View>
        <Pressable
          style={styles.bookmarkButton}
          onPress={handleBookmark}
          accessibilityRole="button"
          accessibilityLabel={`${bookmarked ? "Remove" : "Save"} post`}>
          <Icon
            name="bookmark"
            size={24}
            color={bookmarked ? colors.amicusBlue : colors.slate}
            filled={bookmarked}
          />
        </Pressable>
      </View>

      {/* Post content */}
      <Text style={styles.content} numberOfLines={3}>
        {post.content}
      </Text>

      {/* Footer with reactions */}
      <View style={styles.footer}>
        <View style={styles.reactions}>
          <Pressable
            onPress={handleLike}
            style={({ pressed }) => [
              styles.reaction,
              pressed && styles.reactionPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Like post, ${likeCount} likes`}>
            <Icon
              name="like"
              size={18}
              color={liked ? colors.amicusBlue : colors.slate}
              filled={liked}
            />
            <Text style={[styles.reactionCount, liked && styles.likedText]}>
              {likeCount}
            </Text>
          </Pressable>
          <Pressable
            onPress={handleComment}
            style={({ pressed }) => [
              styles.reaction,
              pressed && styles.reactionPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Comment on post, ${post.comments} comments`}>
            <Icon name="comment" size={18} color={colors.slate} />
            <Text style={styles.reactionCount}>{post.comments}</Text>
          </Pressable>
        </View>
        <View style={styles.topicTag}>
          <Text style={styles.topicLabel}>{post.topic}</Text>
        </View>
      </View>
    </Pressable>
  );
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 60) {
    return `${diffMins} minute${diffMins !== 1 ? "s" : ""} ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays !== 1 ? "s" : ""} ago`;
  } else {
    return date.toLocaleDateString();
  }
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
  },
  // Your post right after you share it (same look as Figma's post-success screen)
  cardHighlighted: {
    backgroundColor: colors.butter,
    borderColor: colors.duckYellow,
  },
  pressed: {
    opacity: 0.8,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.cloud,
    alignItems: "center",
    justifyContent: "center",
  },
  authorInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  authorName: {
    ...typography.button,
    color: colors.ink,
  },
  timestamp: {
    ...typography.caption,
    color: colors.slate,
  },
  bookmarkButton: {
    padding: spacing.sm,
  },
  content: {
    ...typography.bodySmall,
    color: colors.ink,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reactions: {
    flexDirection: "row",
    gap: spacing.lg,
  },
  reaction: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
  },
  reactionPressed: {
    opacity: 0.7,
    backgroundColor: colors.cloud,
  },
  reactionCount: {
    ...typography.caption,
    color: colors.slate,
  },
  likedText: {
    color: colors.amicusBlue,
    fontWeight: "600",
  },
  topicTag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.amicusBlue,
    borderRadius: radius.full,
  },
  topicLabel: {
    ...typography.tag,
    color: colors.amicusBlue,
  },
});
