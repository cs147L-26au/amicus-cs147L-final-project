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

// The messages already in each group's chat when you open it. Takes the
// current user's name so the welcome message greets them.
export function getStarterMessages(
  groupId: string,
  username: string,
): ChatMessage[] {
  if (groupId === "palo-alto-divorce") {
    return [
      {
        id: "pad-1",
        username: "sunnyday",
        text: "Reminder: no session on 11/10. We will meet again on 11/17!",
      },
      {
        id: "pad-2",
        username: "jmart",
        text: `Welcome, ${username}! Glad you are here.`,
      },
    ];
  }
  return [];
}
