import { supabase } from "@/lib/supabase";
import type { Post } from "@/data/posts";
import {
  COLUMNS,
  fetchLikedIds,
  getMyUserId,
  toPost,
  type PostRow,
} from "@/lib/communityPosts";

// A post you saved, with your private note to self.
export type SavedPost = {
  post: Post;
  note: string;
  savedAt: Date;
  noteUpdatedAt: Date | null;
};

type SavedRow = {
  post_id: number;
  note: string;
  created_at: string;
  note_updated_at: string | null;
  posts: PostRow | null; // null if the post was deleted
};

const SAVED_COLUMNS = `post_id, note, created_at, note_updated_at, posts(${COLUMNS})`;

// Everything you saved, most recently saved first.
export async function fetchSavedPosts(): Promise<SavedPost[]> {
  const userId = await getMyUserId();
  if (!userId) return [];
  const { data, error } = await supabase
    .from("saved_posts")
    .select(SAVED_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) {
    console.warn("Loading saved posts failed:", error.message);
    return [];
  }
  const rows = ((data ?? []) as unknown as SavedRow[]).filter(
    (row): row is SavedRow & { posts: PostRow } => row.posts !== null,
  );
  const likedIds = await fetchLikedIds(rows.map((row) => row.post_id));
  return rows.map((row) => ({
    post: toPost(row.posts, likedIds, new Set([row.post_id])),
    note: row.note,
    savedAt: new Date(row.created_at),
    noteUpdatedAt: row.note_updated_at ? new Date(row.note_updated_at) : null,
  }));
}

// Your note on one post, or null if you haven't saved it.
export async function fetchSavedNote(
  postId: string,
): Promise<{ note: string; noteUpdatedAt: Date | null } | null> {
  const id = Number(postId);
  const userId = await getMyUserId();
  if (!Number.isInteger(id) || !userId) return null;
  const { data, error } = await supabase
    .from("saved_posts")
    .select("note, note_updated_at")
    .eq("user_id", userId)
    .eq("post_id", id)
    .maybeSingle();
  if (error) {
    console.warn("Loading saved note failed:", error.message);
    throw error;
  }
  if (!data) return null;
  return {
    note: data.note,
    noteUpdatedAt: data.note_updated_at ? new Date(data.note_updated_at) : null,
  };
}

// Saves or unsaves a post. Unsaving also deletes its note.
// Returns false if it didn't work (or the post is a sample post).
export async function setPostSaved(
  postId: string,
  saved: boolean,
): Promise<boolean> {
  const id = Number(postId);
  const userId = await getMyUserId();
  if (!Number.isInteger(id) || !userId) return false;

  const { error } = saved
    ? await supabase
        .from("saved_posts")
        // ignoreDuplicates: saving twice keeps the note you already wrote
        .upsert(
          { post_id: id, user_id: userId },
          { onConflict: "user_id,post_id", ignoreDuplicates: true },
        )
    : await supabase
        .from("saved_posts")
        .delete()
        .eq("post_id", id)
        .eq("user_id", userId);
  if (error) {
    console.warn("Saving post failed:", error.message);
    return false;
  }
  return true;
}

// Writes your note to self. Also saves the post if it wasn't saved yet.
export async function saveNote(postId: string, note: string): Promise<boolean> {
  const id = Number(postId);
  const userId = await getMyUserId();
  if (!Number.isInteger(id) || !userId) return false;

  const { error } = await supabase.from("saved_posts").upsert(
    {
      post_id: id,
      user_id: userId,
      note: note.trim(),
      note_updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,post_id" },
  );
  if (error) {
    console.warn("Saving note failed:", error.message);
    return false;
  }
  return true;
}
