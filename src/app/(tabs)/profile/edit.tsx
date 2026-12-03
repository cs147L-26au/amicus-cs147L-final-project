import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Avatar from "@/components/Avatar";
import Button from "@/components/Button";
import InputField from "@/components/InputField";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { AVATARS } from "@/data/avatars";
import { colors, radius, spacing, typography, layout } from "@/constants/theme";

// Edit Profile (opened from the button on Profile). Not in Figma, so it uses
// the same pieces as the Sign up form.
export default function EditProfileScreen() {
  const { username, updateUsername, avatarId, updateAvatar } = useUser();
  const [name, setName] = useState(username);
  const [photo, setPhoto] = useState(avatarId);
  const [saving, setSaving] = useState(false);

  const trimmed = name.trim();
  const nameChanged = trimmed !== username;
  const photoChanged = photo !== avatarId;
  // Save turns blue once something changed (and the name isn't empty).
  const canSave = trimmed !== "" && (nameChanged || photoChanged) && !saving;

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    let error: string | null = null;
    if (nameChanged) error = await updateUsername(trimmed);
    if (!error && photoChanged && photo) error = await updateAvatar(photo);
    setSaving(false);

    if (error) {
      Alert.alert("Couldn't save your profile", error);
      return;
    }
    router.back();
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar title="Edit Profile" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {/* Big preview of the photo you picked */}
          <View style={styles.preview}>
            <Avatar avatarId={photo} size={96} />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Profile photo</Text>
            <View style={styles.photoRow}>
              {AVATARS.map((avatar) => {
                const selected = avatar.id === photo;
                return (
                  <Pressable
                    key={avatar.id}
                    onPress={() => setPhoto(avatar.id)}
                    accessibilityRole="button"
                    accessibilityLabel={avatar.label}
                    accessibilityState={{ selected }}
                    // Blue ring around the one you picked
                    style={({ pressed }) => [
                      styles.photoOption,
                      selected && styles.photoOptionSelected,
                      pressed && styles.pressed,
                    ]}>
                    <Avatar avatarId={avatar.id} size={52} />
                  </Pressable>
                );
              })}
            </View>
          </View>

          <InputField
            label="Username"
            value={name}
            onChangeText={setName}
            placeholder="Pick a nickname"
            helper="Other members only see your username. Use a nickname if you would like to stay anonymous."
            inputProps={{
              autoCapitalize: "none",
              autoCorrect: false,
              returnKeyType: "done",
              onSubmitEditing: handleSave,
            }}
          />

          {/* Pushes Save to the bottom, above the tab bar */}
          <View style={styles.spacer} />

          <Button
            label={saving ? "Saving..." : "Save"}
            onPress={handleSave}
            disabled={!canSave}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  flex: {
    flex: 1,
  },
  body: {
    flexGrow: 1,
    gap: spacing.xl,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  preview: {
    alignItems: "center",
  },
  section: {
    gap: spacing.sm,
  },
  label: {
    ...typography.inputLabel,
    color: colors.ink,
  },
  photoRow: {
    flexDirection: "row",
    flexWrap: "wrap", // wraps onto a second line on narrow phones
    justifyContent: "space-between",
    rowGap: spacing.sm,
  },
  // The 3px ring sits outside the photo, so the photo itself never moves.
  photoOption: {
    padding: 2,
    borderWidth: 3,
    borderColor: "transparent",
    borderRadius: radius.full,
  },
  photoOptionSelected: {
    borderColor: colors.amicusBlue,
  },
  pressed: {
    opacity: 0.8,
  },
  spacer: {
    flex: 1,
    minHeight: 24,
  },
});
