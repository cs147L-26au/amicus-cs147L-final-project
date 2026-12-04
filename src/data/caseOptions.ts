// Dropdown options on the "Tell us about your case" screen, copied from Figma.

export const STATES = ["California", "Oregon", "Washington", "Nevada", "Arizona"];

export const COUNTIES = [
  "Santa Clara County",
  "San Mateo County",
  "Alameda County",
  "San Francisco County",
  "Contra Costa County",
];

export const CASE_TYPES = ["Family Law", "Custody", "Small claims", "Housing and eviction", "Not sure yet"];

// Filter chips on "Groups for you": one per case type. Matches the "tag" of
// each group (src/data/groups.ts and the Supabase "groups" table).
export const GROUP_FILTERS = ["All", "Family Law", "Custody", "Small claims", "Housing"];
