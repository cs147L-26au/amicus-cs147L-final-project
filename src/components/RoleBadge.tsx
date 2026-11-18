import { StyleSheet, Text, View } from "react-native";
import { colors, radius, typography } from "@/constants/theme";

type RoleBadgeProps = {
  role: "Member" | "Leader";
};

export default function RoleBadge({ role }: RoleBadgeProps) {
  const isLeader = role === "Leader";
  return (
    <View style={[styles.badge, isLeader ? styles.leader : styles.member]}>
      <Text style={[styles.label, isLeader ? styles.leaderLabel : styles.memberLabel]}>{role}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  member: {
    backgroundColor: colors.cloud,
  },
  leader: {
    backgroundColor: colors.success,
  },
  label: {
    ...typography.eyebrow,
  },
  memberLabel: {
    color: colors.slate,
  },
  leaderLabel: {
    color: colors.white,
  },
});
