import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import Icon from "@/components/Icon";
import TopAppBar from "@/components/TopAppBar";
import TopicTag from "@/components/TopicTag";
import MessageComposer from "@/components/MessageComposer";
import type { Post } from "@/data/posts";
import { fetchPost, setPostLiked } from "@/lib/communityPosts";
import { fetchSavedNote, saveNote, setPostSaved } from "@/lib/savedPosts";
import { colors, radius, spacing, typography, layout } from "@/constants/theme";

const shortDate = (date: Date) =>
  date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
const longDate = (date: Date) =>
  date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

type Comment = {
  id: string;
  text: string;
  timestamp: Date;
  username: string;
  likes: number;
  liked: boolean;
};


export default function PostDetailScreen() {
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [note, setNote] = useState("");
  const [noteDate, setNoteDate] = useState<Date | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);


  useEffect(() => {
    let active = true;
    Promise.all([fetchPost(id), fetchSavedNote(id)]).then(
      ([loaded, savedNote]) => {
        if (!active) return;
        setPost(loaded);
        if (loaded) {
          setSaved(loaded.saved ?? false);
          setLiked(loaded.liked ?? false);
          setLikeCount(loaded.likes);
        }
        setNote(savedNote?.note ?? "");
        setNoteDate(savedNote?.noteUpdatedAt ?? null);
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [id]);

  const toggleLike = () => {
    const nowLiked = !liked;
    setLiked(nowLiked);
    setLikeCount((count) => count + (nowLiked ? 1 : -1));
    setPostLiked(id, nowLiked);
  };

  const unsave = async () => {
    setSaved(false);
    const ok = await setPostSaved(id, false);
    if (!ok) {
      setSaved(true);
      return;
    }
    setNote("");
    setNoteDate(null);
  };

  const toggleSaved = () => {
    if (!saved) {
      setSaved(true);
      setPostSaved(id, true).then((ok) => {
        if (!ok) setSaved(false);
      });
      return;
    }
    // Unsaving deletes the note, so check first if there is one.
    if (note) {
      Alert.alert(
        "Remove from saved?",
        "Your note to self will be deleted too.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Remove", style: "destructive", onPress: unsave },
        ],
      );
    } else {
      unsave();
    }
  };

  const startEditing = () => {
    setDraft(note);
    setEditing(true);
  };

  const submitNote = async () => {
    const ok = await saveNote(id, draft);
    if (!ok) {
      Alert.alert(
        "Couldn't save your note",
        "Check your connection and try again.",
      );
      return;
    }
    setNote(draft.trim());
    setNoteDate(new Date());
    setSaved(true); // writing a note also saves the post
    setEditing(false);
  };

  const submitComment = () => {
    if (comment.trim() === "") return;
    
    const newComment: Comment = {
      id: Date.now().toString(),
      text: comment.trim(),
      timestamp: new Date(),
      username: "You",
      likes: 0,
      liked: false,
    };
    
    setComments((current) => [...current, newComment]);
    setComment("");
    Keyboard.dismiss();
    // TODO: Send comment to backend
    console.log("Comment submitted:", newComment);
  };

  const toggleCommentLike = (commentId: string) => {
    setComments((current) =>
      current.map((cmt) =>
        cmt.id === commentId
          ? {
              ...cmt,
              liked: !cmt.liked,
              likes: cmt.liked ? cmt.likes - 1 : cmt.likes + 1,
            }
          : cmt,
      ),
    );
  };

  const title = from === "mine" ? "Your Post" : "Saved Posts";

  if (loading || !post) {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <TopAppBar title={title} />
        <View style={styles.center}>
          {loading ? (
            <ActivityIndicator color={colors.amicusBlue} />
          ) : (
            <Text style={styles.meta}>This post isn't available anymore.</Text>
          )}
        </View>
      </SafeAreaView>
    );
  }

  const commentCount = post.comments + comments.length;

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar title={title} />
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.meta}>
            {post.groupName} · Posted by {post.authorName} ·{" "}
            {longDate(post.timestamp)}
          </Text>

          <Text style={styles.content}>{post.content}</Text>

          {/* Likes, comments, topic, Saved */}
          <View style={styles.actions}>
            <Pressable
              onPress={toggleLike}
              style={styles.reaction}
              accessibilityRole="button"
              accessibilityLabel={`Like post, ${likeCount} likes`}>
              <Icon
                name="like"
                size={18}
                color={liked ? colors.amicusBlue : colors.slate}
                filled={liked}
              />
              <Text style={styles.count}>{likeCount}</Text>
            </Pressable>
            <View style={styles.reaction}>
              <Icon name="comment" size={18} color={colors.slate} />
              <Text style={styles.count}>{commentCount}</Text>
            </View>
            <View style={styles.spacer} />
            <TopicTag label={post.topic} />
            <Pressable
              onPress={toggleSaved}
              style={styles.savedButton}
              accessibilityRole="button"
              accessibilityLabel={saved ? "Remove from saved" : "Save post"}
              hitSlop={8}>
              <Text style={styles.savedLabel}>{saved ? "Saved" : "Save"}</Text>
              <Icon name="bookmark" color={colors.amicusBlue} filled={saved} />
            </Pressable>
          </View>

          {/* Note to self: tap to add or edit (only show if post is saved) */}
          {saved && (
            <>
              {editing ? (
                <View style={styles.noteBox}>
                  <Text style={styles.noteLabel}>Note to self</Text>
                  <TextInput
                    value={draft}
                    onChangeText={setDraft}
                    placeholder="Why did you save this?"
                    placeholderTextColor={colors.slate}
                    multiline
                    maxLength={500}
                    autoFocus
                    style={styles.noteInput}
                  />
                  <View style={styles.noteActions}>
                    <Pressable
                      onPress={() => setEditing(false)}
                      accessibilityRole="button"
                      hitSlop={8}>
                      <Text style={styles.noteCancel}>Cancel</Text>
                    </Pressable>
                    <Pressable
                      onPress={submitNote}
                      accessibilityRole="button"
                      hitSlop={8}>
                      <Text style={styles.noteSave}>Save note</Text>
                    </Pressable>
                  </View>
                </View>
              ) : (
                <Pressable
                  onPress={startEditing}
                  accessibilityRole="button"
                  accessibilityLabel={
                    note
                      ? `Note to self: ${note}. Tap to edit.`
                      : "Add a note to self"
                  }
                  style={({ pressed }) => [
                    styles.noteBox,
                    pressed && styles.pressed,
                  ]}>
                  <View style={styles.noteHeader}>
                    <Text style={styles.noteLabel}>Note to self</Text>
                    {noteDate ? (
                      <Text style={styles.noteDate}>
                        Note added {shortDate(noteDate)}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={note ? styles.noteText : styles.notePlaceholder}>
                    {note || "Tap to add a note to self"}
                  </Text>
                </Pressable>
              )}
            </>
          )}

          {/* Comments section */}
          <View style={styles.comments}>
            <Text style={styles.commentsTitle}>
              Comments ({commentCount})
            </Text>
            {comments.length > 0 ? (
              [...comments]
                .sort((a, b) => b.likes - a.likes)
                .map((cmt) => (
                  <View key={cmt.id} style={styles.commentRow}>
                    <View style={styles.avatarPlaceholder} />
                    <View style={styles.commentContent}>
                      <View style={styles.usernameTime}>
                        <Text style={styles.username}>{cmt.username}</Text>
                        <Text style={styles.commentTime}>
                          {shortDate(cmt.timestamp)}
                        </Text>
                      </View>
                      <Text style={styles.commentText}>{cmt.text}</Text>
                    </View>
                    <Pressable
                      onPress={() => toggleCommentLike(cmt.id)}
                      style={styles.commentLikeButton}
                      accessibilityRole="button"
                      accessibilityLabel={`Like comment, ${cmt.likes} upvotes`}
                      accessibilityState={{ selected: cmt.liked }}
                      hitSlop={8}>
                      <Icon
                        name="like"
                        size={20}
                        color={cmt.liked ? colors.amicusBlue : colors.slate}
                        filled={cmt.liked}
                      />
                      <Text style={styles.count}>{cmt.likes}</Text>
                    </Pressable>
                  </View>
                ))
            ) : (
              <Text style={styles.meta}>No comments yet.</Text>
            )}
          </View>
        </ScrollView>
        
        {/* Comment composer at bottom */}
        <View style={styles.composerContainer}>
          <MessageComposer
            value={comment}
            onChangeText={setComment}
            onSend={submitComment}
            placeholder="Add a comment"
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  body: {
    gap: spacing.lg,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  meta: { ...typography.caption, color: colors.slate },
  content: { ...typography.bodyLarge, color: colors.ink },
  noteBox: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.butter,
  },
  noteHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  noteLabel: { ...typography.eyebrow, color: colors.amicusBlue },
  noteDate: { ...typography.caption, color: colors.slate },
  noteText: { ...typography.bodySmall, color: colors.ink },
  notePlaceholder: { ...typography.bodySmall, color: colors.slate },
  noteInput: {
    ...typography.bodySmall,
    minHeight: 66,
    padding: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.white,
    color: colors.ink,
    textAlignVertical: "top",
  },
  noteActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacing.lg,
    paddingTop: spacing.xs,
  },
  noteCancel: { ...typography.button, color: colors.slate },
  noteSave: { ...typography.button, color: colors.amicusBlue },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  reaction: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  count: { ...typography.caption, color: colors.slate },
  spacer: { flex: 1 },
  savedButton: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  savedLabel: { ...typography.tag, color: colors.amicusBlue },
  comments: { gap: spacing.md },
  commentsTitle: { ...typography.h4, color: colors.ink },
  commentRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: colors.cloud,
    flexShrink: 0,
  },
  commentContent: {
    flex: 1,
    gap: spacing.xs,
  },
  usernameTime: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  username: {
    ...typography.eyebrow,
    color: colors.ink,
    fontSize: 11,
  },
  commentTime: { ...typography.caption, color: colors.slate, fontSize: 11 },
  commentText: { ...typography.bodySmall, color: colors.ink },
  commentLikeButton: {
    flexDirection: "row",
    minHeight: 32,
    gap: spacing.xs,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  pressed: { opacity: 0.8 },
  composerContainer: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
});
