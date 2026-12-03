import { Image, ImageSourcePropType, Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import Icon from "@/components/Icon";
import { colors, layout, radius, shadows, spacing } from "@/constants/theme";

type GroupCoverProps = {
  photo: ImageSourcePropType;
  onBack?: () => void;
};

// Full-width group photo with a round back button on top (Figma: Cover photo).
export default function GroupCover({ photo, onBack }: GroupCoverProps) {
  const handleBack = onBack ?? (() => router.back());

  return (
    <View>
      <Image
        source={photo}
        style={styles.photo}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <Pressable
        onPress={handleBack}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={8}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
      >
        <Icon name="back" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: "100%",
    height: 160,
  },
  back: {
    position: "absolute",
    top: spacing.md,
    left: layout.screenPadding,
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    boxShadow: shadows.small,
  },
  pressed: {
    opacity: 0.8,
  },
});
