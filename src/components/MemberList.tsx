import { StyleSheet, Text, View } from "react-native";
import Avatar from "@/components/Avatar";
import RoleBadge from "@/components/RoleBadge";
import { useUser } from "@/context/UserContext";
import { Group } from "@/data/groups";
import { getMembers } from "@/data/members";
import { colors, radius, spacing, typography } from "@/constants/theme";

// "Members · 14" and the list of people in a group (Figma G1b and G2c).
export default function MemberList({ group }: { group: Group }) {
  const { username, avatarId, ledGroupIds } = useUser();
  const myName = username || "flower64"; // same fallback as the chat and Profile
  const members = getMembers(group, myName, ledGroupIds.includes(group.id));

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Members  ·  {group.memberCount}</Text>
      {members.map((member) => (
        <View key={member.username} style={styles.row}>
          {/* Leaders get a green ring, like in the chat */}
          <View style={[styles.avatar, member.isLeader && styles.avatarLeader]}>
            <Avatar
              avatarId={member.isYou ? avatarId : null}
              size={member.isLeader ? 27 : 32}
              iconSize={18}
            />
          </View>
          <Text style={styles.name}>
            {member.username}
            {member.isYou ? " (you)" : ""}
          </Text>
          {member.isLeader ? <RoleBadge role="Leader" /> : null}
        </View>
      ))}
      {group.memberCount <= 1 ? (
        <Text style={styles.note}>New members will show up here once they join.</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
  },
  title: {
    ...typography.h4,
    color: colors.ink,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLeader: {
    borderWidth: 2.5,
    borderColor: colors.success,
  },
  name: {
    ...typography.bodySmall,
    flex: 1,
    color: colors.ink,
  },
  note: {
    ...typography.bodySmall,
    color: colors.slate,
  },
});
