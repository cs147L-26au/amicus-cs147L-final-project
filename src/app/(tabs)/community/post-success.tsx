import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { colors, layout, radius, spacing, typography } from "@/constants/theme";
import TopAppBar from "@/components/TopAppBar";
import Button from "@/components/Button";
import Icon from "@/components/Icon";
import { getCommunity } from "@/data/communities";
import { getPostsByGroup } from "@/data/posts";

export default function PostSuccessScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const communityId = Array.isArray(id) ? id[0] : id;
  const group = getCommunity(communityId);

  if (!group) {
    return (
      <View style={styles.container}>
        <TopAppBar
          title={typeof communityId === "string" ? communityId : "Post"}
          onBack={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <Text>Community not found</Text>
        </View>
      </View>
    );
  }

  const posts = getPostsByGroup(group.id);

  const handleDone = () => {
    router.push({
      pathname: "/community/[id]",
      params: { id: group.id },
    });
  };

  const renderPost = ({ item, index }: { item: typeof posts[0]; index: number }) => (
    <PostCard post={item} isHighlighted={index === 0} />
  );

  return (
    <View style={styles.container}>
      <TopAppBar
        title={group.name}
        onBack={() => router.back()}
      />

      <FlatList
        data={posts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.header}>
            {/* Community Header */}
            <View style={styles.communityHeader}>
              <View style={styles.titles}>
                <Text style={styles.name}>{group.name}</Text>
                <Text style={styles.memberCount}>
                  {group.memberCount.toLocaleString()} members statewide
                </Text>
              </View>
              <Pressable style={styles.addButton}>
                <Icon name="plus" size={24} color={colors.ink} />
              </Pressable>
            </View>

            {/* Topic filter chips */}
            <View style={styles.filterChipsContent}>
              <FilterChip label="Logistics" selected onPress={() => {}} />
              <FilterChip label="Housing" selected={false} onPress={() => {}} />
              <FilterChip label="Finances" selected={false} onPress={() => {}} />
              <FilterChip label="Safety" selected={false} onPress={() => {}} />
            </View>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <Button label="Done" onPress={handleDone} />
          </View>
        }
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        scrollIndicatorInsets={{ right: 1 }}
      />
    </View>
  );
}

function PostCard({ post, isHighlighted }: { post: any; isHighlighted: boolean }) {
  const timeAgo = getTimeAgo(post.timestamp);

  return (
    <Pressable
      style={[
        styles.card,
        isHighlighted && styles.cardHighlighted,
      ]}
      disabled
    >
      {/* Header with author info */}
      <View style={styles.cardHeader}>
        <View style={styles.avatar}>
          <Icon name="profile" size={22} color={colors.slate} />
        </View>
        <View style={styles.authorInfo}>
          <Text style={styles.authorName}>{post.authorName}</Text>
          <Text style={styles.timestamp}>{timeAgo}</Text>
        </View>
        <Pressable style={styles.bookmarkButton}>
          <Icon name="bookmark" size={24} color={colors.slate} />
        </Pressable>
      </View>

      {/* Post content */}
      <Text style={styles.content} numberOfLines={3}>
        {post.content}
      </Text>

      {/* Footer with reactions */}
      <View style={styles.cardFooter}>
        <View style={styles.reactions}>
          <View style={styles.reaction}>
            <Icon name="like" size={18} color={colors.slate} />
            <Text style={styles.reactionCount}>{post.likes}</Text>
          </View>
          <View style={styles.reaction}>
            <Icon name="comment" size={18} color={colors.slate} />
            <Text style={styles.reactionCount}>{post.comments}</Text>
          </View>
        </View>
        <View style={styles.topicTag}>
          <Text style={styles.topicLabel}>{post.topic}</Text>
        </View>
      </View>
    </Pressable>
  );
}

function FilterChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        selected ? styles.chipSelected : styles.chipUnselected,
      ]}
    >
      <Text
        style={[
          styles.chipLabel,
          selected ? styles.chipLabelSelected : styles.chipLabelUnselected,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHours < 1) {
    return "just now";
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
  } else {
    return date.toLocaleDateString();
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  communityHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  titles: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    ...typography.h2,
    color: colors.ink,
  },
  memberCount: {
    ...typography.caption,
    color: colors.slate,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.duckYellow,
    alignItems: "center",
    justifyContent: "center",
  },
  filterChipsContent: {
    flexDirection: "row",
    gap: spacing.sm,
    flexWrap: "wrap",
  },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  chipSelected: {
    backgroundColor: colors.amicusBlue,
  },
  chipUnselected: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingVertical: spacing.sm - 1.5,
  },
  chipLabel: {
    ...typography.tag,
  },
  chipLabelSelected: {
    color: colors.white,
  },
  chipLabelUnselected: {
    color: colors.slate,
  },
  listContent: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.md,
  },
  card: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    shadowColor: colors.ink,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
  },
  cardHighlighted: {
    backgroundColor: colors.butter,
    borderColor: colors.duckYellow,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.cloud,
    alignItems: "center",
    justifyContent: "center",
  },
  authorInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  authorName: {
    ...typography.button,
    color: colors.ink,
  },
  timestamp: {
    ...typography.caption,
    color: colors.slate,
  },
  bookmarkButton: {
    padding: spacing.sm,
  },
  content: {
    ...typography.bodySmall,
    color: colors.ink,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reactions: {
    flexDirection: "row",
    gap: spacing.lg,
  },
  reaction: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  reactionCount: {
    ...typography.caption,
    color: colors.slate,
  },
  topicTag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.amicusBlue,
    borderRadius: radius.full,
  },
  topicLabel: {
    ...typography.tag,
    color: colors.amicusBlue,
  },
  footer: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
