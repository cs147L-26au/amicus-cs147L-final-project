import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import Button from "@/components/Button";
import { ChannelIcon } from "@/components/ChannelRow";
import InputField from "@/components/InputField";
import { CHANNEL_ICONS, Channel } from "@/data/channels";
import { channelSlug, createGroupChannel } from "@/lib/groupChannels";
import { colors, layout, radius, spacing, typography } from "@/constants/theme";

type AddChannelSheetProps = {
  visible: boolean;
  groupId: string;
  existingChannelIds: string[];
  onClose: () => void;
  onAdded: (channel: Channel) => void;
};

// Bottom sheet where a group's leader adds a channel (Figma B4 "Add a channel").
// Same look as ChangeLocationSheet.
export default function AddChannelSheet({
  visible,
  groupId,
  existingChannelIds,
  onClose,
  onAdded,
}: AddChannelSheetProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("#");
  const [leaderOnly, setLeaderOnly] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const slug = channelSlug(name);

  const close = () => {
    setName("");
    setDescription("");
    setIcon("#");
    setLeaderOnly(false);
    setError(null);
    onClose();
  };

  const handleCreate = async () => {
    setSaving(true);
    setError(null);
    const result = await createGroupChannel(
      groupId,
      { name, icon, description, leaderOnly },
      existingChannelIds,
    );
    setSaving(false);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    close();
    onAdded(result.channel);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={close}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {/* Tapping the dark area above the sheet closes it. */}
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={close}
          accessibilityLabel="Close"
        />

        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.intro}>
            <Text style={styles.title}>Add a channel</Text>
            <Text style={styles.description}>
              Everyone in the group will see it on the group page.
            </Text>
          </View>

          <InputField
            label="Channel name"
            value={name}
            onChangeText={setName}
            placeholder="e.g. book-club"
            helper={slug ? `Shows as # ${slug}` : "Letters, numbers and dashes"}
            inputProps={{
              maxLength: 30,
              autoCapitalize: "none",
              autoCorrect: false,
            }}
          />

          <InputField
            label="What's it for? (optional)"
            value={description}
            onChangeText={setDescription}
            placeholder="Shown under About this channel"
            inputProps={{ maxLength: 200 }}
          />

          <View style={styles.iconSection}>
            <Text style={styles.label}>Icon</Text>
            <View style={styles.iconChoices}>
              {CHANNEL_ICONS.map((choice) => {
                const selected = choice === icon;
                return (
                  <Pressable
                    key={choice}
                    onPress={() => setIcon(choice)}
                    accessibilityRole="button"
                    accessibilityLabel={`Use ${choice} as the icon`}
                    accessibilityState={{ selected }}
                    style={[
                      styles.iconChoice,
                      selected && styles.iconChoiceSelected,
                    ]}>
                    <ChannelIcon icon={choice} size={40} />
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.switchRow}>
            <View style={styles.switchText}>
              <Text style={styles.label}>Only I can post</Text>
              <Text style={styles.description}>
                Like #announcements. Members can still read.
              </Text>
            </View>
            <Switch
              value={leaderOnly}
              onValueChange={setLeaderOnly}
              trackColor={{ true: colors.amicusBlue }}
              accessibilityLabel="Only I can post"
            />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.buttons}>
            <Button
              label={saving ? "Adding..." : "Add channel"}
              onPress={handleCreate}
              disabled={!slug || saving}
            />
            <Button label="Cancel" variant="secondary" onPress={close} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(31, 36, 51, 0.4)", // colors.ink at 40%
  },
  sheet: {
    gap: spacing.lg,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: 40, // clears the iPhone home bar
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.white,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
  },
  intro: {
    gap: spacing.sm,
  },
  title: {
    ...typography.h3,
    color: colors.ink,
  },
  description: {
    ...typography.bodySmall,
    color: colors.slate,
  },
  label: {
    ...typography.h4,
    color: colors.ink,
  },
  iconSection: {
    gap: spacing.sm,
  },
  iconChoices: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  iconChoice: {
    padding: 2,
    borderWidth: 2,
    borderColor: "transparent",
    borderRadius: radius.md,
  },
  iconChoiceSelected: {
    borderColor: colors.amicusBlue,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  switchText: {
    flex: 1,
    gap: 2,
  },
  error: {
    ...typography.bodySmall,
    color: "#E5484D", // same red as Button's Destructive
  },
  buttons: {
    gap: spacing.sm,
  },
});
