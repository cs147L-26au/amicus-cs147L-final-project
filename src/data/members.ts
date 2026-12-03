// Sample members from the Figma prototype (G1b · Members, G2c · Channel info).
// The list isn't loaded from Supabase yet, so these names stand in for the
// other people in each group. The count shown comes from memberCount in
// src/data/groups.ts.

import { Group } from "@/data/groups";

const SAMPLE_MEMBERS: Record<string, string[]> = {
  "palo-alto-divorce": [
    "jmart",
    "lemontree",
    "riverstone",
    "sunnybrook",
    "paperkite",
    "juniper",
    "bluebird",
    "daylily",
    "mossy",
    "hillside",
    "brightday",
    "littlefern",
    "wildrose",
  ],
  "san-jose-family-law": [
    "oakleaf",
    "harborview",
    "sparrow",
    "teacup",
    "willow",
    "goldfinch",
    "marigold",
    "pebble",
    "moonbeam",
    "sunroom",
    "hazel",
    "kindred",
    "wildflower",
    "bluejay",
    "seaglass",
    "quietlake",
    "redwood",
    "lilypad",
    "cloudnine",
    "softlanding",
    "warmhearted",
  ],
  "mountain-view-divorce": [
    "pinecone",
    "tidepool",
    "fernhill",
    "starlight",
    "acorn",
    "seabreeze",
    "honeybee",
    "buttercup",
  ],
};

export type Member = {
  username: string;
  isLeader: boolean;
  isYou: boolean;
};

// Leader first, then you, then the sample members. You show up even in a
// group you just started, where you're the only member.
export function getMembers(
  group: Group,
  myName: string,
  iLeadThisGroup: boolean,
): Member[] {
  const members: Member[] = [];
  if (group.leader !== myName) {
    members.push({ username: group.leader, isLeader: true, isYou: false });
  }
  members.push({
    username: myName,
    isLeader: iLeadThisGroup || group.leader === myName,
    isYou: true,
  });
  for (const username of SAMPLE_MEMBERS[group.id] ?? []) {
    if (members.length < group.memberCount && username !== myName) {
      members.push({ username, isLeader: false, isYou: false });
    }
  }
  return members;
}
