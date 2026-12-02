import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { ChatMessage } from "@/data/messages";

// One row of the Supabase "messages" table (only the columns we read).
type MessageRow = {
  id: number;
  username: string;
  text: string;
  created_at: string;
};

const COLUMNS = "id, username, text, created_at";

const toChatMessage = (row: MessageRow): ChatMessage => ({
  id: String(row.id),
  username: row.username,
  text: row.text,
  createdAt: row.created_at,
});

// Loads a group's saved messages, listens for new ones (Supabase Realtime),
// and sends yours. Messages are saved in Supabase, so they're still there
// after the app closes.
export function useGroupMessages(groupId: string | undefined) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);

  // Adds rows we don't have yet, oldest first. Your own message can arrive
  // twice (once from sendMessage, once from Realtime), so we skip repeats.
  const addRows = (rows: MessageRow[]) => {
    setMessages((prev) => {
      const seen = new Set(prev.map((message) => message.id));
      const fresh = rows
        .map(toChatMessage)
        .filter((message) => !seen.has(message.id));
      if (fresh.length === 0) return prev;
      return [...prev, ...fresh].sort((a, b) =>
        (a.createdAt ?? "").localeCompare(b.createdAt ?? ""),
      );
    });
  };

  useEffect(() => {
    if (!groupId) return;
    let cancelled = false; // ignore late answers after leaving the screen
    setMessages([]);
    setLoading(true);

    // 1. Load the newest 200 saved messages.
    supabase
      .from("messages")
      .select(COLUMNS)
      .eq("group_id", groupId)
      .order("created_at", { ascending: false })
      .limit(200)
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) console.warn("Loading messages failed:", error.message);
        addRows(data ?? []);
        setLoading(false);
      });

    // 2. Listen for new messages in this group while the screen is open.
    const channel = supabase
      .channel(`group-chat-${groupId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `group_id=eq.${groupId}`,
        },
        (payload) => addRows([payload.new as MessageRow]),
      )
      .subscribe();

    // 3. Stop listening when the screen closes.
    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [groupId]);

  // Saves a message. Returns false if it didn't send (no internet, not a member...).
  const sendMessage = async (text: string) => {
    if (!groupId) return false;
    const { data, error } = await supabase
      .from("messages")
      .insert({ group_id: groupId, text }) // the database fills in user_id and username
      .select(COLUMNS)
      .single();
    if (error) {
      console.warn("Sending message failed:", error.message);
      return false;
    }
    addRows([data]);
    return true;
  };

  return { messages, loading, sendMessage };
}
