const { test } = require("node:test");
const assert = require("node:assert/strict");
const { getMyCommunities, getMyGroupIdsInCommunity } = require("../src/data/communities.ts");

const names = (joined) => getMyCommunities(joined).map((community) => community.name);

test("only California General before joining a group", () => {
  assert.deepEqual(names([]), ["California General"]);
});

test("a divorce group adds both California Divorce and California Family Law", () => {
  assert.deepEqual(names(["palo-alto-divorce"]), [
    "California Divorce",
    "California Family Law",
    "California General",
  ]);
});

test("a family law group adds only California Family Law", () => {
  assert.deepEqual(names(["san-jose-family-law"]), ["California Family Law", "California General"]);
});

test("leaving your only divorce group removes the divorce community", () => {
  const joined = ["palo-alto-divorce", "san-jose-family-law"];
  const afterLeaving = joined.filter((id) => id !== "palo-alto-divorce");
  assert.deepEqual(names(afterLeaving), ["California Family Law", "California General"]);
});

test("each card lists only your groups in that community", () => {
  const joined = ["palo-alto-divorce", "san-jose-family-law", "new-123"];
  const [divorce, familyLaw, general] = getMyCommunities(joined);
  assert.deepEqual(getMyGroupIdsInCommunity(divorce, joined), ["palo-alto-divorce"]);
  assert.deepEqual(getMyGroupIdsInCommunity(familyLaw, joined), [
    "palo-alto-divorce",
    "san-jose-family-law",
  ]);
  // A group you started isn't in any other community, so it shows under General.
  assert.deepEqual(getMyGroupIdsInCommunity(general, joined), ["new-123"]);
});
