import { StyleSheet, Text, View } from "react-native";
import GroupMapSection from "@/components/GroupMap";
import InfoRow from "@/components/InfoRow";
import { colors, spacing, typography } from "@/constants/theme";
import { Group } from "@/data/groups";

type GroupAboutProps = {
  group: Group;
  // e.g. "14 members · Led by sunnyday"
  membersText: string;
  // Passed to the map, so the screen can stop scrolling while it's dragged.
  onMapDragChange: (dragging: boolean) => void;
};

// The About tab: time, place, members, description, and map (Figma S6 and G3).
export default function GroupAbout({ group, membersText, onMapDragChange }: GroupAboutProps) {
  return (
    <View style={styles.section}>
      <View style={styles.details}>
        <InfoRow icon="calendar" text={group.scheduleLong} iconColor={colors.ink} />
        <InfoRow icon="pin" text={group.location} />
        <InfoRow icon="community" text={membersText} />
      </View>

      <View style={styles.about}>
        <Text style={styles.aboutTitle}>About this group</Text>
        <Text style={styles.aboutText}>{group.about}</Text>
      </View>

      <GroupMapSection
        address={group.address}
        location={group.location}
        onDragChange={onMapDragChange}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.lg,
  },
  details: {
    gap: spacing.sm,
  },
  about: {
    gap: spacing.xs,
  },
  aboutTitle: {
    ...typography.h4,
    color: colors.ink,
  },
  aboutText: {
    ...typography.bodySmall,
    color: colors.slate,
  },
});
