import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Icon from "@/components/Icon";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { SAVED_POSTS } from "@/data/savedPosts";
import { colors, radius, spacing, typography, layout } from "@/constants/theme";

// Task 3 · Profile
export default function ProfileScreen() {
  const { username, signOut } = useUser();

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

  // Not tracked yet, so this starts at 0.
  const sessionsAttended = 0;
  const savedCount = SAVED_POSTS.length;

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar />
      <ScrollView contentContainerStyle={styles.body}>
        {/* Avatar, username, Edit Profile */}
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Icon name="profile" size={28} color={colors.slate} />
          </View>
          <Text style={styles.username}>{displayName}</Text>
          {/* Not implemented yet */}
          <Pressable
            style={({ pressed }) => [
              styles.editButton,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            onPress={() => {}}>
            <Text style={styles.editLabel}>Edit Profile</Text>
          </Pressable>
        </View>

        {/* Sessions attended + Saved, side by side */}
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <Text style={styles.cardCaption}>Sessions attended</Text>
            <Text style={styles.cardNumber}>{sessionsAttended}</Text>
          </View>

          <Pressable
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Saved"
            onPress={() => router.push("/profile/saved")}>
            <Icon name="bookmark" color={colors.ink} />
            <Text style={styles.cardTitle}>Saved</Text>
            <Text style={styles.cardCaption}>
              {savedCount} {savedCount === 1 ? "post" : "posts"}
            </Text>
          </Pressable>
        </View>

        {/* Pushes the link below to the bottom of the screen, just above the footer */}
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
    flexGrow: 1, // lets the spacer push the link to the bottom
    gap: spacing.lg,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  header: { alignItems: "center", gap: spacing.md },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: radius.full,
    backgroundColor: colors.cloud,
    alignItems: "center",
    justifyContent: "center",
  },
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
  cardRow: { flexDirection: "row", gap: spacing.md },
  card: {
    flex: 1, // each card takes half the row
    minHeight: 84,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.cloud,
  },
  cardCaption: { ...typography.caption, color: colors.slate },
  cardNumber: { ...typography.h2, color: colors.ink },
  cardTitle: { ...typography.button, color: colors.ink },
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
