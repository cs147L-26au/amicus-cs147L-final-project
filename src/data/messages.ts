// Starter chat messages from the Figma prototype (G2 · Group chat).
// Real messages are saved in the Supabase "messages" table (see src/lib/useGroupMessages.ts).

export type ChatMessage = {
  id: string;
  username: string;
  text: string;
  createdAt?: string;
  userId?: string; // the sender's Supabase user id (starter messages have none)
  avatarId?: string | null; // the sender's duck, from src/data/avatars.ts
};

// The messages already in a channel when you open it (see src/data/channels.ts).
// Takes the current user's name so the welcome message greets them. The
// leader's reminder lives in #announcements, and the welcome in #general.
export function getStarterMessages(
  groupId: string,
  username: string,
  channelId = "general",
): ChatMessage[] {
  if (groupId === "palo-alto-divorce" && channelId === "announcements") {
    return [
      {
        id: "pad-1",
        username: "sunnyday",
        text: "Reminder: no session on 11/10. We will meet again on 11/17!",
      },
    ];
  }
  if (groupId === "palo-alto-divorce" && channelId === "general") {
    return [
      {
        id: "pad-2",
        username: "jmart",
        text: `Welcome, ${username}! Glad you are here.`,
      },
    ];
  }
  return [];
}
