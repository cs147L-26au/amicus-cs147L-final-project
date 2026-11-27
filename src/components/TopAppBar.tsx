import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import Icon from "@/components/Icon";
import { colors, spacing, typography, layout } from "@/constants/theme";
import { ReactNode } from "react";

type TopAppBarProps = {
  title?: string;
  onBack?: () => void;
  right?: ReactNode;
};

export default function TopAppBar({ title, onBack, right }: TopAppBarProps) {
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
        hitSlop={12}>
        <Icon name="back" />
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      {/* Same width as the back arrow, so the title is centered on the screen */}
      <View style={styles.balance}>{right}</View>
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
