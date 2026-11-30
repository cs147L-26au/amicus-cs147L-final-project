import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { colors, layout, radius, spacing, typography } from "@/constants/theme";
import TopAppBar from "@/components/TopAppBar";
import Button from "@/components/Button";
import FilterChip from "@/components/FilterChip";
import { getGroup } from "@/data/groups";
import { addPost, type Post } from "@/data/posts";
import { useUser } from "@/context/UserContext";

const TOPIC_OPTIONS = ["Paperwork", "Serving", "Fees", "Other"];

export default function NewPostScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { username } = useUser();
  const communityId = Array.isArray(id) ? id[0] : id;
  const group = getGroup(communityId);

  const [content, setContent] = useState("");
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!group) {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <TopAppBar
          title={typeof communityId === "string" ? communityId : "New Post"}
          onBack={() => router.back()}
        />
        <View style={styles.errorContainer}>
          <Text>Community not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handlePost = async () => {
    setError(null);

    if (!content.trim()) {
      setError("Please write something in your post");
      return;
    }

    if (!selectedTopic) {
      setError("Please select a topic for your post");
      return;
    }

    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Create new post
      const newPost: Post = {
        id: `post-${Date.now()}`,
        authorId: `user-${username}`,
        authorName: username || "flower64",
        groupId: group.id,
        groupName: group.name,
        content,
        topic: selectedTopic,
        timestamp: new Date(),
        likes: 0,
        comments: 0,
      };

      // Add post to data
      addPost(newPost);

      // Navigate back to community detail
      router.back();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar
        title={group.name}
        onBack={() => router.back()}
      />

      <FlatList
        data={[]}
        renderItem={() => null}
        ListHeaderComponent={
          <View style={styles.body}>
            {/* Intro */}
            <View style={styles.intro}>
              <Text style={styles.postingLabel}>Posting to {group.name}</Text>
              <Text style={styles.heading}>What do you need help with?</Text>
            </View>

            {/* Text area */}
            <TextInput
              style={styles.textArea}
              placeholder="Has anyone requested a fee waiver in San Francisco County? Looking for tips on the process and what documents to include."
              placeholderTextColor={colors.slate}
              multiline
              numberOfLines={6}
              value={content}
              onChangeText={setContent}
              editable={!isLoading}
            />

            {/* Topic section */}
            <View>
              <Text style={styles.topicLabel}>Add a topic</Text>
              <View style={styles.topicChipsContainer}>
                <FlatList
                  data={TOPIC_OPTIONS}
                  renderItem={({ item }) => (
                    <FilterChip
                      label={item}
                      selected={selectedTopic === item}
                      onPress={() => {
                        setSelectedTopic(item);
                        setError(null);
                      }}
                    />
                  )}
                  keyExtractor={(item) => item}
                  horizontal
                  scrollEnabled={true}
                  showsHorizontalScrollIndicator={false}
                  ItemSeparatorComponent={() => <View style={{ width: spacing.xs }} />}
                  contentContainerStyle={styles.topicChipsContent}
                />
              </View>
            </View>

            {/* Error message */}
            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Info text */}
            <Text style={styles.infoText}>
              Members will see your username, {username || "flower64"}
            </Text>

            {/* Spacer */}
            <View style={styles.spacer} />

            {/* Post button */}
            <Button
              label="Post"
              onPress={handlePost}
              disabled={isLoading}
            />
          </View>
        }
        scrollEnabled={false}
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
  body: {
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
    gap: spacing.lg,
  },
  intro: {
    gap: spacing.xs,
  },
  postingLabel: {
    ...typography.eyebrow,
    color: colors.amicusBlue,
  },
  heading: {
    ...typography.h2,
    color: colors.ink,
  },
  textArea: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderWidth: 2,
    borderColor: colors.amicusBlue,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    ...typography.bodySmall,
    color: colors.ink,
    minHeight: 150,
    textAlignVertical: "top",
  },
  topicSection: {
    gap: spacing.md,
  },
  topicLabel: {
    ...typography.tag,
    color: colors.ink,
  },
  topicChipsContainer: {
    height: 36,
  },
  topicChipsContent: {
    gap: spacing.xs,
  },
  infoText: {
    ...typography.caption,
    color: colors.slate,
  },
  spacer: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  errorBox: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: "#FFE8E8",
    borderRadius: radius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.deepRed,
  },
  errorText: {
    ...typography.bodySmall,
    color: colors.deepRed,
  },
});
