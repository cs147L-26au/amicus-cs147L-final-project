import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import Button from "@/components/Button";
import Icon from "@/components/Icon";
import InfoRow from "@/components/InfoRow";
import TopAppBar from "@/components/TopAppBar";
import TreeIllustration from "@/components/TreeIllustration";
import { useUser } from "@/context/UserContext";
import { getGroup } from "@/data/groups";
import { colors, radius, spacing, typography, layout } from "@/constants/theme";

// S6 · Group details. Opened from "Groups for you" with the group's id as a param.
export default function GroupDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { joinedGroupIds, joinGroup } = useUser();
  const group = getGroup(id);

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
    // Go to Home and show the "You joined!" banner for this group.
    router.dismissTo({ pathname: "/home", params: { joined: group.id } });
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <TopAppBar title="Group details" />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.photo}>
          <TreeIllustration />
        </View>

        <View style={styles.header}>
          <Text style={styles.name}>{group.name}</Text>
          <View style={styles.details}>
            <InfoRow icon="calendar" text={group.scheduleLong} iconColor={colors.ink} />
            <InfoRow icon="pin" text={group.location} />
            <InfoRow
              icon="community"
              text={`${group.memberCount} members · Led by ${group.leader}`}
            />
          </View>
        </View>

        <View style={styles.about}>
          <Text style={styles.aboutTitle}>About this group</Text>
          <Text style={styles.aboutText}>{group.about}</Text>
        </View>

        {/* Map placeholder, as in the Figma prototype */}
        <View style={styles.map} accessibilityLabel={`Map of ${group.location}`}>
          <Icon name="pin" size={32} color={colors.amicusBlue} />
        </View>

        <View style={styles.spacer} />

        <Button
          label={alreadyJoined ? "Joined" : "Join group"}
          onPress={handleJoin}
          disabled={alreadyJoined}
        />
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
    flexGrow: 1,
    gap: spacing.lg,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  photo: {
    height: 112,
    overflow: "hidden",
    borderRadius: radius.lg,
  },
  header: {
    gap: spacing.sm,
  },
  name: {
    ...typography.h2,
    color: colors.ink,
  },
  details: {
    gap: spacing.sm,
  },
  about: {
    gap: spacing.xs,
  },
  aboutTitle: {
    ...typography.h4,
    color: colors.ink,
  },
  aboutText: {
    ...typography.bodySmall,
    color: colors.slate,
  },
  map: {
    height: 88,
    borderRadius: radius.md,
    backgroundColor: colors.cloud,
    alignItems: "center",
    justifyContent: "center",
  },
  spacer: {
    flex: 1,
  },
  missing: {
    ...typography.bodySmall,
    color: colors.slate,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
});
