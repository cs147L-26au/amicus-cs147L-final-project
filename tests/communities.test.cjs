const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  COMMUNITIES,
  getCommunity,
  getMyCommunities,
  getMyGroupIdsInCommunity,
} = require("../src/data/communities.ts");

// Just the fields the community logic reads, like the 3 built-in groups and
// a group from the Supabase "groups" table.
const PALO_ALTO = {
  id: "palo-alto-divorce",
  state: "California",
  caseType: "Family Law",
  communityIds: ["california-divorce", "california-family-law"],
};
const SAN_JOSE = { id: "san-jose-family-law", state: "California", caseType: "Family Law" };
const AUSTIN_CUSTODY = { id: "tx-travis-county-austin-custody", state: "Texas", caseType: "Custody" };
const STARTED = { id: "new-123" }; // a group someone started

const names = (groups, state) => getMyCommunities(groups, state).map((c) => c.name);

test("every state has a community for each case type plus General", () => {
  assert.equal(COMMUNITIES.length, 51 * 5 + 1); // + California Divorce
  assert.equal(getCommunity("new-york-small-claims")?.name, "New York Small Claims");
  assert.equal(getCommunity("district-of-columbia-housing")?.name, "District of Columbia Housing & Eviction");
});

test("only your state's General before joining a group", () => {
  assert.deepEqual(names([]), ["California General"]);
  assert.deepEqual(names([], "Ohio"), ["Ohio General"]);
});

test("a divorce group adds both California Divorce and California Family Law", () => {
  assert.deepEqual(names([PALO_ALTO]), [
    "California Divorce",
    "California Family Law",
    "California General",
  ]);
});

test("a family law group adds only California Family Law", () => {
  assert.deepEqual(names([SAN_JOSE]), ["California Family Law", "California General"]);
});

test("a group from Supabase adds its own state's community", () => {
  assert.deepEqual(names([AUSTIN_CUSTODY], "Texas"), ["Texas Custody", "Texas General"]);
});

test("leaving your only divorce group removes the divorce community", () => {
  const joined = [PALO_ALTO, SAN_JOSE];
  const afterLeaving = joined.filter((group) => group.id !== "palo-alto-divorce");
  assert.deepEqual(names(afterLeaving), ["California Family Law", "California General"]);
});

test("each card lists only your groups in that community", () => {
  const joined = [PALO_ALTO, SAN_JOSE, STARTED];
  const ids = (id) => getMyGroupIdsInCommunity(getCommunity(id), joined);
  assert.deepEqual(ids("california-divorce"), ["palo-alto-divorce"]);
  assert.deepEqual(ids("california-family-law"), ["palo-alto-divorce", "san-jose-family-law"]);
  assert.deepEqual(ids("california-general"), ["new-123"]);
});
