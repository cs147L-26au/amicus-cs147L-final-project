import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter, useFocusEffect } from "expo-router";
import { useState, useCallback } from "react";
import { colors, layout, spacing, typography } from "@/constants/theme";
import TopAppBar from "@/components/TopAppBar";
import CommunityHeader from "@/components/CommunityHeader";
import PostCard from "@/components/PostCard";
import FilterChip from "@/components/FilterChip";
import { getCommunity } from "@/data/communities";
import { getPostsByGroup, POST_TOPICS, type Post } from "@/data/posts";
import { fetchPosts, takeJustPostedId } from "@/lib/communityPosts";

const TOPIC_FILTERS = POST_TOPICS;

export default function CommunityDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const communityId = Array.isArray(id) ? id[0] : id;
  const group = getCommunity(communityId);

  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  // The post you just shared, shown highlighted at the top
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [posts, setPosts] = useState<Post[]>(() =>
    getPostsByGroup(group?.id || ""),
  );

  // Every time this screen shows (including coming back from New Post),
  // load the saved posts from Supabase. Sample posts, if any, go after them.
  useFocusEffect(
    useCallback(() => {
      if (!group) return;
      let active = true; // ignore the answer if you already left the screen
      // Coming back from New Post: highlight the new post. Otherwise clear it.
      const newPostId = takeJustPostedId();
      setHighlightedId(newPostId);
      // Show every topic so the new post isn't hidden by a filter.
      if (newPostId) setSelectedTopics([]);
      fetchPosts(group.id).then((saved) => {
        if (active) setPosts([...saved, ...getPostsByGroup(group.id)]);
      });
      return () => {
        active = false;
      };
    }, [group]),
  );

  if (!group) {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <TopAppBar
          title={typeof communityId === "string" ? communityId : "Community"}
          onBack={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <Text>Community not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const filteredPosts =
    selectedTopics.length === 0
      ? posts
      : posts.filter((post) => selectedTopics.includes(post.topic));

  const handleTopicToggle = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic],
    );
  };

  const handleNewPost = () => {
    router.push({
      pathname: "/community/new-post",
      params: { id: group.id },
    });
  };

  const handlePostPress = (postId: string) => {
    router.push({
      pathname: "/community/post/[id]",
      params: { id: postId },
    });
  };

  const renderPost = ({ item }: { item: (typeof posts)[0] }) => (
    <PostCard
      post={item}
      onPress={() => handlePostPress(item.id)}
      isHighlighted={item.id === highlightedId}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <Text style={styles.emptyStateText}>
        Be the first to ask the community!
      </Text>
      <Text style={styles.emptyStateSubtext}>
        Start a discussion and get help from others
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar title={group.name} onBack={() => router.back()} />

      <FlatList
        data={filteredPosts}
        renderItem={renderPost}
        extraData={highlightedId} // re-draw the cards when the highlight changes
        keyboardShouldPersistTaps="handled"
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.header}>
            <CommunityHeader group={group} onNewPost={handleNewPost} />

            {/* Topic filter chips */}
            <View style={styles.filterSection}>
              <FlatList
                data={TOPIC_FILTERS}
                renderItem={({ item }) => (
                  <FilterChip
                    label={item}
                    selected={selectedTopics.includes(item)}
                    onPress={() => handleTopicToggle(item)}
                    size="small"
                  />
                )}
                keyExtractor={(item) => item}
                horizontal
                scrollEnabled={true}
                showsHorizontalScrollIndicator={false}
                ItemSeparatorComponent={() => (
                  <View style={{ width: spacing.xs }} />
                )}
                contentContainerStyle={styles.filterChipsContent}
              />
            </View>
          </View>
        }
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        scrollIndicatorInsets={{ right: 1 }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  filterSection: {
    height: 26,
  },
  filterChipsContent: {
    gap: spacing.xs,
  },
  listContent: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.md,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyStateContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  emptyStateText: {
    ...typography.h3,
    color: colors.ink,
    textAlign: "center",
  },
  emptyStateSubtext: {
    ...typography.bodySmall,
    color: colors.slate,
    textAlign: "center",
  },
});
