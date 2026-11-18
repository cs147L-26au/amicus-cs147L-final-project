import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import Icon from "@/components/Icon";
import { colors, spacing, typography, layout } from "@/constants/theme";

type TopAppBarProps = {
  // With a title, the bar shows a back arrow and the title.
  // Without one, it shows the "amicus" wordmark (the Logo variant in Figma).
  title?: string;
  onBack?: () => void;
};

export default function TopAppBar({ title, onBack }: TopAppBarProps) {
  if (!title) {
    return (
      <View style={styles.bar}>
        <Text style={styles.wordmark}>amicus</Text>
      </View>
    );
  }

  const handleBack = onBack ?? (() => router.back());

  return (
    <View style={styles.bar}>
      <Pressable
        onPress={handleBack}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        hitSlop={12}
      >
        <Icon name="back" />
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      {/* Same width as the back arrow, so the title is centered on the screen */}
      <View style={styles.balance} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
  },
  wordmark: {
    ...typography.h3,
    color: colors.amicusBlue,
  },
  balance: {
    width: 24,
  },
  title: {
    ...typography.h4,
    flex: 1,
    color: colors.ink,
    textAlign: "center",
  },
});
