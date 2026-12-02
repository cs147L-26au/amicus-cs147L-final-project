import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import Icon from "@/components/Icon";
import SavedPostCard from "@/components/SavedPostCard";
import TopAppBar from "@/components/TopAppBar";
import { fetchSavedPosts, type SavedPost } from "@/lib/savedPosts";
import { colors, spacing, typography, layout } from "@/constants/theme";

// Task 3 · D2 Saved Posts
export default function SavedPostsScreen() {
  const { width } = useWindowDimensions();
  // Two cards per row, with the screen padding on the sides and a gap between.
  const cardWidth = (width - layout.screenPadding * 2 - spacing.md) / 2;

  const [savedPosts, setSavedPosts] = useState<SavedPost[]>([]);
  const [loading, setLoading] = useState(true);

  // Reload every time this screen shows (e.g. after unsaving on the post screen).
  useFocusEffect(
    useCallback(() => {
      let active = true;
      fetchSavedPosts().then((list) => {
        if (!active) return;
        setSavedPosts(list);
        setLoading(false);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const showInfo = () => {
    Alert.alert(
      "Saved Posts",
      "Tap the bookmark on any post in Ask the Community to save it here. Open a saved post to add a note to self, so you remember why you saved it.",
    );
  };

  const openPost = (postId: string) =>
    router.push({ pathname: "/profile/post/[id]", params: { id: postId } });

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

        {loading ? (
          <ActivityIndicator color={colors.amicusBlue} />
        ) : savedPosts.length === 0 ? (
          <>
            <View style={styles.grid}>
              <SavedPostCard width={cardWidth} />
            </View>
            <Text style={styles.description}>
              Nothing saved yet. Tap the bookmark on a post in Ask the Community
              and it will show up here.
            </Text>
          </>
        ) : (
          <View style={styles.grid}>
            {savedPosts.map((saved) => (
              <SavedPostCard
                key={saved.post.id}
                width={cardWidth}
                saved={saved}
                onPress={() => openPost(saved.post.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  body: {
    gap: spacing.lg,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  description: { ...typography.bodySmall, color: colors.slate },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start", // each card is only as tall as its text
    gap: spacing.md,
  },
});
