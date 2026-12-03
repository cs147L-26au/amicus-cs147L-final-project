import { FlatList, Pressable, StyleSheet, Text, View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { colors, layout, radius, shadows, spacing, typography } from "@/constants/theme";
import TopAppBar from "@/components/TopAppBar";
import Icon, { IconName } from "@/components/Icon";
import { getCommunitiesForCaseType } from "@/data/communities";
import { useUser } from "@/context/UserContext";

type Community = {
  id: string;
  name: string;
  icon: IconName;
  color: string;
  memberCount: number;
  description: string;
};

// The card data for one of the communities in src/data/communities.ts
const toCard = (community: ReturnType<typeof getCommunitiesForCaseType>[number]): Community => ({
  id: community.id,
  name: community.name,
  icon: community.icon,
  color: "#F4EDB6", // Warm/Butter
  memberCount: community.memberCount,
  description: community.description,
});

export default function AskTheCommunityScreen() {
  const router = useRouter();
  const { caseInfo, joinedGroupIds, findGroup } = useUser();
  // Names of the local groups you've joined (same list as Home)
  const myGroups = joinedGroupIds
    .map((groupId) => findGroup(groupId)?.name)
    .filter((name): name is string => Boolean(name));
  let myGroupsText = "You haven't joined a local group yet";
  if (myGroups.length === 1) myGroupsText = `Includes your group: ${myGroups[0]}`;
  else if (myGroups.length > 1) myGroupsText = `Includes your groups: ${myGroups.join(" · ")}`;
  // Only the community for the case type picked at sign-up (or California General).
  const communities = getCommunitiesForCaseType(caseInfo?.caseType).map(toCard);

  const handleCommunityPress = (communityId: string) => {
    router.push({
      pathname: "/community/[id]",
      params: { id: communityId },
    });
  };

  const renderCommunity = ({ item }: { item: Community }) => (
    <Pressable
      onPress={() => handleCommunityPress(item.id)}
      style={({ pressed }) => [
        styles.communityRow,
        pressed && styles.communityRowPressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`View ${item.name} community, ${item.memberCount.toLocaleString()} members statewide`}
    >
      <View style={styles.cardTop}>
        <View style={[styles.iconTile, { backgroundColor: item.color }]}>
          <Icon name={item.icon} size={28} color={colors.amicusBlue} />
        </View>
        <View style={styles.cardTitles}>
          <Text style={styles.communityName}>{item.name}</Text>
          <Text style={styles.memberCount}>
            {item.memberCount.toLocaleString()} members statewide
          </Text>
        </View>
        <Icon name="chevron-right" size={20} color={colors.slate} />
      </View>

      <Text style={styles.description}>{item.description}</Text>

      {/* The in-person groups you've joined */}
      <View style={styles.localGroups}>
        <Icon name="pin" size={16} color={colors.slate} />
        <Text style={styles.localGroupsText}>{myGroupsText}</Text>
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.body}>
          {/* Intro section */}
          <View style={styles.intro}>
            <Text style={styles.introTitle}>Ask the Community</Text>
            <Text style={styles.introDescription}>
              You are added to larger communities based on the case type you choose. Post questions and get
              advice from other members.
            </Text>
          </View>

          {/* Communities list */}
          <View style={styles.communitiesSection}>
            <Text style={styles.sectionTitle}>Communities</Text>
            <FlatList
              data={communities}
              renderItem={renderCommunity}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
              contentContainerStyle={styles.communitiesContent}
            />
          </View>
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
  intro: {
    gap: spacing.xs,
  },
  introTitle: {
    ...typography.h2,
    color: colors.ink,
  },
  introDescription: {
    ...typography.bodySmall,
    color: colors.slate,
  },
  communitiesSection: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.tag,
    color: colors.slate,
  },
  communitiesContent: {
    paddingBottom: spacing.lg,
  },
  // Same card look as the group cards on Search
  communityRow: {
    gap: spacing.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    boxShadow: shadows.small,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  cardTitles: {
    flex: 1,
    gap: 2,
  },
  communityRowPressed: {
    opacity: 0.8,
  },
  iconTile: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  communityName: {
    ...typography.h4,
    color: colors.ink,
  },
  memberCount: {
    ...typography.caption,
    color: colors.slate,
  },
  description: {
    ...typography.bodySmall,
    color: colors.ink,
  },
  localGroups: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  localGroupsText: {
    ...typography.caption,
    flex: 1,
    color: colors.slate,
  },
});
