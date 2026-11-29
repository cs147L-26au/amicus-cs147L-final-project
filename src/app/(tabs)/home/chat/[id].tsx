import { ComponentRef, useRef, useState } from "react";
import {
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
import { colors, spacing, typography, layout } from "@/constants/theme";

// G2 · Group chat (demo: messages aren't saved to Supabase yet)
export default function GroupChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { username, sentMessages, sendMessage, findGroup } = useUser();
  const group = findGroup(id);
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
    ...(sentMessages[group.id] ?? []),
  ];

  // Title from Figma: "Palo Alto Divorce · 7pm". The time is the first word of "7pm Tuesdays".
  const time = group.scheduleShort.split(" ")[0];

  const handleSend = () => {
    const text = draft.trim();
    if (!text) return;
    sendMessage(group.id, text);
    setDraft("");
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
            if (message.username === myName) type = "Outgoing";
            else if (message.username === group.leader) type = "Leader";
            return (
              <ChatBubble
                key={message.id}
                username={message.username}
                message={message.text}
                type={type}
              />
            );
          })}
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
