import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { ChannelIcon } from "@/components/ChannelRow";
import MemberList from "@/components/MemberList";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { CHANNEL_ICONS, getChannel } from "@/data/channels";
import { useGroupChannels } from "@/lib/groupChannels";
import { colors, radius, spacing, typography, layout } from "@/constants/theme";

// G2c · Channel info. Opened from the (i) button in a channel's chat.
export default function ChannelInfoScreen() {
  const { id, channel: channelId } = useLocalSearchParams<{
    id: string;
    channel?: string;
  }>();
  const { findGroup, channelIcons, setChannelIcon } = useUser();
  const [pickingIcon, setPickingIcon] = useState(false);
  const group = findGroup(id);
  const { channels: addedChannels } = useGroupChannels(group?.id);

  if (!group) {
    return (
      <SafeAreaView style={styles.screen} edges={["top"]}>
        <TopAppBar title="Channel info" />
        <Text style={styles.missing}>We couldn't find that group.</Text>
      </SafeAreaView>
    );
  }

  const channel = getChannel(group, channelId, addedChannels);
  const icon = channelIcons[`${group.id}/${channel.id}`] ?? channel.icon;

  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar title="Channel info" />
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.header}>
          <ChannelIcon icon={icon} size={56} />
          <View style={styles.headerText}>
            <Text style={styles.name}>
              {icon} {channel.name}
            </Text>
            <Text style={styles.groupName}>{group.name}</Text>
            <Pressable
              onPress={() => setPickingIcon((open) => !open)}
              accessibilityRole="button"
              accessibilityState={{ expanded: pickingIcon }}
              hitSlop={8}>
              <Text style={styles.link}>
                {pickingIcon ? "Done" : "Change icon"}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Icon choices, shown after tapping "Change icon" */}
        {pickingIcon ? (
          <View style={styles.iconChoices}>
            {CHANNEL_ICONS.map((choice) => {
              const selected = choice === icon;
              return (
                <Pressable
                  key={choice}
                  onPress={() => setChannelIcon(group.id, channel.id, choice)}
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
        ) : null}

        <View style={styles.about}>
          <Text style={styles.sectionTitle}>About this channel</Text>
          <Text style={styles.aboutText}>{channel.description}</Text>
        </View>

        <MemberList group={group} />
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
    gap: spacing.xl,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },
  headerText: {
    flex: 1,
    alignItems: "flex-start",
  },
  name: {
    ...typography.h3,
    color: colors.ink,
  },
  groupName: {
    ...typography.bodySmall,
    color: colors.slate,
  },
  link: {
    ...typography.button,
    color: colors.amicusBlue,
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
  about: {
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.ink,
  },
  aboutText: {
    ...typography.bodySmall,
    color: colors.slate,
  },
  missing: {
    ...typography.bodySmall,
    color: colors.slate,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
});
