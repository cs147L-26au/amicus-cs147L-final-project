import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { ChatMessage } from "@/data/messages";

type MessageRow = {
  id: number;
  user_id: string;
  username: string;
  text: string;
  created_at: string;
  channel: string; // "general" or "announcements" (see src/data/channels.ts)
};

const COLUMNS = "id, user_id, username, text, created_at, channel";

// Until supabase/announcements.sql is run, the messages table has no
// "channel" column. Then every saved message counts as #general, and other
// channels have no saved messages (the chat screen keeps them on the phone).
// 42703 = Postgres "no such column", PGRST204 = Supabase "no such column".
const isMissingChannelColumn = (error: { code?: string } | null) =>
  error?.code === "42703" || error?.code === "PGRST204";

const toChatMessage = (row: MessageRow): ChatMessage => ({
  id: String(row.id),
  username: row.username,
  text: row.text,
  createdAt: row.created_at,
  userId: row.user_id,
});

// The newest saved messages in one channel, newest first.
async function loadMessages(
  groupId: string,
  channelId: string,
  limit: number,
): Promise<MessageRow[]> {
  const query = () =>
    supabase
      .from("messages")
      .select(COLUMNS)
      .eq("group_id", groupId)
      .eq("channel", channelId)
      .order("created_at", { ascending: false })
      .limit(200);

  let { data, error } = await query().eq("channel", channelId);
  if (isMissingChannelColumn(error)) {
    if (channelId !== "general") return [];
    ({ data, error } = await query());
  }
  if (error) console.warn("Loading messages failed:", error.message);
  return data ?? [];
}

// The newest saved message in one channel, for the channel previews on the
// group page. One request, no live updates. Returns null if there isn't one yet.
export async function fetchLatestMessage(
  groupId: string,
  channelId = "general",
): Promise<ChatMessage | null> {
  const [row] = await loadMessages(groupId, channelId, 1);
  return row ? toChatMessage(row) : null;
}

// Loads one channel's saved messages, listens for new ones (Supabase Realtime),
// and sends yours. Messages are saved in Supabase, so they're still there
// after the app closes.
export function useGroupMessages(
  groupId: string | undefined,
  channelId = "general",
) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  // Each sender's duck, by user id (null = they haven't picked one).
  const [avatars, setAvatars] = useState<Record<string, string | null>>({});
  const askedFor = useRef(new Set<string>()); // so each person is only looked up once

  // Looks up the profile photos of senders we haven't seen yet, in one request.
  const loadAvatars = async (userIds: string[]) => {
    const missing = [...new Set(userIds)].filter(
      (id) => id && !askedFor.current.has(id),
    );
    if (missing.length === 0) return;
    missing.forEach((id) => askedFor.current.add(id));
    const { data, error } = await supabase
      .from("profiles")
      .select("id, avatar")
      .in("id", missing);
    if (error) {
      console.warn("Loading profile photos failed:", error.message);
      return;
    }
    setAvatars((prev) => {
      const next = { ...prev };
      for (const row of data ?? []) next[row.id] = row.avatar ?? null;
      return next;
    });
  };

  // Adds rows we don't have yet, oldest first. Your own message can arrive
  // twice (once from sendMessage, once from Realtime), so we skip repeats.
  const addRows = (rows: MessageRow[]) => {
    loadAvatars(rows.map((row) => row.user_id));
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
    loadMessages(groupId, channelId, 200).then((rows) => {
      if (cancelled) return;
      addRows(rows);
      setLoading(false);
    });

    // 2. Listen for new messages in this channel while the screen is open.
    // Realtime only takes one filter, so the channel is checked below.
    const channel = supabase
      .channel(`group-chat-${groupId}-${channelId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `group_id=eq.${groupId}`,
        },
        (payload) => {
          const row = payload.new as MessageRow;
          if (row.channel === channelId) addRows([row]); // skip the other channel
        },
      )
      .subscribe();

    // 3. Stop listening when the screen closes.
    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [groupId, channelId]);

  // Saves a message. Returns false if it didn't send (no internet, not a member...).
  const sendMessage = async (text: string) => {
    if (!groupId) return false;
    // the database fills in user_id and username
    const insert = (row: Record<string, string>) =>
      supabase.from("messages").insert(row).select(COLUMNS).single();

    let { data, error } = await insert({
      group_id: groupId,
      channel: channelId,
      text,
    });
    if (isMissingChannelColumn(error) && channelId === "general") {
      ({ data, error } = await insert({ group_id: groupId, text }));
    }
    if (error || !data) {
      if (error) console.warn("Sending message failed:", error.message);
      return false;
    }
    addRows([data]);
    return true;
  };

  // Attach each sender's duck to their messages.
  const withAvatars = messages.map((message) => ({
    ...message,
    avatarId: message.userId ? avatars[message.userId] : null,
  }));

  return { messages: withAvatars, loading, sendMessage };
}
