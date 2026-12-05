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
import { getChannel, isBuiltInChannel } from "@/data/channels";
import { useGroupChannels } from "@/lib/groupChannels";
import { getStarterMessages } from "@/data/messages";
import { useGroupMessages } from "@/lib/useGroupMessages"; // NEW
import { colors, spacing, typography, layout } from "@/constants/theme";

// G2 · Group chat, one channel at a time (?channel=general or announcements).
// Messages in every channel are saved in Supabase and arrive live. Only the
// group's leader can post in #announcements.
export default function ChannelChatScreen({
  routeBase,
}: {
  routeBase: "/home" | "/search";
}) {
  const { id, channel: channelId } = useLocalSearchParams<{
    id: string;
    channel?: string;
  }>();
  const {
    session,
    username,
    findGroup,
    ledGroupIds,
    channelIcons,
    sentMessages,
    sendMessage: keepOnPhone,
  } = useUser();
  const myUserId = session?.user.id;
  const group = findGroup(id);
  // Channels the leader added. Until they load, an added channel isn't known
  // yet, so wait instead of showing #general.
  const { channels: addedChannels, loading: channelsLoading } =
    useGroupChannels(group?.id);
  const waitingForChannel = channelsLoading && !isBuiltInChannel(channelId);
  const channel = group ? getChannel(group, channelId, addedChannels) : null;
  // Saved messages for this channel (hooks must run before the early return below)
  const {
    messages: savedMessages,
    loading,
    sendMessage,
  } = useGroupMessages(waitingForChannel ? undefined : group?.id, channel?.id);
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

  if (waitingForChannel) {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <TopAppBar title="Group chat" />
        <ActivityIndicator color={colors.slate} style={styles.waiting} />
      </SafeAreaView>
    );
  }

  // Same fallback name as the Profile screen
  const myName = username || "flower64";
  const localKey = `${group.id}/${channel.id}`;
  const messages = [
    ...getStarterMessages(group.id, myName, channel.id),
    // Saved and on-phone messages, oldest first
    ...[...savedMessages, ...(sentMessages[localKey] ?? [])].sort((a, b) =>
      (a.createdAt ?? "").localeCompare(b.createdAt ?? ""),
    ),
  ];

  // Title from Figma: "# general". Uses the icon picked on Channel info, if any.
  const icon = channelIcons[`${group.id}/${channel.id}`] ?? channel.icon;
  const iLeadThisGroup = ledGroupIds.includes(group.id);
  const canPost = !channel.leaderOnly || iLeadThisGroup;
  const channelInfoPath =
    routeBase === "/home" ? "/home/channel-info" : "/search/channel-info";

  // Clear the box right away. If saving fails, an announcement still shows in
  // the chat (kept on this phone until Supabase has a channel column), and a
  // #general message goes back in the box so it can be sent again.
  const handleSend = async () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    const sent = await sendMessage(text);
    if (!sent && channel.id === "announcements") {
      keepOnPhone(localKey, text);
    } else if (!sent) {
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
            // Only leaders can post in #announcements, so everyone there is one.
            else if (channel.leaderOnly || message.username === group.leader)
              type = "Leader";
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
          {loading ? <ActivityIndicator color={colors.slate} /> : null}
          {messages.length === 0 && !loading ? (
            <Text style={styles.empty}>
              {channel.id === "announcements"
                ? "No announcements yet."
                : "No messages yet. Say hi to your group!"}
            </Text>
          ) : null}
        </ScrollView>

        <View style={styles.composer}>
          {canPost ? (
            <MessageComposer
              value={draft}
              onChangeText={setDraft}
              onSend={handleSend}
              placeholder={
                channel.id === "announcements"
                  ? "Post an announcement"
                  : undefined
              }
            />
          ) : (
            <Text style={styles.readOnly}>
              {channel.id === "announcements"
                ? `Only ${group.leader} (leader) can post announcements.`
                : `Only ${group.leader} (leader) can post in #${channel.name}.`}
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
  waiting: {
    marginTop: spacing.xl,
  },
  notFound: {
    ...typography.bodySmall,
    color: colors.slate,
    padding: layout.screenPadding,
  },
});
