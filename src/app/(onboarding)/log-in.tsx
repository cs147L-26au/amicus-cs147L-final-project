import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Button from "@/components/Button";
import InputField from "@/components/InputField";
import TopAppBar from "@/components/TopAppBar";
import { supabase } from "@/lib/supabase";
import { colors, spacing, typography, layout } from "@/constants/theme";

// Log in to an existing account
export default function LogInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canContinue = email.trim() !== "" && password !== "";

  const handleLogIn = async () => {
    setSubmitting(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setSubmitting(false);

    if (error) {
      Alert.alert(
        "Couldn't log in",
        "Check your email and password and try again.",
      );
      return;
    }
    // UserContext notices the new login and loads the profile by itself.
    router.replace("/home");
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <TopAppBar title="Log in" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.description}>
              Log in to see your groups and sessions.
            </Text>
          </View>

          <View style={styles.fields}>
            <InputField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@email.com"
              inputProps={{
                autoCapitalize: "none",
                autoCorrect: false,
                keyboardType: "email-address",
                textContentType: "emailAddress",
              }}
            />
            <InputField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Your password"
              inputProps={{
                secureTextEntry: true,
                textContentType: "password",
              }}
            />
          </View>

          <View style={styles.spacer} />

          <View style={styles.actions}>
            <Button
              label="Log in"
              onPress={handleLogIn}
              disabled={!canContinue || submitting}
            />
            <Text style={styles.prompt}>
              New to Amicus?{" "}
              <Text
                style={styles.link}
                accessibilityRole="link"
                onPress={() => router.replace("/sign-up")}>
                Sign up
              </Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  flex: { flex: 1 },
  body: {
    flexGrow: 1,
    gap: spacing.xl,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  intro: { gap: spacing.sm },
  title: { ...typography.h2, color: colors.ink },
  description: { ...typography.bodySmall, color: colors.slate },
  fields: { gap: spacing.md },
  spacer: { flex: 1 },
  actions: { alignItems: "center", gap: spacing.md },
  prompt: { ...typography.caption, color: colors.slate, textAlign: "center" },
  link: {
    ...typography.caption,
    fontFamily: typography.button.fontFamily,
    color: colors.amicusBlue,
  },
});
