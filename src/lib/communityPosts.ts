import { supabase } from "@/lib/supabase";
import { getCommunity } from "@/data/communities";
import type { Post } from "@/data/posts";

// One row of the Supabase "posts" table, plus its like count.
export type PostRow = {
  id: number;
  user_id: string;
  username: string;
  group_id: string;
  content: string;
  topic: string;
  created_at: string;
  post_likes: { count: number }[];
  post_comments: { count: number }[];
};

export const COLUMNS =
  "id, user_id, username, group_id, content, topic, created_at, post_likes(count), post_comments(count)";

export const toPost = (
  row: PostRow,
  likedIds: Set<number> = new Set(),
  savedIds: Set<number> = new Set(),
): Post => ({
  id: String(row.id),
  authorId: row.user_id,
  authorName: row.username,
  groupId: row.group_id,
  groupName: getCommunity(row.group_id)?.name ?? row.group_id,
  content: row.content,
  topic: row.topic,
  timestamp: new Date(row.created_at),
  likes: row.post_likes[0]?.count ?? 0,
  comments: row.post_comments[0]?.count ?? 0,
  liked: likedIds.has(row.id),
  saved: savedIds.has(row.id),
});

// The logged-in user's id (read from the saved login, no network call).
export async function getMyUserId() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id;
}

// Which of these posts did I like (post_likes) or save (saved_posts)?
async function myPostIds(
  table: "post_likes" | "saved_posts",
  postIds: number[],
): Promise<Set<number>> {
  const ids = new Set<number>();
  const userId = await getMyUserId();
  if (!userId || postIds.length === 0) return ids;
  const { data } = await supabase
    .from(table)
    .select("post_id")
    .eq("user_id", userId)
    .in("post_id", postIds);
  (data ?? []).forEach((row: { post_id: number }) => ids.add(row.post_id));
  return ids;
}

export const fetchLikedIds = (postIds: number[]) =>
  myPostIds("post_likes", postIds);
export const fetchSavedIds = (postIds: number[]) =>
  myPostIds("saved_posts", postIds);

// Turns rows into Posts, with your likes and saves filled in.
async function rowsToPosts(rows: PostRow[]): Promise<Post[]> {
  const ids = rows.map((row) => row.id);
  const [likedIds, savedIds] = await Promise.all([
    fetchLikedIds(ids),
    fetchSavedIds(ids),
  ]);
  return rows.map((row) => toPost(row, likedIds, savedIds));
}

// A community's posts, newest first.
export async function fetchPosts(groupId: string): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select(COLUMNS)
    .eq("group_id", groupId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) {
    console.warn("Loading posts failed:", error.message);
    return [];
  }
  return rowsToPosts((data ?? []) as unknown as PostRow[]);
}

// Posts you wrote, in any community (Profile → Your posts).
export async function fetchMyPosts(): Promise<Post[]> {
  const userId = await getMyUserId();
  if (!userId) return [];
  const { data, error } = await supabase
    .from("posts")
    .select(COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) {
    console.warn("Loading your posts failed:", error.message);
    return [];
  }
  return rowsToPosts((data ?? []) as unknown as PostRow[]);
}

// One post, for the full post screen. null if it was deleted.
export async function fetchPost(postId: string): Promise<Post | null> {
  const id = Number(postId);
  if (!Number.isInteger(id)) return null; // sample posts aren't in Supabase
  const { data, error } = await supabase
    .from("posts")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) console.warn("Loading post failed:", error.message);
  if (!data) return null;
  const [post] = await rowsToPosts([data as unknown as PostRow]);
  return post;
}

// The post you just shared, so the community page can highlight it once.
let justPostedId: string | null = null;

// Returns the id of the post you just shared (if any) and forgets it, so the
// highlight only shows the first time you're back on the community page.
export function takeJustPostedId(): string | null {
  const id = justPostedId;
  justPostedId = null;
  return id;
}

// Saves a new post. Returns false if it didn't save.
export async function createPost(
  groupId: string,
  content: string,
  topic: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("posts")
    .insert({ group_id: groupId, content, topic }) // the database fills in user_id and username
    .select("id")
    .single();
  if (error) {
    console.warn("Saving post failed:", error.message);
    return false;
  }
  justPostedId = String(data.id);
  return true;
}

// Likes or unlikes a post. Sample posts (ids like "post-1") aren't in Supabase, so they're skipped.
export async function setPostLiked(postId: string, liked: boolean) {
  const id = Number(postId);
  if (!Number.isInteger(id)) return;
  const userId = await getMyUserId();
  if (!userId) return;

  const { error } = liked
    ? await supabase.from("post_likes").upsert({ post_id: id, user_id: userId })
    : await supabase
        .from("post_likes")
        .delete()
        .eq("post_id", id)
        .eq("user_id", userId);
  if (error) console.warn("Saving like failed:", error.message);
}
