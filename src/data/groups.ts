// Hard-coded group data from the Figma prototype (see README "Hard-coded Items").
// Later this can come from Supabase instead.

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
};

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
    tags: ["Divorce", "Nearby"],
    photo: require("../../assets/images/group-courthouse.jpg"),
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
    tags: ["Custody"],
    photo: require("../../assets/images/group-san-jose.jpg"),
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
    tags: ["Divorce", "Nearby"],
    photo: require("../../assets/images/group-mountain-view.jpg"),
    firstSession: "Nov 5, 6:30pm",
    sessions: [
      { id: "mvd-nov-5", label: "Thu, Nov 5" },
      { id: "mvd-nov-19", label: "Thu, Nov 19" },
    ],
  },
];

export function getGroup(id: string | undefined): Group | undefined {
  return GROUPS.find((group) => group.id === id);
}

// True for the groups above. False for groups people started (Task 4).
export function isBuiltInGroup(groupId: string): boolean {
  return GROUPS.some((group) => group.id === groupId);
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
