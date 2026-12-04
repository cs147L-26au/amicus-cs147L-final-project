// Ask the Community: statewide communities. Every state has one per case type
// plus a General one, e.g. "Texas Custody" and "Texas General". California
// also has California Divorce. Local groups (src/data/groups.ts and the
// Supabase "groups" table) meet in person in one town; communities cover a
// whole state and are online only.
//
// The id is saved as group_id on each post in the Supabase "posts" table
// (and in supabase/seed_example_data.sql), so don't change how ids are made.

import type { IconName } from "@/components/Icon";
import type { Group } from "@/data/groups";

export type Community = {
  id: string; // "<state>-<kind>", e.g. "new-york-custody"
  name: string;
  state: string;
  memberCount: number; // shown as "1,240 members statewide"
  icon: IconName; // shown on the Ask the Community list
  description: string; // one line on the Ask the Community card
};

// Case types from sign-up (src/data/caseOptions.ts), in list order.
const KINDS: {
  slug: string;
  caseType: string | null; // null = General (any case)
  label: string;
  icon: IconName;
  description: string;
  membersPerMillion: number; // for the example member counts
}[] = [
  { slug: "family-law", caseType: "Family Law", label: "Family Law", icon: "family", description: "Divorce, separation, support, and other family law questions.", membersPerMillion: 22 },
  { slug: "custody", caseType: "Custody", label: "Custody", icon: "calendar", description: "Parenting plans, visitation, and custody mediation.", membersPerMillion: 18 },
  { slug: "small-claims", caseType: "Small claims", label: "Small Claims", icon: "scale", description: "Deposits, unpaid debts, and other small claims cases.", membersPerMillion: 12 },
  { slug: "housing", caseType: "Housing and eviction", label: "Housing & Eviction", icon: "home", description: "Eviction notices, repairs, deposits, and tenant rights.", membersPerMillion: 25 },
  { slug: "general", caseType: null, label: "General", icon: "community", description: "Questions about any legal case, from small claims to housing.", membersPerMillion: 53 },
];

const GENERAL = "general";

// The 50 states plus DC, with 2024 Census population (sizes the example
// member counts). Names match the sign-up list.
type UsState = { name: string; abbr: string; population: number };

export const US_STATES: UsState[] = [
  { name: "Alabama", abbr: "AL", population: 5157699 },
  { name: "Alaska", abbr: "AK", population: 740133 },
  { name: "Arizona", abbr: "AZ", population: 7582384 },
  { name: "Arkansas", abbr: "AR", population: 3088354 },
  { name: "California", abbr: "CA", population: 39431263 },
  { name: "Colorado", abbr: "CO", population: 5957493 },
  { name: "Connecticut", abbr: "CT", population: 3675069 },
  { name: "Delaware", abbr: "DE", population: 1051917 },
  { name: "District of Columbia", abbr: "DC", population: 702250 },
  { name: "Florida", abbr: "FL", population: 23372215 },
  { name: "Georgia", abbr: "GA", population: 11180878 },
  { name: "Hawaii", abbr: "HI", population: 1446146 },
  { name: "Idaho", abbr: "ID", population: 2001619 },
  { name: "Illinois", abbr: "IL", population: 12710158 },
  { name: "Indiana", abbr: "IN", population: 6924275 },
  { name: "Iowa", abbr: "IA", population: 3241488 },
  { name: "Kansas", abbr: "KS", population: 2970606 },
  { name: "Kentucky", abbr: "KY", population: 4588372 },
  { name: "Louisiana", abbr: "LA", population: 4597740 },
  { name: "Maine", abbr: "ME", population: 1405012 },
  { name: "Maryland", abbr: "MD", population: 6263220 },
  { name: "Massachusetts", abbr: "MA", population: 7136171 },
  { name: "Michigan", abbr: "MI", population: 10140459 },
  { name: "Minnesota", abbr: "MN", population: 5793151 },
  { name: "Mississippi", abbr: "MS", population: 2943045 },
  { name: "Missouri", abbr: "MO", population: 6245466 },
  { name: "Montana", abbr: "MT", population: 1137233 },
  { name: "Nebraska", abbr: "NE", population: 2005465 },
  { name: "Nevada", abbr: "NV", population: 3267467 },
  { name: "New Hampshire", abbr: "NH", population: 1409032 },
  { name: "New Jersey", abbr: "NJ", population: 9500851 },
  { name: "New Mexico", abbr: "NM", population: 2130256 },
  { name: "New York", abbr: "NY", population: 19867248 },
  { name: "North Carolina", abbr: "NC", population: 11046024 },
  { name: "North Dakota", abbr: "ND", population: 796568 },
  { name: "Ohio", abbr: "OH", population: 11883304 },
  { name: "Oklahoma", abbr: "OK", population: 4095393 },
  { name: "Oregon", abbr: "OR", population: 4272371 },
  { name: "Pennsylvania", abbr: "PA", population: 13078751 },
  { name: "Rhode Island", abbr: "RI", population: 1112308 },
  { name: "South Carolina", abbr: "SC", population: 5478831 },
  { name: "South Dakota", abbr: "SD", population: 924669 },
  { name: "Tennessee", abbr: "TN", population: 7227750 },
  { name: "Texas", abbr: "TX", population: 31290831 },
  { name: "Utah", abbr: "UT", population: 3503613 },
  { name: "Vermont", abbr: "VT", population: 648493 },
  { name: "Virginia", abbr: "VA", population: 8811195 },
  { name: "Washington", abbr: "WA", population: 7958180 },
  { name: "West Virginia", abbr: "WV", population: 1769979 },
  { name: "Wisconsin", abbr: "WI", population: 5960975 },
  { name: "Wyoming", abbr: "WY", population: 587618 },
];



// "New York" -> "new-york". Same as the SQL in supabase/seed_example_data.sql.
const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const communityIdFor = (state: string, kind: string) =>
  `${slugify(state)}-${kind}`;

// Member counts that were in the app before every state had communities.
const MEMBER_COUNTS: Record<string, number> = {
  "california-divorce": 1240,
  "california-family-law": 860,
  "california-general": 2100,
};

export const COMMUNITIES: Community[] = US_STATES.flatMap((state) => {
  const millions = state.population / 1_000_000;
  const communities = KINDS.map((kind) => {
    const id = communityIdFor(state.name, kind.slug);
    return {
      id,
      name: `${state.name} ${kind.label}`,
      state: state.name,
      memberCount:
        MEMBER_COUNTS[id] ?? Math.max(24, Math.round(millions * kind.membersPerMillion)),
      icon: kind.icon,
      description: kind.description,
    };
  });
  if (state.name === "California") {
    communities.unshift({
      id: "california-divorce",
      name: "California Divorce",
      state: "California",
      memberCount: MEMBER_COUNTS["california-divorce"],
      icon: "document",
      description:
        "California divorce discussion. Ask questions, share what you've learned. Not legal advice.",
    });
  }
  return communities;
});

export function getCommunity(id: string | undefined): Community | undefined {
  return COMMUNITIES.find((community) => community.id === id);
}

const isGeneral = (community: Community) => community.id.endsWith(`-${GENERAL}`);

// The communities a local group belongs to: its state's community for its
// case type. Groups can also list them (the 3 built-in California groups).
// Groups people started have no case type, so they go in General.
export function getGroupCommunityIds(group: Group): string[] {
  if (group.communityIds) return group.communityIds;
  const kind = KINDS.find((k) => k.caseType === group.caseType);
  if (!group.state || !kind) return [];
  return [communityIdFor(group.state, kind.slug)];
}

// The communities you're in: the community of every local group you've
// joined, plus your state's General (always included, last). homeState is
// the state from sign-up; California if you haven't picked one.
export function getMyCommunities(
  joinedGroups: Group[],
  homeState = "California",
): Community[] {
  const ids = new Set(joinedGroups.flatMap(getGroupCommunityIds));
  const generalId = communityIdFor(homeState, GENERAL);
  const joined = COMMUNITIES.filter(
    (community) => ids.has(community.id) && community.id !== generalId,
  );
  const general = getCommunity(generalId) ?? getCommunity("california-general");
  return general ? [...joined, general] : joined;
}

// Which of your joined groups belong to this community. A General
// community takes the groups that aren't in any other community (like a
// group you started).
export function getMyGroupIdsInCommunity(
  community: Community,
  joinedGroups: Group[],
): string[] {
  return joinedGroups
    .filter((group) => {
      const ids = getGroupCommunityIds(group);
      return isGeneral(community) && ids.length === 0
        ? true
        : ids.includes(community.id);
    })
    .map((group) => group.id);
}
