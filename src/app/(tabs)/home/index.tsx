import { useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Button from "@/components/Button";
import GroupFeatureCard from "@/components/GroupFeatureCard";
import SessionRow from "@/components/SessionRow";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { Group } from "@/data/groups";
import {
  colors,
  radius,
  shadows,
  spacing,
  typography,
  layout,
} from "@/constants/theme";

// Home. Shows the groups the person has joined and their upcoming sessions.
export default function HomeScreen() {
  const {
    joinedGroupIds,
    ledGroupIds,
    leaderApplication,
    findGroup,
    acceptLeaderStatus,
    rejectLeaderStatus,
  } = useUser();
  // Figma 9: the "Accept your group leader status?" pop-up
  const [confirmOpen, setConfirmOpen] = useState(false);

  const joinedGroups = joinedGroupIds
    .map((id) => findGroup(id))
    .filter((group): group is Group => group !== undefined);

  // Every upcoming session from every joined group
  const sessions = joinedGroups.flatMap((group) =>
    group.sessions.map((session) => ({
      id: session.id,
      label: `${session.label}  ·  ${group.name}`,
    })),
  );

  const renderGroupCard = (group: Group) => {
    const isLeader = ledGroupIds.includes(group.id);
    const isMyApplication = leaderApplication?.groupId === group.id;
    // Figma 5: a new group that still needs a time
    const needsSetup =
      isMyApplication && leaderApplication?.isNewGroup === true;
    // Figma 8: approved to lead an existing group, waiting for Accept / Reject
    const needsAnswer =
      isMyApplication && leaderApplication?.isNewGroup === false;

    return (
      <GroupFeatureCard
        key={group.id}
        group={group}
        role={isLeader ? "Leader" : "Member"}
        highlighted={needsSetup}
        onPress={
          () =>
            needsSetup
              ? router.push("/home/create-group") // Figma 6
              : router.push({
                  pathname: "/home/group/[id]",
                  params: { id: group.id },
                }) // G1a · Group page
        }>
        {needsAnswer ? (
          <View style={styles.reviewed}>
            <View style={styles.banner}>
              <Text style={styles.bannerText}>
                Your leader application has been reviewed
              </Text>
            </View>
            <Button
              label="Update status"
              onPress={() => setConfirmOpen(true)}
            />
          </View>
        ) : null}
      </GroupFeatureCard>
    );
  };

  let groupsContent;
  if (joinedGroups.length > 0) {
    groupsContent = joinedGroups.map(renderGroupCard);
  } else {
    groupsContent = (
      <View style={styles.emptyCard}>
        <Text style={styles.emptyText}>You haven't joined a group yet.</Text>
        <Button
          label="Find a group"
          onPress={() => router.navigate("/search")}
        />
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

      {/* Figma 9 · Accept leader status */}
      <Modal
        visible={confirmOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>
              Accept your group leader status?
            </Text>
            <Text style={styles.dialogText}>
              You will be able to edit the group name, time, and location.
            </Text>
            <View style={styles.dialogButtons}>
              <View style={styles.dialogButton}>
                <Button
                  label="Reject"
                  variant="secondary"
                  onPress={() => {
                    rejectLeaderStatus();
                    setConfirmOpen(false);
                  }}
                />
              </View>
              <View style={styles.dialogButton}>
                <Button
                  label="Accept"
                  onPress={() => {
                    acceptLeaderStatus(); // Figma 10: badge becomes LEADER
                    setConfirmOpen(false);
                  }}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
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
  // Figma 8 banner + Update status
  reviewed: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
  banner: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.butter,
  },
  bannerText: {
    ...typography.caption,
    fontSize: 12,
    color: colors.ink,
  },
  // Figma 9 pop-up
  backdrop: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: layout.screenPadding,
    backgroundColor: "rgba(31, 36, 51, 0.4)", // Ink at 40%
  },
  dialog: {
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    boxShadow: shadows.raised,
  },
  dialogTitle: {
    ...typography.h3,
    color: colors.ink,
  },
  dialogText: {
    ...typography.bodySmall,
    color: colors.slate,
  },
  dialogButtons: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  dialogButton: {
    flex: 1, // two equal buttons side by side
  },
});
