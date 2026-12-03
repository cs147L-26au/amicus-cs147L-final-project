// Chat channels inside a group (Figma: G1a · Group page, G2c · Channel info).
// Every group has #general. The groups already in src/data/groups.ts also have
// #announcements. New groups start with just #general (Figma B4).

import { Group, isBuiltInGroup } from "@/data/groups";

export type Channel = {
  id: string; // used in the chat route, e.g. /home/chat/palo-alto-divorce?channel=general
  name: string;
  icon: string; // a single emoji or "#", shown in the square next to the name
  description: string; // "About this channel" on Channel info
  leaderOnly: boolean; // only the group leader can post (announcements)
};

const GENERAL: Channel = {
  id: "general",
  name: "general",
  icon: "#",
  description:
    "Open chat for everyone in the group. Ask questions, share tips, and support each other.",
  leaderOnly: false,
};

const ANNOUNCEMENTS: Channel = {
  id: "announcements",
  name: "announcements",
  icon: "📢",
  description:
    "Updates from the group leader, like schedule changes and reminders. Only the leader can post here.",
  leaderOnly: true,
};

// Icons people can pick on Channel info ("Change icon").
export const CHANNEL_ICONS = ["#", "📢", "💡", "💬", "📅", "⭐"];

export function getChannels(group: Group): Channel[] {
  return isBuiltInGroup(group.id) ? [ANNOUNCEMENTS, GENERAL] : [GENERAL];
}

// Falls back to #general for a missing or unknown channel id.
export function getChannel(group: Group, channelId: string | undefined): Channel {
  return getChannels(group).find((channel) => channel.id === channelId) ?? GENERAL;
}
