import { supabase } from "@/lib/supabase";
import { getGroup } from "@/data/groups";
import type { Post } from "@/data/posts";

// One row of the Supabase "posts" table, plus its like count.
type PostRow = {
  id: number;
  user_id: string;
  username: string;
  group_id: string;
  content: string;
  topic: string;
  created_at: string;
  post_likes: { count: number }[];
};

const COLUMNS =
  "id, user_id, username, group_id, content, topic, created_at, post_likes(count)";

const toPost = (row: PostRow, likedIds: Set<number>): Post => ({
  id: String(row.id),
  authorId: row.user_id,
  authorName: row.username,
  groupId: row.group_id,
  groupName: getGroup(row.group_id)?.name ?? "",
  content: row.content,
  topic: row.topic,
  timestamp: new Date(row.created_at),
  likes: row.post_likes[0]?.count ?? 0,
  comments: 0, // comments aren't built yet
  liked: likedIds.has(row.id),
});

// The logged-in user's id (read from the saved login, no network call).
async function getMyUserId() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id;
}

// A community's posts, newest first, with like counts and which ones you liked.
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
  const rows = (data ?? []) as unknown as PostRow[];

  // Which of these posts did I like?
  const likedIds = new Set<number>();
  const userId = await getMyUserId();
  if (userId && rows.length > 0) {
    const { data: likes } = await supabase
      .from("post_likes")
      .select("post_id")
      .eq("user_id", userId)
      .in(
        "post_id",
        rows.map((row) => row.id),
      );
    (likes ?? []).forEach((like) => likedIds.add(like.post_id));
  }

  return rows.map((row) => toPost(row, likedIds));
}

// Saves a new post. Returns false if it didn't save.
export async function createPost(
  groupId: string,
  content: string,
  topic: string,
): Promise<boolean> {
  const { error } = await supabase
    .from("posts")
    .insert({ group_id: groupId, content, topic }); // the database fills in user_id and username
  if (error) {
    console.warn("Saving post failed:", error.message);
    return false;
  }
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
