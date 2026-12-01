import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import FilterChip from "@/components/FilterChip";
import GroupPreviewCard from "@/components/GroupPreviewCard";
import SearchBar from "@/components/SearchBar";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { GROUP_FILTERS } from "@/data/caseOptions";
import { GROUPS } from "@/data/groups";
import { colors, spacing, typography, layout } from "@/constants/theme";

// Gray placeholder cards stand in for groups that aren't in the prototype yet.
const PLACEHOLDER_COUNT = 2;

// S5 · Groups for you
export default function GroupsForYouScreen() {
  const { caseInfo, joinedGroupIds, ledGroupIds, joinGroup, leaveGroup } = useUser();

  // Plus joins, minus leaves. Joined groups are saved in Supabase, so the
  // button shows the right sign next time the app opens.
  const toggleJoin = (groupId: string) => {
    if (!joinedGroupIds.includes(groupId)) {
      joinGroup(groupId);
    } else if (ledGroupIds.includes(groupId)) {
      // Leaving would leave the group without its leader.
      Alert.alert("You lead this group", "Group leaders can't leave their own group.");
    } else {
      leaveGroup(groupId);
    }
  };
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");

  // e.g. "Family law groups near Santa Clara County"
  let subtitle = "Groups near you";
  if (caseInfo && caseInfo.caseType === "Not sure yet") {
    subtitle = `Groups near ${caseInfo.county}`;
  } else if (caseInfo) {
    const caseType = caseInfo.caseType.charAt(0) + caseInfo.caseType.slice(1).toLowerCase();
    subtitle = `${caseType} groups near ${caseInfo.county}`;
  }

  const visibleGroups = GROUPS.filter((group) => {
    const matchesQuery = group.name.toLowerCase().includes(query.trim().toLowerCase());
    const matchesFilter = filter === "All" || group.tags.includes(filter);
    return matchesQuery && matchesFilter;
  });

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <View style={styles.intro}>
          <Text style={styles.title}>Groups for you</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>

        <SearchBar value={query} onChangeText={setQuery} />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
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
              onPress={() => router.push({ pathname: "/group/[id]", params: { id: group.id } })}
              joined={joinedGroupIds.includes(group.id)}
              onToggleJoin={() => toggleJoin(group.id)}
            />
          ))}
          {visibleGroups.length === 0 ? (
            <Text style={styles.empty}>No groups match your search yet.</Text>
          ) : null}
          {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => (
            <GroupPreviewCard key={`placeholder-${index}`} />
          ))}
        </View>
      </ScrollView>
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
  subtitle: {
    ...typography.bodySmall,
    color: colors.slate,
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
