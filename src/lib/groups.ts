import { supabase } from "@/lib/supabase";
import { GROUPS, groupFromRow, type Group, type GroupRow } from "@/data/groups";

// Local groups saved in the Supabase "groups" table (filled by
// supabase/seed_example_data.sql). The 3 built-in groups in
// src/data/groups.ts aren't in the table, so they're added here.

const COLUMNS =
  "id, name, state, county, city, case_type, tag, schedule_short, schedule_long, location, address, member_count, leader, about, photo, first_session, sessions";

// Every group in one county, built-in ones first, then by town and name.
export async function fetchGroupsNear(
  state: string,
  county: string,
): Promise<Group[]> {
  const builtIn = GROUPS.filter(
    (group) => group.state === state && group.county === county,
  );
  const { data, error } = await supabase
    .from("groups")
    .select(COLUMNS)
    .eq("state", state)
    .eq("county", county)
    .order("city")
    .order("name")
    .limit(200);
  if (error) {
    console.warn("Loading groups failed:", error.message);
    return builtIn;
  }
  return [...builtIn, ...((data ?? []) as GroupRow[]).map(groupFromRow)];
}

// Looks up groups by id (the ones you joined). Ids that aren't in the
// table, like built-in groups or ones people started, are skipped.
export async function fetchGroupsById(ids: string[]): Promise<Group[]> {
  const wanted = ids.filter(
    (id) => !id.startsWith("new-") && !GROUPS.some((group) => group.id === id),
  );
  if (wanted.length === 0) return [];
  const { data, error } = await supabase
    .from("groups")
    .select(COLUMNS)
    .in("id", wanted);
  if (error) {
    console.warn("Loading your groups failed:", error.message);
    return [];
  }
  return ((data ?? []) as GroupRow[]).map(groupFromRow);
}
