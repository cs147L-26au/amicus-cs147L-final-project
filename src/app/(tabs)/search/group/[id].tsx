import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import Button from "@/components/Button";
import GroupAbout from "@/components/GroupAbout";
import GroupCover from "@/components/GroupCover";
import GroupHomeTab from "@/components/GroupHomeTab";
import GroupTabs, { GroupTab } from "@/components/GroupTabs";
import JoinedNotification from "@/components/JoinedNotification";
import MemberList from "@/components/MemberList";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { ledByText } from "@/data/groups";
import { colors, spacing, typography, layout } from "@/constants/theme";

// S6 · Group details. Opened from "Groups for you" with the group's id as a param.
// It opens on the About tab. Home and Members stay locked until you join.
// Tapping "Join group" keeps the person here (S7 · Joined Group): the button
// turns into "Joined", the tabs unlock, and a notification slides in at the top.
export default function GroupDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { joinedGroupIds, joinGroup, leaveGroup, ledGroupIds, findGroup, username } =
    useUser();
  const [showNotification, setShowNotification] = useState(false);
  const [mapDragging, setMapDragging] = useState(false);
  const [activeTab, setActiveTab] = useState<GroupTab>("about");
  const group = findGroup(id);

  if (!group) {
    return (
      <SafeAreaView style={styles.screen}>
        <TopAppBar title="Group details" />
        <Text style={styles.missing}>We couldn't find that group.</Text>
      </SafeAreaView>
    );
  }

  const alreadyJoined = joinedGroupIds.includes(group.id);

  const handleJoin = () => {
    joinGroup(group.id);
    setShowNotification(true);
  };

  const handleJoinedPress = () => {
    if (ledGroupIds.includes(group.id)) {
      Alert.alert("You lead this group", "Group leaders can't leave their own group.");
      return;
    }

    Alert.alert(`Leave ${group.name}?`, "You can join again anytime.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Leave",
        style: "destructive",
        onPress: () => {
          leaveGroup(group.id);
          setActiveTab("about");
        },
      },
    ]);
  };

  let content;
  if (activeTab === "home") {
    content = <GroupHomeTab group={group} routeBase="/search" />;
  } else if (activeTab === "members") {
    content = <MemberList group={group} />;
  } else {
    content = (
      <GroupAbout
        group={group}
        membersText={`${group.memberCount} members · ${ledByText(
          group,
          username || "flower64", // same fallback as the chat and Profile
          ledGroupIds.includes(group.id),
        )}`}
        onMapDragChange={setMapDragging}
      />
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        scrollEnabled={!mapDragging}>
        <GroupCover photo={group.photo} />

        <View style={styles.body}>
          <Text style={styles.name}>{group.name}</Text>

          <GroupTabs active={activeTab} locked={!alreadyJoined} onChange={setActiveTab} />

          {content}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {alreadyJoined ? (
          <Button
            label="Joined"
            variant="secondary"
            icon="check"
            onPress={handleJoinedPress}
          />
        ) : (
          <Button label="Join group" onPress={handleJoin} />
        )}
      </View>

      {showNotification ? (
        <JoinedNotification
          groupName={group.name}
          firstSession={group.firstSession}
          onHide={() => setShowNotification(false)}
        />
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
    paddingBottom: spacing.xl * 3 + spacing.sm,
  },
  body: {
    flexGrow: 1,
    gap: spacing.lg,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  name: {
    ...typography.h2,
    color: colors.ink,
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
