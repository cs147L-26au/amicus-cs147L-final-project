import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Button from "@/components/Button";
import Icon from "@/components/Icon";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { colors, radius, spacing, typography, layout } from "@/constants/theme";

// Task 4 · 4c (new group) and 4d (existing group): 1 week later
export default function ApprovedScreen() {
  const { leaderApplication } = useUser();

  const groupName = leaderApplication?.groupName ?? "your group";
  const verb = leaderApplication?.isNewGroup ? "start" : "lead";

  const goHome = () => {
    // Close the Profile screens we opened (back to Profile), then switch to the Home tab.
    router.dismissAll();
    router.navigate("/home");
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar />
      <View style={styles.body}>
        <View style={styles.iconCircle}>
          <Icon name="calendar" size={32} color={colors.amicusBlue} />
        </View>
        <Text style={styles.eyebrow}>1 week later</Text>
        <Text style={styles.title}>Your application was approved</Text>
        <Text style={styles.description}>
          After an outside review, the Amicus team approved your request to{" "}
          {verb} {groupName}.
        </Text>
        <Button label="Go to Home" onPress={goHome} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  body: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
    paddingHorizontal: layout.screenPadding,
    paddingBottom: 56, // nudges the content a little above center, like Figma
  },
  iconCircle: {
    width: 88,
    height: 88,
    borderRadius: radius.full,
    backgroundColor: colors.butter,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  eyebrow: { ...typography.eyebrow, color: colors.amicusBlue },
  title: { ...typography.h2, color: colors.ink, textAlign: "center" },
  description: {
    ...typography.bodySmall,
    color: colors.slate,
    textAlign: "center",
    marginBottom: spacing.xs,
  },
});
