import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Button from "@/components/Button";
import Icon from "@/components/Icon";
import InputField from "@/components/InputField";
import SelectField from "@/components/SelectField";
import TopAppBar from "@/components/TopAppBar";
import { GROUPS } from "@/data/groups";
import { colors, spacing, layout } from "@/constants/theme";
import { useUser } from "@/context/UserContext";

const NEW_GROUP = "Create a new group";
const GROUP_OPTIONS = [NEW_GROUP, ...GROUPS.map((group) => group.name)];

// Loose check: something@something.something
const isEmail = (text: string) => /^\S+@\S+\.\S+$/.test(text.trim());

// A3 · Application (A3a menu open, A3b new group, A3c existing group)
export default function ApplicationScreen() {
  const { submitLeaderApplication } = useUser();
  const [group, setGroup] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [city, setCity] = useState("");
  const [groupName, setGroupName] = useState("");
  const [referrals, setReferrals] = useState("");
  const [email, setEmail] = useState("");

  const isNewGroup = group === NEW_GROUP;

  // Submit turns blue once every required field is filled in (referrals are optional).
  const canSubmit =
    group !== null &&
    isEmail(email) &&
    (!isNewGroup || (city.trim() !== "" && groupName.trim() !== ""));

  const showInfo = () => {
    Alert.alert(
      "Group leader application",
      "Pick a group you want to lead, or start a new one. The Amicus team reviews every application and will email you with an update.",
    );
  };

  const handleSubmit = () => {
    if (!canSubmit || group === null) return;
    submitLeaderApplication({
      groupName: isNewGroup ? groupName.trim() : group,
      isNewGroup,
      city: city.trim(),
      referrals: referrals.trim(),
      contactEmail: email.trim(),
    });
    // Demo: skip the week of review and go straight to "1 week later" (Figma 4c / 4d).
    // replace (not push) so Back doesn't return to the filled-in form.
    Alert.alert(
      "Thank you for applying!",
      "You will receive an email about any updates.",
      [{ text: "Done", onPress: () => router.replace("/profile/approved") }],
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar
        title="Application"
        right={
          <Pressable
            onPress={showInfo}
            accessibilityRole="button"
            accessibilityLabel="About the application"
            hitSlop={12}>
            <Icon name="info" />
          </Pressable>
        }
      />

      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled">
        {/* Tapping anywhere outside the open menu closes it. */}
        {menuOpen ? (
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setMenuOpen(false)}
            accessibilityLabel="Close menu"
          />
        ) : null}

        <View style={styles.fields}>
          <SelectField
            label="Which group?"
            placeholder="Select a group"
            options={GROUP_OPTIONS}
            value={group}
            open={menuOpen}
            onToggle={() => setMenuOpen((open) => !open)}
            onSelect={(option) => {
              setGroup(option);
              setMenuOpen(false);
            }}
          />

          {/* Starting a new group asks for two extra fields (A3b). */}
          {isNewGroup ? (
            <>
              <InputField
                label="What city?"
                value={city}
                onChangeText={setCity}
                placeholder="Palo Alto"
              />
              submitLeader{" "}
              <InputField
                label="Name of group"
                value={groupName}
                onChangeText={setGroupName}
                placeholder="Palo Alto Small Claims"
              />
            </>
          ) : null}

          <InputField
            label="Any referrals?"
            value={referrals}
            onChangeText={setReferrals}
            placeholder="Names or emails, separated by commas"
          />
          <InputField
            label="Contact email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@email.com"
            inputProps={{
              keyboardType: "email-address",
              autoCapitalize: "none",
              autoCorrect: false,
            }}
          />
        </View>

        {/* Pushes Submit to the bottom, above the tab bar */}
        <View style={styles.spacer} />

        <Button label="Submit" onPress={handleSubmit} disabled={!canSubmit} />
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
    flexGrow: 1,
    gap: spacing.md,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  fields: {
    gap: spacing.md,
    // Keeps the open dropdown above the fields and spacer below it.
    zIndex: 1,
  },
  spacer: {
    flex: 1,
    minHeight: 24,
  },
});
