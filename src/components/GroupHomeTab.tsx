import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import AddChannelSheet from "@/components/AddChannelSheet";
import ChannelRow from "@/components/ChannelRow";
import Icon from "@/components/Icon";
import InfoRow from "@/components/InfoRow";
import { useUser } from "@/context/UserContext";
import { Channel, getChannels } from "@/data/channels";
import { Group, isBuiltInGroup } from "@/data/groups";
import { ChatMessage, getStarterMessages } from "@/data/messages";
import { useGroupChannels } from "@/lib/groupChannels";
import { fetchLatestMessage } from "@/lib/useGroupMessages";
import { colors, radius, spacing, typography } from "@/constants/theme";

export default function GroupHomeTab({
  group,
  routeBase,
}: {
  group: Group;
  routeBase: "/home" | "/search";
}) {
  const { username, ledGroupIds, channelIcons, sentMessages } = useUser();
  // The newest saved message in each channel, by channel id.
  const [latestMessages, setLatestMessages] = useState<
    Record<string, ChatMessage | null>
  >({});
  // Channels the leader added (Supabase), after #general / #announcements
  const { channels: addedChannels, refresh: refreshChannels } =
    useGroupChannels(group.id);
  const channels = getChannels(group, addedChannels);
  const [addingChannel, setAddingChannel] = useState(false);
  const myName = username || "flower64"; // same fallback as the chat and Profile
  const isLeader = ledGroupIds.includes(group.id);
  const startedByMe = !isBuiltInGroup(group.id);
  const time =
    group.scheduleLong.split(" · ")[1] ?? group.scheduleShort.split(" ")[0];
  const nextSession = group.sessions[0];

  // Pick up channels added on another phone when you come back to this page.
  useFocusEffect(
    useCallback(() => {
      refreshChannels();
    }, [refreshChannels]),
  );

  // Keep the channel previews current after returning from a channel.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      for (const channel of channels) {
        fetchLatestMessage(group.id, channel.id).then((message) => {
          if (active)
            setLatestMessages((prev) => ({ ...prev, [channel.id]: message }));
        });
      }
      return () => {
        active = false;
      };
    }, [group, addedChannels]),
  );

  const previewFor = (channel: Channel) => {
    const starters = getStarterMessages(group.id, myName, channel.id);
    const onPhone = sentMessages[`${group.id}/${channel.id}`] ?? [];
    const last =
      onPhone[onPhone.length - 1] ??
      latestMessages[channel.id] ??
      starters[starters.length - 1];
    if (last) return `${last.username}: ${last.text}`;
    if (channel.id === "announcements") return "No announcements yet.";
    return channel.leaderOnly
      ? "No posts yet."
      : "No messages yet. Say hi to your group!";
  };

  return (
    <>
      {nextSession ? (
        <View style={styles.meetup}>
          <Text style={styles.eyebrow}>Next meetup</Text>
          <InfoRow
            icon="calendar"
            text={`${nextSession.label}  ·  ${time}`}
            iconColor={colors.ink}
          />
          <InfoRow icon="pin" text={group.location} />
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Channels</Text>
        {channels.map((channel) => (
          <ChannelRow
            key={channel.id}
            name={channel.name}
            icon={channelIcons[`${group.id}/${channel.id}`] ?? channel.icon}
            preview={previewFor(channel)}
            onPress={() =>
              router.push({
                pathname: `${routeBase}/chat/[id]`,
                params: { id: group.id, channel: channel.id },
              })
            }
          />
        ))}

        {/* B4: leaders can add channels */}
        {isLeader ? (
          <Pressable
            onPress={() => setAddingChannel(true)}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.addChannel,
              pressed && styles.pressed,
            ]}>
            <View style={styles.addIcon}>
              <Icon name="plus" size={20} color={colors.amicusBlue} />
            </View>
            <Text style={styles.addLabel}>Add a channel</Text>
          </Pressable>
        ) : null}
        {isLeader && startedByMe ? (
          <Text style={styles.note}>New groups start with #general.</Text>
        ) : null}
      </View>

      {isLeader ? (
        <AddChannelSheet
          visible={addingChannel}
          groupId={group.id}
          existingChannelIds={channels.map((channel) => channel.id)}
          onClose={() => setAddingChannel(false)}
          onAdded={(channel) => {
            refreshChannels();
            router.push({
              pathname: `${routeBase}/chat/[id]`,
              params: { id: group.id, channel: channel.id },
            });
          }}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  meetup: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.cloud,
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.amicusBlue,
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.ink,
  },
  addChannel: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.amicusBlue,
    borderRadius: radius.md,
  },
  addIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(63, 95, 239, 0.1)", // Amicus Blue at 10%, same as ChannelRow
  },
  addLabel: {
    ...typography.h4,
    color: colors.amicusBlue,
  },
  pressed: {
    opacity: 0.85,
  },
  note: {
    ...typography.bodySmall,
    color: colors.slate,
  },
});
