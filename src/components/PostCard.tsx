import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type GestureResponderEvent,
} from "react-native";
import { useEffect, useState } from "react";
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
import { fetchSavedNote, saveNote, setPostSaved } from "@/lib/savedPosts";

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
  const [editingNote, setEditingNote] = useState(false);
  const [note, setNote] = useState("");
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setBookmarked(post.saved ?? false);
    setEditingNote(false);
    setNote("");
    setDraft("");
  }, [post]);

  const timeAgo = getTimeAgo(post.timestamp);

  const startEditingNote = async () => {
    setSaving(true);
    try {
      const savedNote = await fetchSavedNote(post.id);
      if (!savedNote) {
        Alert.alert("Couldn't load your note", "Check your connection and try again.");
        return;
      }
      setNote(savedNote.note);
      setDraft(savedNote.note);
      setEditingNote(true);
    } catch {
      Alert.alert("Couldn't load your note", "Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleLike = (e: any) => {
    e.stopPropagation();
    const nowLiked = !liked;
    // Update the heart right away, then save in the background.
    setLiked(nowLiked);
    setLikeCount(nowLiked ? likeCount + 1 : likeCount - 1);
    setPostLiked(post.id, nowLiked);
  };

  const updateBookmark = async (nowSaved: boolean) => {
    setSaving(true);
    try {
      const ok = await setPostSaved(post.id, nowSaved);
      if (!ok) {
        Alert.alert(
          nowSaved ? "Couldn't save post" : "Couldn't remove post",
          Number.isInteger(Number(post.id))
            ? "Check your connection and make sure you're signed in."
            : "Sample posts can't be saved.",
        );
        return;
      }
      setBookmarked(nowSaved);
      setNote("");
      setDraft("");
      // Just show the "Note to self" box; the keyboard only opens if they tap it.
      setEditingNote(false);
    } catch {
      Alert.alert(
        nowSaved ? "Couldn't save post" : "Couldn't remove post",
        "Check your connection and try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleBookmark = async (e: GestureResponderEvent) => {
    e.stopPropagation();
    if (!bookmarked) {
      updateBookmark(true);
      return;
    }
    // Only warn if there's a note that would be lost. The note isn't loaded
    // until the user opens it, so check for one first.
    let hasNote = note.trim() !== "";
    if (!hasNote) {
      try {
        const savedNote = await fetchSavedNote(post.id);
        // If we can't tell (savedNote is null), warn to be safe.
        hasNote = !savedNote || savedNote.note.trim() !== "";
      } catch {
        hasNote = true;
      }
    }
    if (hasNote) {
      Alert.alert("Remove from saved?", "Your note to self will be deleted too.", [
        { text: "Cancel", style: "cancel" },
        { text: "Remove", style: "destructive", onPress: () => updateBookmark(false) },
      ]);
    } else {
      updateBookmark(false);
    }
  };

  const submitNote = async () => {
    setSaving(true);
    try {
      const ok = await saveNote(post.id, draft);
      if (!ok) {
        Alert.alert("Couldn't save your note", "Check your connection and try again.");
        return;
      }
      setNote(draft.trim());
      setEditingNote(false);
    } catch {
      Alert.alert("Couldn't save your note", "Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  // The comment bubble opens the full post, where the comments are.
  const handleComment = (e: any) => {
    e.stopPropagation();
    onPress?.();
  };

  return (
    <View style={[styles.card, isHighlighted && styles.cardHighlighted]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Post by ${post.authorName}: ${post.content}`}
        style={({ pressed }) => [styles.postContent, pressed && styles.pressed]}>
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
            disabled={saving}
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

        <Text style={styles.content} numberOfLines={3}>
          {post.content}
        </Text>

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
      {bookmarked && (
        <View style={styles.noteBox}>
          <Text style={styles.noteLabel}>Note to self</Text>
          {editingNote ? (
            <>
              <TextInput
                value={draft}
                onChangeText={setDraft}
                placeholder="Why did you save this?"
                placeholderTextColor={colors.slate}
                accessibilityLabel="Note to self"
                multiline
                maxLength={500}
                autoFocus
                editable={!saving}
                style={styles.noteInput}
              />
              <View style={styles.noteActions}>
                <Pressable
                  onPress={() => setEditingNote(false)}
                  disabled={saving}
                  accessibilityRole="button">
                  <Text style={styles.noteCancel}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={submitNote}
                  disabled={saving}
                  accessibilityRole="button">
                  <Text style={styles.noteSave}>Save note</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <Pressable
              onPress={startEditingNote}
              disabled={saving}
              accessibilityRole="button"
              accessibilityLabel={note ? "Edit note to self" : "Add or edit note to self"}>
              <Text style={styles.noteText}>{note || "Tap to add or edit a note"}</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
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
  postContent: { gap: spacing.md },
  noteBox: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.butter,
  },
  noteLabel: { ...typography.eyebrow, color: colors.amicusBlue },
  noteText: { ...typography.bodySmall, color: colors.ink },
  noteInput: {
    ...typography.bodySmall,
    minHeight: 66,
    padding: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
    color: colors.ink,
    textAlignVertical: "top",
  },
  noteActions: { flexDirection: "row", justifyContent: "flex-end", gap: spacing.lg },
  noteCancel: { ...typography.button, color: colors.slate },
  noteSave: { ...typography.button, color: colors.amicusBlue },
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
