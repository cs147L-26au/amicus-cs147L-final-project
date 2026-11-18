import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import Button from "@/components/Button";
import GroupFeatureCard from "@/components/GroupFeatureCard";
import SessionRow from "@/components/SessionRow";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { getGroup, Group } from "@/data/groups";
import { colors, radius, spacing, typography, layout } from "@/constants/theme";

// S7 · Home. After joining, Group details passes the new group's id as the
// "joined" param so this screen can show the welcome banner.
export default function HomeScreen() {
  const { joined } = useLocalSearchParams<{ joined?: string }>();
  const { joinedGroupIds } = useUser();

  const joinedGroups = joinedGroupIds
    .map((id) => getGroup(id))
    .filter((group): group is Group => group !== undefined);
  const justJoined = getGroup(joined);

  // Every upcoming session from every joined group
  const sessions = joinedGroups.flatMap((group) =>
    group.sessions.map((session) => ({ id: session.id, label: `${session.label}  ·  ${group.name}` }))
  );

  let groupsContent;
  if (joinedGroups.length > 0) {
    groupsContent = joinedGroups.map((group) => <GroupFeatureCard key={group.id} group={group} />);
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
        {justJoined ? (
          <View style={styles.bannerWrap}>
            <View style={styles.banner} accessibilityRole="alert">
              <Text style={styles.bannerText}>
                You joined! Your first session is {justJoined.firstSession}.
              </Text>
            </View>
          </View>
        ) : null}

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
  bannerWrap: {
    paddingTop: spacing.md,
    paddingHorizontal: layout.screenPadding,
  },
  banner: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.butter,
  },
  bannerText: {
    ...typography.bodySmall,
    color: colors.ink,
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
