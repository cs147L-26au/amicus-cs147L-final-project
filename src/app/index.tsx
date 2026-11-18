import { Alert, Image, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Button from "@/components/Button";
import { colors, spacing, typography, layout } from "@/constants/theme";

// S1 · Welcome
export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.body}>
        <View style={styles.spacer} />

        <View style={styles.hero}>
          <Image
            source={require("../../assets/images/amicus-logo.png")}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="Amicus"
          />
          <Text style={styles.headline}>{"You don't have to go to court alone."}</Text>
          <Text style={styles.subhead}>Join peer groups of people navigating similar legal cases.</Text>
        </View>

        <View style={styles.spacer} />

        <View style={styles.actions}>
          <Button label="Sign up" onPress={() => router.push("/sign-up")} />
          <Button
            label="Log in"
            variant="secondary"
            onPress={() => Alert.alert("Log in", "Logging in isn't part of this prototype yet. Tap Sign up to try it out.")}
          />
          <Text style={styles.disclaimer}>Amicus members share experiences, not legal advice.</Text>
        </View>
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
    flex: 1,
    alignItems: "center",
    gap: spacing.md,
    padding: layout.screenPadding,
  },
  spacer: {
    flex: 1,
  },
  hero: {
    width: "100%",
    alignItems: "center",
    gap: spacing.lg,
  },
  logo: {
    width: 229.8,
    height: 79.2,
  },
  headline: {
    ...typography.h2,
    color: colors.ink,
    textAlign: "center",
  },
  subhead: {
    ...typography.bodyLarge,
    color: colors.slate,
    textAlign: "center",
  },
  actions: {
    width: "100%",
    alignItems: "center",
    gap: spacing.md,
  },
  disclaimer: {
    ...typography.caption,
    color: colors.slate,
    textAlign: "center",
  },
});
