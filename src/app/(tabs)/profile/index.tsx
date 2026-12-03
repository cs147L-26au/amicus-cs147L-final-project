import { useCallback, useState } from "react";
import {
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
import Avatar from "@/components/Avatar";
import Icon from "@/components/Icon";
import MyPostCard from "@/components/MyPostCard";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import type { Post } from "@/data/posts";
import { fetchMyPosts } from "@/lib/communityPosts";
import { fetchSavedPosts } from "@/lib/savedPosts";
import { colors, radius, spacing, typography, layout } from "@/constants/theme";

const countLabel = (count: number) =>
  `${count} ${count === 1 ? "post" : "posts"}`;

// Task 3 · D1 Profile
export default function ProfileScreen() {
  const { username, avatarId, signOut } = useUser();
  const { width } = useWindowDimensions();
  // Two cards per row, with the screen padding on the sides and a gap between.
  const cardWidth = (width - layout.screenPadding * 2 - spacing.md) / 2;
  const [savedCount, setSavedCount] = useState(0);
  const [myPosts, setMyPosts] = useState<Post[]>([]);

  // Reload every time Profile shows, so saving or unsaving elsewhere updates the count.
  useFocusEffect(
    useCallback(() => {
      let active = true; // ignore the answer if you already left the screen
      Promise.all([fetchSavedPosts(), fetchMyPosts()]).then(([saved, mine]) => {
        if (!active) return;
        setSavedCount(saved.length);
        setMyPosts(mine);
      });
      return () => {
        active = false;
      };
    }, []),
  );

  // Ask first, then log out and go back to the Welcome screen.
  const handleLogOut = () => {
    Alert.alert("Log out?", "You can log back in any time.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          // replace (not push) so the back gesture can't return to Profile
          router.replace("/");
        },
      },
    ]);
  };
  // If you open this tab without signing up first, show the Figma example name.
  const displayName = username || "flower64";

  const openPost = (postId: string) =>
    router.push({
      pathname: "/profile/post/[id]",
      params: { id: postId, from: "mine" },
    });

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar />
      <ScrollView contentContainerStyle={styles.body}>
        {/* Avatar, username, Edit Profile */}
        <View style={styles.header}>
          <Avatar avatarId={avatarId} size={84} />
          <Text style={styles.username}>{displayName}</Text>
          <Pressable
            style={({ pressed }) => [
              styles.editButton,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            onPress={() => router.push("/profile/edit")}>
            <Text style={styles.editLabel}>Edit Profile</Text>
          </Pressable>
        </View>

        {/* Saved posts row → D2 */}
        <Pressable
          style={({ pressed }) => [styles.savedRow, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`Saved posts, ${countLabel(savedCount)}`}
          onPress={() => router.push("/profile/saved")}>
          <Icon name="bookmark" color={colors.ink} />
          <Text style={styles.savedTitle}>Saved posts</Text>
          <Text style={styles.caption}>{countLabel(savedCount)}</Text>
          <Icon name="chevron-right" size={20} color={colors.ink} />
        </Pressable>

        {/* Your posts */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your posts</Text>
          <Text style={styles.caption}>{countLabel(myPosts.length)}</Text>
        </View>
        {myPosts.length > 0 ? (
          // Two cards per row, same grid as Saved Posts
          <View style={styles.myPosts}>
            {myPosts.map((post) => (
              <MyPostCard
                key={post.id}
                post={post}
                width={cardWidth}
                onPress={() => openPost(post.id)}
              />
            ))}
          </View>
        ) : (
          <Text style={styles.empty}>
            Questions you post in Ask the Community show up here.
          </Text>
        )}

        {/* Pushes the links below to the bottom of the screen, just above the footer */}
        <View style={styles.spacer} />

        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/profile/apply")}
          hitSlop={8}>
          <Text style={styles.leaderLink}>Apply to be a group leader!</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log out"
          onPress={handleLogOut}
          hitSlop={8}>
          <Text style={styles.logOutLink}>Log out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  body: {
    flexGrow: 1, // lets the spacer push the links to the bottom
    gap: spacing.lg,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  header: { alignItems: "center", gap: spacing.md },
  username: { ...typography.h2, color: colors.ink },
  editButton: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.amicusBlue,
    backgroundColor: colors.white,
  },
  editLabel: { ...typography.button, color: colors.amicusBlue },
  savedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.cloud,
  },
  savedTitle: { ...typography.button, flex: 1, color: colors.ink },
  caption: { ...typography.caption, color: colors.slate },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: { ...typography.h4, color: colors.ink },
  myPosts: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md, // cards in the same row match heights
  },
  empty: { ...typography.bodySmall, color: colors.slate },
  spacer: { flex: 1 },
  leaderLink: {
    ...typography.bodySmall,
    color: colors.slate,
    textAlign: "center",
    textDecorationLine: "underline",
  },
  logOutLink: {
    ...typography.button,
    color: colors.amicusBlue,
    textAlign: "center",
  },
  pressed: { opacity: 0.8 },
});
