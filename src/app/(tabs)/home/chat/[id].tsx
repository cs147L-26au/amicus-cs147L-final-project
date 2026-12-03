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
import { getStarterMessages } from "@/data/messages";
import { useGroupMessages } from "@/lib/useGroupMessages"; // NEW
import { colors, spacing, typography, layout } from "@/constants/theme";

// G2 · Group chat. Messages are saved in Supabase and arrive live.
export default function GroupChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session, username, findGroup } = useUser();
  const myUserId = session?.user.id;
  const group = findGroup(id);
  // NEW: saved messages for this group (hooks must run before the early return below)
  const {
    messages: savedMessages,
    loading,
    sendMessage,
  } = useGroupMessages(group?.id);
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  if (!group) {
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
    ...getStarterMessages(group.id, myName),
    ...savedMessages, // NEW
  ];

  // Title from Figma: "Palo Alto Divorce · 7pm". The time is the first word of "7pm Tuesdays".
  const time = group.scheduleShort.split(" ")[0];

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
        title={`${group.name}  ·  ${time}`}
        right={
          <Pressable
            onPress={() =>
              router.push({ pathname: "/group/[id]", params: { id: group.id } })
            }
            accessibilityRole="button"
            accessibilityLabel="Group info"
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
          {loading ? <ActivityIndicator color={colors.slate} /> : null}
        </ScrollView>

        <View style={styles.composer}>
          <MessageComposer
            value={draft}
            onChangeText={setDraft}
            onSend={handleSend}
          />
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
  notFound: {
    ...typography.bodySmall,
    color: colors.slate,
    padding: layout.screenPadding,
  },
});
