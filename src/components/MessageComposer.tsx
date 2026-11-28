import { Pressable, StyleSheet, TextInput, View } from "react-native";
import Icon from "@/components/Icon";
import { colors, radius, spacing, typography } from "@/constants/theme";

type MessageComposerProps = {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  placeholder?: string;
};

// Chat input pinned above the tab bar (Figma: Message Composer).
export default function MessageComposer({
  value,
  onChangeText,
  onSend,
  placeholder = "Message the group",
}: MessageComposerProps) {
  const canSend = value.trim() !== "";

  return (
    <View style={styles.row}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.slate}
        accessibilityLabel={placeholder}
        returnKeyType="send"
        onSubmitEditing={canSend ? onSend : undefined}
        // Keep the keyboard open after sending, like most chat apps.
        submitBehavior="submit"
        style={styles.field}
      />
      {/* Gray until there's something to send, then blue */}
      <Pressable
        onPress={onSend}
        disabled={!canSend}
        accessibilityRole="button"
        accessibilityLabel="Send message"
        accessibilityState={{ disabled: !canSend }}
        style={({ pressed }) => [
          styles.sendButton,
          canSend && styles.sendButtonActive,
          pressed && styles.pressed,
        ]}
      >
        <Icon name="send" size={20} color={canSend ? colors.white : colors.slate} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  field: {
    ...typography.bodySmall,
    flex: 1,
    height: 44,
    paddingHorizontal: spacing.lg,
    paddingVertical: 0,
    borderRadius: radius.full,
    backgroundColor: colors.cloud,
    color: colors.ink,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.cloud,
    alignItems: "center",
    justifyContent: "center",
  },
  sendButtonActive: {
    backgroundColor: colors.amicusBlue,
  },
  pressed: {
    opacity: 0.8,
  },
});
