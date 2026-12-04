import { useEffect, useState } from "react";
import {
  Pressable,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import FilterChip from "@/components/FilterChip";
import ChangeLocationSheet from "@/components/ChangeLocationSheet";
import Icon from "@/components/Icon";
import GroupPreviewCard from "@/components/GroupPreviewCard";
import SearchBar from "@/components/SearchBar";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { GROUP_FILTERS } from "@/data/caseOptions";
import type { Group } from "@/data/groups";
import { fetchGroupsNear } from "@/lib/groups";
import { colors, spacing, typography, layout } from "@/constants/theme";

// S5 · Groups for you
export default function GroupsForYouScreen() {
  const {
    caseInfo,
    setCaseInfo,
    joinedGroupIds,
    ledGroupIds,
    joinGroup,
    leaveGroup,
    rememberGroups,
  } = useUser();

  // Before sign-up there's no place yet, so show the prototype's county.
  const state = caseInfo?.state ?? "California";
  const county = caseInfo?.county ?? "Santa Clara County";
  const place = `${county}, ${state}`;
  // The groups loaded so far, and which place they're for.
  const [loaded, setLoaded] = useState<{ place: string; groups: Group[] }>({
    place: "",
    groups: [],
  });
  const loadingGroups = loaded.place !== place;
  const groups = loadingGroups ? [] : loaded.groups;

  // Load the groups in your county from Supabase, again whenever you change place.
  useEffect(() => {
    let active = true; // ignore the answer if the place changed again
    fetchGroupsNear(state, county).then((found) => {
      if (!active) return;
      rememberGroups(found); // so Group details and Home can find them
      setLoaded({ place: `${county}, ${state}`, groups: found });
    });
    return () => {
      active = false;
    };
    // rememberGroups is a new function each render; the place is what matters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, county]);

  // Plus joins, minus leaves. Joined groups are saved in Supabase, so the
  // button shows the right sign next time the app opens.
  const toggleJoin = (groupId: string) => {
    if (!joinedGroupIds.includes(groupId)) {
      joinGroup(groupId);
    } else if (ledGroupIds.includes(groupId)) {
      // Leaving would leave the group without its leader.
      Alert.alert(
        "You lead this group",
        "Group leaders can't leave their own group.",
      );
    } else {
      leaveGroup(groupId);
    }
  };
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");

  const [locationOpen, setLocationOpen] = useState(false);

  // Keeps the case type, swaps in the new place. setCaseInfo also saves it
  // to the profiles table in Supabase, so it sticks next time.
  const handleSaveLocation = (state: string, county: string) => {
    setCaseInfo({
      state,
      county,
      caseType: caseInfo?.caseType ?? "Not sure yet",
    });
  };

  // e.g. "Family law groups near Santa Clara County"
  let subtitle = "Groups near you";
  if (caseInfo && caseInfo.caseType === "Not sure yet") {
    subtitle = `Groups near ${caseInfo.county}`;
  } else if (caseInfo) {
    const caseType =
      caseInfo.caseType.charAt(0) + caseInfo.caseType.slice(1).toLowerCase();
    subtitle = `${caseType} groups near ${caseInfo.county}`;
  }

  // Groups for your case type first, then the rest of the county.
  const myCaseType = caseInfo?.caseType;
  const visibleGroups = groups
    .filter((group) => {
      const search = query.trim().toLowerCase();
      const matchesQuery =
        group.name.toLowerCase().includes(search) ||
        group.city.toLowerCase().includes(search);
      const matchesFilter = filter === "All" || group.tags.includes(filter);
      return matchesQuery && matchesFilter;
    })
    .sort(
      (a, b) =>
        Number(b.caseType === myCaseType) - Number(a.caseType === myCaseType),
    );

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar />
      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled">
        <View style={styles.intro}>
          <Text style={styles.title}>Groups for you</Text>
          <View style={styles.subtitleRow}>
            <Text style={styles.subtitle}>{subtitle}</Text>
            <Pressable
              onPress={() => setLocationOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Change your location"
              hitSlop={8}
              style={styles.changeLink}>
              <Icon name="pin" size={16} color={colors.amicusBlue} />
              <Text style={styles.changeText}>Change</Text>
            </Pressable>
          </View>
        </View>

        <SearchBar value={query} onChangeText={setQuery} />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}>
          {GROUP_FILTERS.map((label) => (
            <FilterChip
              key={label}
              label={label}
              selected={filter === label}
              onPress={() => setFilter(label)}
            />
          ))}
        </ScrollView>

        <View style={styles.list}>
          {visibleGroups.map((group) => (
            <GroupPreviewCard
              key={group.id}
              group={group}
              onPress={() =>
                router.push({
                  pathname: "/search/group/[id]",
                  params: { id: group.id },
                })
              }
              joined={joinedGroupIds.includes(group.id)}
              onToggleJoin={() => toggleJoin(group.id)}
            />
          ))}
          {loadingGroups ? (
            <Text style={styles.empty}>Finding groups near you…</Text>
          ) : visibleGroups.length === 0 ? (
            <Text style={styles.empty}>No groups match your search yet.</Text>
          ) : null}
        </View>
      </ScrollView>
      <ChangeLocationSheet
        visible={locationOpen}
        currentState={caseInfo?.state ?? null}
        currentCounty={caseInfo?.county ?? null}
        onClose={() => setLocationOpen(false)}
        onSave={handleSaveLocation}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  body: {
    gap: spacing.lg,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  intro: {
    gap: spacing.xs,
  },
  title: {
    ...typography.h2,
    color: colors.ink,
  },
  subtitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    columnGap: spacing.sm,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.slate,
    flexShrink: 1,
  },
  changeLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  changeText: {
    ...typography.button,
    color: colors.amicusBlue,
  },
  chips: {
    gap: spacing.sm,
  },
  list: {
    gap: spacing.md,
  },
  empty: {
    ...typography.bodySmall,
    color: colors.slate,
    textAlign: "center",
    paddingVertical: spacing.sm,
  },
});
