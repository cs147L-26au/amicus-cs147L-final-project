import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Button from "@/components/Button";
import GroupFeatureCard from "@/components/GroupFeatureCard";
import SessionRow from "@/components/SessionRow";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { getGroup, Group } from "@/data/groups";
import { colors, radius, spacing, typography, layout } from "@/constants/theme";

// Home. Shows the groups the person has joined and their upcoming sessions.
export default function HomeScreen() {
  const { joinedGroupIds } = useUser();

  const joinedGroups = joinedGroupIds
    .map((id) => getGroup(id))
    .filter((group): group is Group => group !== undefined);

  // Every upcoming session from every joined group
  const sessions = joinedGroups.flatMap((group) =>
    group.sessions.map((session) => ({ id: session.id, label: `${session.label}  ·  ${group.name}` }))
  );

  let groupsContent;
  if (joinedGroups.length > 0) {
    groupsContent = joinedGroups.map((group) => (
      <GroupFeatureCard
        key={group.id}
        group={group}
        // Tapping a joined group opens its chat (G2)
        onPress={() => router.push({ pathname: "/home/chat/[id]", params: { id: group.id } })}
      />
    ));
  } else {
    groupsContent = (
      <View style={styles.emptyCard}>
        <Text style={styles.emptyText}>You haven't joined a group yet.</Text>
        <Button label="Find a group" onPress={() => router.navigate("/search")} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.body}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Groups Joined</Text>
            {groupsContent}
          </View>

          {sessions.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Upcoming</Text>
              {sessions.map((session) => (
                <SessionRow key={session.id} label={session.label} />
              ))}
            </View>
          ) : null}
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
  scroll: {
    flexGrow: 1,
  },
  body: {
    gap: spacing.lg,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.ink,
  },
  emptyCard: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.cloud,
  },
  emptyText: {
    ...typography.bodySmall,
    color: colors.slate,
  },
});
