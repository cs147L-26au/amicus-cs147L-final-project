import { supabase } from "@/lib/supabase";
import { getMyUserId } from "@/lib/communityPosts";

export type Comment = {
  id: string;
  text: string;
  timestamp: Date;
  username: string;
  userId: string;
  avatarId: string | null; // their duck from Edit Profile, null = gray circle
  likes: number;
  liked: boolean;
};

// One row of the Supabase "post_comments" table, plus its upvote count.
type CommentRow = {
  id: number;
  user_id: string;
  username: string;
  content: string;
  created_at: string;
  comment_likes: { count: number }[];
};

const COMMENT_COLUMNS =
  "id, user_id, username, content, created_at, comment_likes(count)";

const toComment = (
  row: CommentRow,
  likedIds: Set<number>,
  avatars: Record<string, string | null>,
): Comment => ({
  id: String(row.id),
  text: row.content,
  timestamp: new Date(row.created_at),
  username: row.username,
  userId: row.user_id,
  avatarId: avatars[row.user_id] ?? null,
  likes: row.comment_likes[0]?.count ?? 0,
  liked: likedIds.has(row.id),
});

// Each writer's duck, by user id (same lookup the group chat uses).
async function fetchAvatars(userIds: string[]) {
  const avatars: Record<string, string | null> = {};
  const ids = [...new Set(userIds)];
  if (ids.length === 0) return avatars;
  const { data, error } = await supabase
    .from("profiles")
    .select("id, avatar")
    .in("id", ids);
  if (error) console.warn("Loading profile photos failed:", error.message);
  (data ?? []).forEach((row) => (avatars[row.id] = row.avatar ?? null));
  return avatars;
}

// Which of these comments did I upvote?
async function fetchMyCommentLikes(commentIds: number[]) {
  const ids = new Set<number>();
  const userId = await getMyUserId();
  if (!userId || commentIds.length === 0) return ids;
  const { data } = await supabase
    .from("comment_likes")
    .select("comment_id")
    .eq("user_id", userId)
    .in("comment_id", commentIds);
  (data ?? []).forEach((row: { comment_id: number }) =>
    ids.add(row.comment_id),
  );
  return ids;
}

// A post's comments, oldest first. The screen sorts them by upvotes.
export async function fetchComments(postId: string): Promise<Comment[]> {
  const id = Number(postId);
  if (!Number.isInteger(id)) return []; // sample posts aren't in Supabase
  const { data, error } = await supabase
    .from("post_comments")
    .select(COMMENT_COLUMNS)
    .eq("post_id", id)
    .order("created_at", { ascending: true });
  if (error) {
    console.warn("Loading comments failed:", error.message);
    return [];
  }
  const rows = (data ?? []) as unknown as CommentRow[];
  const [likedIds, avatars] = await Promise.all([
    fetchMyCommentLikes(rows.map((row) => row.id)),
    fetchAvatars(rows.map((row) => row.user_id)),
  ]);
  return rows.map((row) => toComment(row, likedIds, avatars));
}

// Saves a comment. Returns the new comment, or null if it didn't save.
export async function addComment(
  postId: string,
  text: string,
  myAvatarId: string | null,
): Promise<Comment | null> {
  const id = Number(postId);
  if (!Number.isInteger(id)) return null;
  const { data, error } = await supabase
    .from("post_comments")
    .insert({ post_id: id, content: text }) // the database fills in user_id and username
    .select(COMMENT_COLUMNS)
    .single();
  if (error) {
    console.warn("Saving comment failed:", error.message);
    return null;
  }
  const row = data as unknown as CommentRow;
  return toComment(row, new Set(), { [row.user_id]: myAvatarId });
}

// Upvotes or un-upvotes a comment.
export async function setCommentLiked(commentId: string, liked: boolean) {
  const id = Number(commentId);
  const userId = await getMyUserId();
  if (!Number.isInteger(id) || !userId) return;
  const { error } = liked
    ? await supabase
        .from("comment_likes")
        .upsert({ comment_id: id, user_id: userId })
    : await supabase
        .from("comment_likes")
        .delete()
        .eq("comment_id", id)
        .eq("user_id", userId);
  if (error) console.warn("Saving comment like failed:", error.message);
}

// Deletes one of your comments. Returns false if it didn't delete.
export async function deleteComment(commentId: string): Promise<boolean> {
  const { error } = await supabase
    .from("post_comments")
    .delete()
    .eq("id", Number(commentId));
  if (error) {
    console.warn("Deleting comment failed:", error.message);
    return false;
  }
  return true;
}
