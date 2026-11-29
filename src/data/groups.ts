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
];

export function getGroup(id: string | undefined): Group | undefined {
  return GROUPS.find((group) => group.id === id);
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
