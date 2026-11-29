import { useState } from "react";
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
import Button from "@/components/Button";
import Icon from "@/components/Icon";
import InputField from "@/components/InputField";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { colors, radius, spacing, typography, layout } from "@/constants/theme";

const DANGER = "#E5484D"; // red for Delete (not in theme.ts yet; swap in the exact Figma red if it differs)

// Task 4 · 6 Create group
export default function CreateGroupScreen() {
  const { leaderApplication, findGroup, finishNewGroup, deleteNewGroup } =
    useUser();
  const draft = findGroup(leaderApplication?.groupId);

  // Start with what they typed on the application.
  const [name, setName] = useState(draft?.name ?? "");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState(draft?.city ?? "");

  const canCreate =
    name.trim() !== "" && time.trim() !== "" && location.trim() !== "";

  const showInfo = () => {
    Alert.alert(
      "Set up your group",
      "Pick a name, a weekly time, and where you'll meet. Members see this on the group's page. You can change it later.",
    );
  };

  const handleCreate = () => {
    if (!canCreate) return;
    finishNewGroup({ name, time, location }); // Figma 7
    router.back();
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete this group?",
      "You can apply again from your profile.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteNewGroup();
            router.back();
          },
        },
      ],
    );
  };

  // e.g. after the app restarts (the demo doesn't save leader state yet)
  if (!draft || !leaderApplication?.isNewGroup) {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <TopAppBar title="Create group" />
        <Text style={styles.notFound}>
          There's no new group to set up right now.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar
        title="Create group"
        right={
          <Pressable
            onPress={showInfo}
            accessibilityRole="button"
            accessibilityLabel="About creating a group"
            hitSlop={12}>
            <Icon name="info" />
          </Pressable>
        }
      />

      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled">
        <InputField
          label="Edit name"
          value={name}
          onChangeText={setName}
          placeholder="Palo Alto Small Claims"
        />
        <InputField
          label="Edit time"
          value={time}
          onChangeText={setTime}
          placeholder="Wednesdays at 7pm"
          helper='Write it like "Wednesdays at 7pm"'
        />
        <InputField
          label="Location"
          value={location}
          onChangeText={setLocation}
          placeholder="Palo Alto"
        />

        {/* Map placeholder from Figma */}
        <View style={styles.map}>
          <Icon name="pin" size={32} color={colors.amicusBlue} />
        </View>

        {/* Pushes the buttons to the bottom, above the tab bar */}
        <View style={styles.spacer} />

        <View style={styles.buttonRow}>
          <Pressable
            onPress={handleDelete}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.deleteButton,
              pressed && styles.pressed,
            ]}>
            <Text style={styles.deleteLabel}>Delete</Text>
          </Pressable>
          <View style={styles.half}>
            <Button
              label="Create"
              onPress={handleCreate}
              disabled={!canCreate}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  body: {
    flexGrow: 1,
    gap: spacing.md,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  map: {
    height: 150,
    borderRadius: radius.lg,
    backgroundColor: colors.cloud,
    alignItems: "center",
    justifyContent: "center",
  },
  spacer: { flex: 1, minHeight: 24 },
  buttonRow: { flexDirection: "row", gap: spacing.md },
  half: { flex: 1 },
  deleteButton: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: DANGER,
    backgroundColor: colors.white,
  },
  deleteLabel: { ...typography.button, color: DANGER },
  pressed: { opacity: 0.8 },
  notFound: {
    ...typography.bodySmall,
    color: colors.slate,
    textAlign: "center",
    padding: layout.screenPadding,
  },
});
