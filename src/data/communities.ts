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
  localGroupIds: string[]; // the in-person groups (src/data/groups.ts) in this community
  // Case types from sign-up (src/data/caseOptions.ts) that put you in this community.
  caseTypes: string[];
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
    caseTypes: ["Family Law"], // as in Figma: flower64 picks Family Law
  },
  {
    id: "california-family-law",
    name: "California Family Law",
    memberCount: 860,
    icon: "family",
    description: "Custody, child support, and visitation questions.",
    localGroupIds: ["san-jose-family-law"],
    caseTypes: ["Custody"],
  },
  // For every case type without its own community yet
  // (Small claims, Housing and eviction, Not sure yet).
  {
    id: "california-general",
    name: "California General",
    memberCount: 2100,
    icon: "community",
    description: "Questions about any legal case, from small claims to housing.",
    localGroupIds: [],
    caseTypes: [],
  },
];

const GENERAL_ID = "california-general";

export function getCommunity(id: string | undefined): Community | undefined {
  return COMMUNITIES.find((community) => community.id === id);
}

// The communities you're added to for your case type. Falls back to
// California General if your case type has none (or you haven't picked one).
export function getCommunitiesForCaseType(caseType: string | undefined): Community[] {
  const matches = COMMUNITIES.filter(
    (community) => caseType !== undefined && community.caseTypes.includes(caseType),
  );
  if (matches.length > 0) return matches;
  return COMMUNITIES.filter((community) => community.id === GENERAL_ID);
}
