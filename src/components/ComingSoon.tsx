import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import TopAppBar from "@/components/TopAppBar";
import { colors, spacing, typography, layout } from "@/constants/theme";

// Stand-in for tabs that belong to later tasks (Community, Profile).
export default function ComingSoon({ title }: { title: string }) {
  return (
    <SafeAreaView style={styles.screen} edges={["top"]}>
      <TopAppBar />
      <View style={styles.body}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.text}>This part of Amicus is coming soon.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  body: {
    gap: spacing.xs,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  title: {
    ...typography.h2,
    color: colors.ink,
  },
  text: {
    ...typography.bodySmall,
    color: colors.slate,
  },
});
