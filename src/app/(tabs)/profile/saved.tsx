import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "@/components/Icon";
import SavedPostCard from "@/components/SavedPostCard";
import TopAppBar from "@/components/TopAppBar";
import { SAVED_POSTS } from "@/data/savedPosts";
import { colors, spacing, typography, layout } from "@/constants/theme";

// Gray placeholder cards stand in for posts that aren't built yet.
const PLACEHOLDER_COUNT = 1;

// D2 · Saved Posts
export default function SavedPostsScreen() {
  const savedPosts = SAVED_POSTS;

  const showInfo = () => {
    Alert.alert(
      "Saved Posts",
      "Tap the bookmark on any post in Community or your groups to save it here. You can add a note to self to remember why.",
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar
        title="Saved Posts"
        right={
          <Pressable
            onPress={showInfo}
            accessibilityRole="button"
            accessibilityLabel="About saved posts"
            hitSlop={12}>
            <Icon name="info" />
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.description}>
          Advice you saved from the community and your groups. Tap a post to
          read it again.
        </Text>

        {/* Cards scroll sideways, like the Figma frame */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.cards}>
          {savedPosts.map((post) => (
            <SavedPostCard
              key={post.id}
              post={post}
              // Later: open the post page, e.g.
              // router.push({ pathname: "/post/[id]", params: { id: post.id } })
              onPress={() => {}}
            />
          ))}
          {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => (
            <SavedPostCard key={`placeholder-${index}`} />
          ))}
        </ScrollView>

        {savedPosts.length === 0 ? (
          <Text style={styles.empty}>
            Nothing saved yet. Posts you save will show up here.
          </Text>
        ) : null}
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
    paddingVertical: spacing.lg,
  },
  description: {
    ...typography.bodySmall,
    color: colors.slate,
    paddingHorizontal: layout.screenPadding,
  },
  cards: {
    gap: spacing.md,
    paddingHorizontal: layout.screenPadding,
    // Room for the card shadow so it isn't clipped
    paddingBottom: spacing.sm,
    alignItems: "flex-start",
  },
  empty: {
    ...typography.bodySmall,
    color: colors.slate,
    paddingHorizontal: layout.screenPadding,
  },
});
