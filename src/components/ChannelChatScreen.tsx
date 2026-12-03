import { ComponentRef, useRef, useState } from "react";
import {
  ActivityIndicator, // NEW
  Alert, // NEW
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import ChatBubble from "@/components/ChatBubble";
import Icon from "@/components/Icon";
import MessageComposer from "@/components/MessageComposer";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { getChannel } from "@/data/channels";
import { getStarterMessages } from "@/data/messages";
import { useGroupMessages } from "@/lib/useGroupMessages"; // NEW
import { colors, spacing, typography, layout } from "@/constants/theme";

// G2 · Group chat, one channel at a time (?channel=general or announcements).
// #general messages are saved in Supabase and arrive live. #announcements only
// has the starter posts for now, since the messages table has no channel column.
export default function ChannelChatScreen({
  routeBase,
}: {
  routeBase: "/home" | "/search";
}) {
  const { id, channel: channelId } = useLocalSearchParams<{
    id: string;
    channel?: string;
  }>();
  const { session, username, findGroup, ledGroupIds, channelIcons } = useUser();
  const myUserId = session?.user.id;
  const group = findGroup(id);
  const channel = group ? getChannel(group, channelId) : null;
  const isGeneral = channel?.id === "general";
  // NEW: saved messages for this group (hooks must run before the early return below)
  const {
    messages: savedMessages,
    loading,
    sendMessage,
  } = useGroupMessages(isGeneral ? group?.id : undefined);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  if (!group || !channel) {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <TopAppBar title="Group chat" />
        <Text style={styles.notFound}>We couldn't find that group.</Text>
      </SafeAreaView>
    );
  }

  // Same fallback name as the Profile screen
  const myName = username || "flower64";
  const messages = [
    ...getStarterMessages(group.id, myName, channel.id),
    ...(isGeneral ? savedMessages : []), // NEW
  ];

  // Title from Figma: "# general". Uses the icon picked on Channel info, if any.
  const icon = channelIcons[`${group.id}/${channel.id}`] ?? channel.icon;
  const canPost = !channel.leaderOnly || ledGroupIds.includes(group.id);
  const channelInfoPath =
    routeBase === "/home" ? "/home/channel-info" : "/search/channel-info";

  // NEW: clear the box right away; if sending fails, put the text back.
  const handleSend = async () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    const sent = await sendMessage(text);
    if (!sent) {
      setDraft(text);
      Alert.alert("Message not sent", "Check your connection and try again.");
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar
        title={`${icon} ${channel.name}`}
        right={
          <Pressable
            onPress={() =>
              router.push({
                pathname: channelInfoPath,
                params: { id: group.id, channel: channel.id },
              })
            }
            accessibilityRole="button"
            accessibilityLabel="Channel info"
            hitSlop={12}>
            <Icon name="info" />
          </Pressable>
        }
      />

      {/* Moves the composer up with the keyboard */}
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          ref={scrollRef}
          style={styles.flex}
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
          // Jump to the newest message when one is added
          onContentSizeChange={() =>
            scrollRef.current?.scrollToEnd({ animated: true })
          }>
          <Text style={styles.day}>Today</Text>
          {messages.map((message) => {
            let type: "Incoming" | "Leader" | "Outgoing" = "Incoming";
            // Saved messages are matched by user id, so yours stay yours after a
            // rename. Starter messages have no id, so they're matched by name.
            const isMine = message.userId
              ? message.userId === myUserId
              : message.username === myName;
            if (isMine) type = "Outgoing";
            else if (message.username === group.leader) type = "Leader";
            return (
              <ChatBubble
                key={message.id}
                username={message.username}
                message={message.text}
                type={type}
                avatarId={message.avatarId}
              />
            );
          })}
          {/* NEW: small spinner while saved messages load */}
          {isGeneral && loading ? <ActivityIndicator color={colors.slate} /> : null}
          {messages.length === 0 && !(isGeneral && loading) ? (
            <Text style={styles.empty}>
              {channel.leaderOnly
                ? "No announcements yet."
                : "No messages yet. Say hi to your group!"}
            </Text>
          ) : null}
        </ScrollView>

        <View style={styles.composer}>
          {!canPost ? (
            <Text style={styles.readOnly}>
              Only {group.leader} (leader) can post announcements.
            </Text>
          ) : isGeneral ? (
            <MessageComposer
              value={draft}
              onChangeText={setDraft}
              onSend={handleSend}
            />
          ) : (
            // Leaders' announcements need a channel column in Supabase first.
            <Text style={styles.readOnly}>
              Posting announcements is coming soon. Use #general for now.
            </Text>
          )}
        </View>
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
  messages: {
    gap: spacing.md,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  day: {
    ...typography.caption,
    color: colors.slate,
    textAlign: "center",
  },
  composer: {
    paddingHorizontal: layout.screenPadding,
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
    backgroundColor: colors.white,
  },
  empty: {
    ...typography.bodySmall,
    color: colors.slate,
    textAlign: "center",
  },
  readOnly: {
    ...typography.bodySmall,
    color: colors.slate,
    textAlign: "center",
    paddingVertical: spacing.sm,
  },
  notFound: {
    ...typography.bodySmall,
    color: colors.slate,
    padding: layout.screenPadding,
  },
});
