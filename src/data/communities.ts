// Ask the Community: statewide communities, one per case type. Local groups
// (src/data/groups.ts) meet in person in one city; communities cover all of
// California and are online only.
//
// The id is saved as group_id on each post in the Supabase "posts" table,
// so don't rename existing ids.

import type { IconName } from "@/components/Icon";

export type Community = {
  id: string;
  name: string;
  memberCount: number; // shown as "1,240 members statewide"
  icon: IconName; // shown on the Ask the Community list
  description: string; // one line on the Ask the Community card
  // The in-person groups (src/data/groups.ts) in this community. Joining one
  // of them adds you to the community.
  localGroupIds: string[];
};

export const COMMUNITIES: Community[] = [
  {
    id: "california-divorce",
    name: "California Divorce",
    memberCount: 1240,
    icon: "document",
    description:
      "California divorce discussion. Ask questions, share what you've learned. Not legal advice.",
    localGroupIds: ["palo-alto-divorce", "mountain-view-divorce"],
  },
  {
    id: "california-family-law",
    name: "California Family Law",
    memberCount: 860,
    icon: "family",
    description: "Custody, child support, and visitation questions.",
    // Divorce is family law too, so the divorce groups are in here as well.
    localGroupIds: ["san-jose-family-law", "palo-alto-divorce", "mountain-view-divorce"],
  },
  // Everyone is in this one, even before joining a group. Keep it last so it
  // shows at the bottom of the list.
  {
    id: "california-general",
    name: "California General",
    memberCount: 2100,
    icon: "community",
    description: "Questions about any legal case, from small claims to housing.",
    localGroupIds: [],
  },
];

const GENERAL_ID = "california-general";

export function getCommunity(id: string | undefined): Community | undefined {
  return COMMUNITIES.find((community) => community.id === id);
}

// The communities you're in: the community of every local group you've
// joined, plus California General (always included, last).
export function getMyCommunities(joinedGroupIds: string[]): Community[] {
  return COMMUNITIES.filter(
    (community) =>
      community.id === GENERAL_ID ||
      community.localGroupIds.some((groupId) => joinedGroupIds.includes(groupId)),
  );
}

// Which of your joined groups belong to this community. California General
// takes the groups that aren't in any other community (like a group you started).
export function getMyGroupIdsInCommunity(
  community: Community,
  joinedGroupIds: string[],
): string[] {
  if (community.id === GENERAL_ID) {
    return joinedGroupIds.filter(
      (groupId) => !COMMUNITIES.some((c) => c.localGroupIds.includes(groupId)),
    );
  }
  return joinedGroupIds.filter((groupId) => community.localGroupIds.includes(groupId));
}
