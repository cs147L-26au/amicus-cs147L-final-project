import { Image, StyleSheet, View } from "react-native";
import Icon from "@/components/Icon";
import { getAvatar } from "@/data/avatars";
import { colors, radius } from "@/constants/theme";

type AvatarProps = {
  // One of the ids in src/data/avatars.ts. Leave it out for the gray placeholder.
  avatarId?: string | null;
  size?: number;
  // Size of the gray placeholder icon. Defaults to a third of the circle.
  iconSize?: number;
};

// Round profile photo. Shows the chosen duck, or the profile icon if none.
export default function Avatar({ avatarId, size = 84, iconSize }: AvatarProps) {
  const avatar = getAvatar(avatarId);
  const circle = { width: size, height: size };

  if (avatar) {
    return (
      <Image
        source={avatar.source}
        style={[styles.circle, circle]}
        accessibilityLabel={avatar.label}
      />
    );
  }
  return (
    <View style={[styles.circle, styles.placeholder, circle]}>
      <Icon name="profile" size={iconSize ?? Math.round(size / 3)} color={colors.slate} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    borderRadius: radius.full,
    backgroundColor: colors.cloud,
    overflow: "hidden",
  },
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
  },
});
