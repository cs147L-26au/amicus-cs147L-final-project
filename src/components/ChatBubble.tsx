import { StyleSheet, Text, View } from "react-native";
import Icon from "@/components/Icon";
import RoleBadge from "@/components/RoleBadge";
import { colors, radius, spacing, typography } from "@/constants/theme";

type ChatBubbleProps = {
  username: string;
  message: string;
  // Incoming and Leader are the two Figma variants. Outgoing is your own message.
  type: "Incoming" | "Leader" | "Outgoing";
};

// One message in the group chat (Figma: Chat Bubble).
export default function ChatBubble({ username, message, type }: ChatBubbleProps) {
  // Your own messages sit on the right in blue, without an avatar or name.
  if (type === "Outgoing") {
    return (
      <View style={styles.outgoingRow}>
        <View style={[styles.bubble, styles.outgoingBubble]}>
          <Text style={[styles.message, styles.outgoingMessage]}>{message}</Text>
        </View>
      </View>
    );
  }

  const isLeader = type === "Leader";
  return (
    <View style={styles.row}>
      {/* Leaders get a green ring around their avatar */}
      <View style={[styles.avatar, isLeader && styles.avatarLeader]}>
        <Icon name="profile" size={18} color={colors.slate} />
      </View>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.username}>{username}</Text>
          {isLeader ? <RoleBadge role="Leader" /> : null}
        </View>
        <View style={styles.bubble}>
          <Text style={styles.message}>{message}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.sm,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: colors.cloud,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLeader: {
    borderWidth: 2.5,
    borderColor: colors.success,
  },
  content: {
    flexShrink: 1,
    alignItems: "flex-start",
    gap: spacing.xs,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  username: {
    ...typography.caption,
    fontFamily: typography.inputLabel.fontFamily, // Poppins Medium
    color: colors.slate,
  },
  bubble: {
    maxWidth: 236,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.cloud,
  },
  message: {
    ...typography.bodySmall,
    color: colors.ink,
  },
  outgoingRow: {
    alignItems: "flex-end",
  },
  outgoingBubble: {
    backgroundColor: colors.amicusBlue,
  },
  outgoingMessage: {
    color: colors.white,
  },
});
