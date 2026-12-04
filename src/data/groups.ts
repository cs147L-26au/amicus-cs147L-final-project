// The 3 groups from the Figma prototype are built in here (see README
// "Hard-coded Items"). Every other group comes from the Supabase "groups"
// table (see src/lib/groups.ts and supabase/seed_example_data.sql).

import { ImageSourcePropType } from "react-native";

export type Session = {
  id: string;
  label: string; // e.g. "Tue, Nov 3"
};

export type Group = {
  id: string;
  name: string;
  scheduleShort: string; // shown on cards, e.g. "7pm Tuesdays"
  scheduleLong: string; // shown on Group details, e.g. "Tuesdays · 7:00 pm"
  city: string;
  location: string;
  address: string;
  memberCount: number;
  leader: string;
  about: string;
  tags: string[]; // used by the filter chips on "Groups for you"
  photo: ImageSourcePropType; // header photo on Group details and Home cards
  firstSession: string; // shown in the "You joined" notification, e.g. "Nov 3, 7pm"
  sessions: Session[];
  // Where it meets and what it's for. Groups people start don't have these.
  state?: string; // "California"
  county?: string; // "Santa Clara County", same names as sign-up
  caseType?: string; // one of CASE_TYPES in src/data/caseOptions.ts
  // Ask the Community communities it belongs to. Leave out to use the
  // state's community for its case type (src/data/communities.ts).
  communityIds?: string[];
};

// Group photos in assets/images. Groups in Supabase name one of these.
export const GROUP_PHOTOS: Record<string, ImageSourcePropType> = {
  courthouse: require("../../assets/images/group-courthouse.jpg"),
  "san-jose": require("../../assets/images/group-san-jose.jpg"),
  "mountain-view": require("../../assets/images/group-mountain-view.jpg"),
};

// One row of the Supabase "groups" table.
export type GroupRow = {
  id: string;
  name: string;
  state: string;
  county: string;
  city: string;
  case_type: string;
  tag: string;
  schedule_short: string;
  schedule_long: string;
  location: string;
  address: string;
  member_count: number;
  leader: string;
  about: string;
  photo: string;
  first_session: string;
  sessions: Session[];
};

export const groupFromRow = (row: GroupRow): Group => ({
  id: row.id,
  name: row.name,
  scheduleShort: row.schedule_short,
  scheduleLong: row.schedule_long,
  city: row.city,
  location: row.location,
  address: row.address,
  memberCount: row.member_count,
  leader: row.leader,
  about: row.about,
  tags: [row.tag],
  photo: GROUP_PHOTOS[row.photo] ?? GROUP_PHOTOS.courthouse,
  firstSession: row.first_session,
  sessions: row.sessions ?? [],
  state: row.state,
  county: row.county,
  caseType: row.case_type,
});

export const GROUPS: Group[] = [
  {
    id: "palo-alto-divorce",
    name: "Palo Alto Divorce",
    scheduleShort: "7pm Tuesdays",
    scheduleLong: "Tuesdays · 7:00 pm",
    city: "Palo Alto",
    location: "Mitchell Park Library, Palo Alto",
    address: "3700 Middlefield Rd, Palo Alto, CA 94303",
    memberCount: 14,
    leader: "sunnyday",
    about:
      "A weekly peer group for people handling their own divorce case. Members swap tips on paperwork and hearings, and support each other through the process.",
    tags: ["Family Law", "Divorce"],
    photo: GROUP_PHOTOS.courthouse,
    state: "California",
    county: "Santa Clara County",
    caseType: "Family Law",
    communityIds: ["california-divorce", "california-family-law"],
    firstSession: "Nov 3, 7pm",
    sessions: [
      { id: "pad-nov-3", label: "Tue, Nov 3" },
      { id: "pad-nov-17", label: "Tue, Nov 17" },
    ],
  },
  {
    id: "san-jose-family-law",
    name: "San Jose Family Law",
    scheduleShort: "6pm Wednesdays",
    scheduleLong: "Wednesdays · 6:00 pm",
    city: "San Jose",
    location: "Dr. Martin Luther King Jr. Library, San Jose",
    address: "150 E San Fernando St, San Jose, CA 95112",
    memberCount: 22,
    leader: "maplewood",
    about:
      "A peer group for people working through family law cases on their own, like custody, support, and visitation. Bring your questions and leave with a plan for your next step.",
    tags: ["Family Law", "Custody"],
    photo: GROUP_PHOTOS["san-jose"],
    state: "California",
    county: "Santa Clara County",
    caseType: "Family Law",
    firstSession: "Nov 4, 6pm",
    sessions: [
      { id: "sjfl-nov-4", label: "Wed, Nov 4" },
      { id: "sjfl-nov-18", label: "Wed, Nov 18" },
    ],
  },
  {
    id: "mountain-view-divorce",
    name: "Mountain View Divorce",
    scheduleShort: "6:30pm Thursdays",
    scheduleLong: "Thursdays · 6:30 pm",
    city: "Mountain View",
    location: "Mountain View Public Library, Mountain View",
    address: "585 Franklin St, Mountain View, CA 94041",
    memberCount: 9,
    leader: "bluejay",
    about:
      "A small, welcoming group for people going through a divorce without a lawyer. Members share what worked for them, from filling out forms to getting ready for court.",
    tags: ["Family Law", "Divorce"],
    photo: GROUP_PHOTOS["mountain-view"],
    state: "California",
    county: "Santa Clara County",
    caseType: "Family Law",
    communityIds: ["california-divorce", "california-family-law"],
    firstSession: "Nov 5, 6:30pm",
    sessions: [
      { id: "mvd-nov-5", label: "Thu, Nov 5" },
      { id: "mvd-nov-19", label: "Thu, Nov 19" },
    ],
  },
];

// "Led by sunnyday", "Led by you", or "Led by sunnyday and you" once you
// become a leader of a group someone else started.
export function ledByText(group: Group, myName: string, iLeadThisGroup: boolean) {
  if (group.leader === myName) return "Led by you";
  if (iLeadThisGroup) return `Led by ${group.leader} and you`;
  return `Led by ${group.leader}`;
}

export function getGroup(id: string | undefined): Group | undefined {
  return GROUPS.find((group) => group.id === id);
}

// True for the groups above and the ones in Supabase. False for groups
// people started (Task 4), whose ids start with "new-".
export function isBuiltInGroup(groupId: string): boolean {
  return !groupId.startsWith("new-");
}

// First session dates for the prototype week in Figma (Mon Nov 2 to Sun Nov 8).
const FIRST_SESSION_DATES: Record<string, string> = {
  monday: "Mon, Nov 2",
  tuesday: "Tue, Nov 3",
  wednesday: "Wed, Nov 4",
  thursday: "Thu, Nov 5",
  friday: "Fri, Nov 6",
  saturday: "Sat, Nov 7",
  sunday: "Sun, Nov 8",
};

// "Wednesdays at 7pm" -> { scheduleShort: "7pm Wednesdays", firstSessionLabel: "Wed, Nov 4" }
// If the text doesn't look like "<day>s at <time>", the card just shows what was typed.
export function describeSchedule(timeText: string) {
  const [dayPart, hourPart] = timeText.split(" at ");
  const dayKey = dayPart.trim().toLowerCase().replace(/s$/, ""); // "wednesdays" -> "wednesday"
  const firstSessionLabel = FIRST_SESSION_DATES[dayKey];

  if (!hourPart || !firstSessionLabel) {
    return { scheduleShort: timeText.trim(), firstSessionLabel: null };
  }
  return {
    scheduleShort: `${hourPart.trim()} ${dayPart.trim()}`,
    firstSessionLabel,
  };
}
