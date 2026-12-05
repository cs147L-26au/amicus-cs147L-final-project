import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Channel } from "@/data/channels";

// Extra channels that group leaders add, saved in the Supabase
// "group_channels" table (supabase/channels.sql). #general and
// #announcements aren't in the table; they come from src/data/channels.ts.

type ChannelRow = {
  slug: string;
  name: string;
  icon: string;
  description: string;
  leader_only: boolean;
};

const COLUMNS = "slug, name, icon, description, leader_only";

const toChannel = (row: ChannelRow): Channel => ({
  id: row.slug,
  name: row.name,
  icon: row.icon,
  description: row.description,
  leaderOnly: row.leader_only,
});

// "Book Club!" -> "book-club". Used as the channel's id in the chat route.
export function channelSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 30)
    .replace(/-+$/, "");
}

// The channels leaders added to one group, oldest first.
export async function fetchGroupChannels(groupId: string): Promise<Channel[]> {
  const { data, error } = await supabase
    .from("group_channels")
    .select(COLUMNS)
    .eq("group_id", groupId)
    .order("created_at");
  if (error) {
    // 42P01 / PGRST205 = the table doesn't exist yet (channels.sql not run)
    if (error.code !== "42P01" && error.code !== "PGRST205")
      console.warn("Loading channels failed:", error.message);
    return [];
  }
  return ((data ?? []) as ChannelRow[]).map(toChannel);
}

export type NewChannel = {
  name: string;
  icon: string;
  description: string;
  leaderOnly: boolean;
};

// Saves a new channel. Returns the channel, or a message to show the leader.
export async function createGroupChannel(
  groupId: string,
  input: NewChannel,
  existingIds: string[], // channels this group already shows
): Promise<{ channel: Channel } | { error: string }> {
  const name = channelSlug(input.name);
  if (!name) return { error: "Use at least one letter or number in the name." };
  if (existingIds.includes(name))
    return { error: `#${name} is already a channel.` };

  const { data, error } = await supabase
    .from("group_channels")
    .insert({
      group_id: groupId,
      slug: name,
      name, // shown as "# book-club", like #general
      icon: input.icon,
      description: input.description.trim(),
      // Only leaders can post in #announcements anyway (announcements.sql)
      leader_only: input.leaderOnly || name === "announcements",
    })
    .select(COLUMNS)
    .single();

  if (error || !data) {
    console.warn("Adding channel failed:", error?.message);
    if (error?.code === "23505")
      return { error: `#${name} is already a channel.` };
    if (error?.code === "42501")
      return { error: "Only the group's leader can add channels." };
    return {
      error:
        "We couldn't add the channel. Check your connection and try again.",
    };
  }
  return { channel: toChannel(data as ChannelRow) };
}

// Loads a group's added channels. Call refresh() after adding one.
export function useGroupChannels(groupId: string | undefined) {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!groupId) return;
    const loaded = await fetchGroupChannels(groupId);
    setChannels(loaded);
    setLoading(false);
  }, [groupId]);

  useEffect(() => {
    setChannels([]);
    setLoading(true);
    refresh();
  }, [refresh]);

  return { channels, loading, refresh };
}
