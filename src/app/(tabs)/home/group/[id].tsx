import { useEffect, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import Button from "@/components/Button";
import GroupAbout from "@/components/GroupAbout";
import GroupCover from "@/components/GroupCover";
import GroupHomeTab from "@/components/GroupHomeTab";
import GroupTabs, { GroupTab } from "@/components/GroupTabs";
import MemberList from "@/components/MemberList";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { isBuiltInGroup } from "@/data/groups";
import { colors, radius, spacing, typography, layout } from "@/constants/theme";

const isGroupTab = (value: unknown): value is GroupTab =>
  value === "home" || value === "about" || value === "members";

// Group page for a group you're in, opened from a card on Home.
//   Home tab:    G1a (member) / B4 (leader), next meetup and channels
//   About tab:   G3, details, map, and Leave group (or Edit group for leaders)
//   Members tab: G1b
export default function GroupPageScreen() {
  const { id, tab } = useLocalSearchParams<{ id: string; tab?: string }>();
  const { username, ledGroupIds, findGroup, leaveGroup } = useUser();
  const [activeTab, setActiveTab] = useState<GroupTab>(isGroupTab(tab) ? tab : "home");
  const [mapDragging, setMapDragging] = useState(false);
  const group = findGroup(id);

  // Support opening this route on a requested tab.
  useEffect(() => {
    if (isGroupTab(tab)) setActiveTab(tab);
  }, [tab]);

  if (!group) {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <TopAppBar title="Group" />
        <Text style={styles.missing}>We couldn't find that group.</Text>
      </SafeAreaView>
    );
  }

  const myName = username || "flower64"; // same fallback as the chat and Profile
  const isLeader = ledGroupIds.includes(group.id);
  const startedByMe = !isBuiltInGroup(group.id);
  const leaderName = group.leader === myName ? "you" : group.leader;
  const membersText = startedByMe
    ? `New group  ·  Led by ${leaderName}`
    : `${group.memberCount} members  ·  Led by ${leaderName}`;

  // "Tuesdays · 7:00 pm" -> "7:00 pm". New groups only have "7pm Wednesdays".
  const handleLeave = () => {
    Alert.alert(`Leave ${group.name}?`, "You can join again from Find groups.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Leave",
        style: "destructive",
        onPress: () => {
          leaveGroup(group.id);
          router.back();
        },
      },
    ]);
  };

  let content;
  if (activeTab === "home") {
    content = <GroupHomeTab group={group} routeBase="/home" />;
  } else if (activeTab === "about") {
    content = (
      <GroupAbout
        group={group}
        membersText={membersText}
        onMapDragChange={setMapDragging}
      />
    );
  } else {
    content = <MemberList group={group} />;
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          activeTab === "about" && styles.scrollWithFooter,
        ]}
        scrollEnabled={!mapDragging}>
        <GroupCover photo={group.photo} />

        <View style={styles.body}>
          <View style={styles.header}>
            <Text style={styles.name}>{group.name}</Text>
            <Text style={styles.meta}>{membersText}</Text>
          </View>

          <GroupTabs active={activeTab} onChange={setActiveTab} />

          {content}
        </View>
      </ScrollView>

      {activeTab === "about" ? (
        <View style={styles.footer}>
          {/* Leaders can't leave their own group (same rule as Find groups) */}
          {isLeader ? (
            <Button
              label="Edit group"
              variant="secondary"
              onPress={() =>
                Alert.alert("Edit group", "Editing your group isn't part of this prototype yet.")
              }
            />
          ) : (
            <Button label="Leave group" variant="destructive" onPress={handleLeave} />
          )}
        </View>
      ) : null}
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
  scrollWithFooter: {
    paddingBottom: spacing.xl * 3 + spacing.sm,
  },
  body: {
    flexGrow: 1,
    gap: spacing.lg,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  name: {
    ...typography.h2,
    color: colors.ink,
  },
  meta: {
    ...typography.bodySmall,
    color: colors.slate,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  missing: {
    ...typography.bodySmall,
    color: colors.slate,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
});
