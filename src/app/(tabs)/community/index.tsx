import { FlatList, Pressable, StyleSheet, Text, View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { colors, layout, radius, spacing, typography } from "@/constants/theme";
import TopAppBar from "@/components/TopAppBar";
import Icon from "@/components/Icon";
import { GROUPS } from "@/data/groups";

type Community = {
  id: string;
  name: string;
  icon?: string;
  color: string;
};

const COMMUNITIES: Community[] = GROUPS.map((group) => ({
  id: group.id,
  name: group.name,
  color: "#F4EDB6", // Warm/Butter
}));

export default function AskTheCommunityScreen() {
  const router = useRouter();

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
      accessibilityLabel={`View ${item.name} community`}
    >
      <View style={[styles.iconTile, { backgroundColor: item.color }]}>
        <Icon name="community" size={22} color={colors.amicusBlue} />
      </View>
      <Text style={styles.communityName}>{item.name}</Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar title="amicus" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.body}>
          {/* Intro section */}
          <View style={styles.intro}>
            <Text style={styles.introTitle}>Ask the Community</Text>
            <Text style={styles.introDescription}>
              You are added to communities based on the case type you choose. Post questions and get
              advice from other members.
            </Text>
          </View>

          {/* Communities list */}
          <View style={styles.communitiesSection}>
            <Text style={styles.sectionTitle}>Communities</Text>
            <FlatList
              data={COMMUNITIES}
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
  communityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.white,
  },
  communityRowPressed: {
    opacity: 0.8,
  },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  communityName: {
    ...typography.h4,
    color: colors.ink,
    flex: 1,
  },
});
