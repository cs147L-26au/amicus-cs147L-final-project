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
import { useUser } from "@/context/UserContext";
import { colors, spacing, typography, layout } from "@/constants/theme";
import { supabase } from "@/lib/supabase";

// S2 · Create account (step 1 of 2)
export default function SignUpScreen() {
  const { setUsername } = useUser();
  const [username, setUsernameInput] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Next turns blue once all three boxes have something in them.
  const canContinue =
    username.trim() !== "" && email.trim() !== "" && password !== "";

  const [submitting, setSubmitting] = useState(false);

  const handleNext = async () => {
    setSubmitting(true);
    const { error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      // The database trigger from step 1.5 copies this into the profiles table.
      options: { data: { username: username.trim() } },
    });
    setSubmitting(false);

    if (error) {
      const message = error.message.includes("Database error")
        ? "That username is taken. Try another one."
        : error.message;
      Alert.alert("Couldn't create your account", message);
      return;
    }

    setUsername(username.trim());
    router.push("/about-case");
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <TopAppBar title="Sign up" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <Text style={styles.eyebrow}>Step 1 of 2</Text>
            <Text style={styles.title}>Create your account</Text>
            <Text style={styles.description}>
              Use a nickname if you would like to stay anonymous. Other members
              only see your username.
            </Text>
          </View>

          <View style={styles.fields}>
            <InputField
              label="Username"
              value={username}
              onChangeText={setUsernameInput}
              placeholder="e.g. flower64"
              helper="This is the only name other members will see."
              inputProps={{
                autoCapitalize: "none",
                autoCorrect: false,
                textContentType: "username",
              }}
            />
            <InputField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@email.com"
              helper="We will send group updates here."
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
              placeholder="At least 8 characters"
              helper="Use a mix of letters and numbers."
              inputProps={{
                secureTextEntry: true,
                textContentType: "newPassword",
              }}
            />
          </View>

          <View style={styles.spacer} />

          <View style={styles.actions}>
            <Button
              label="Next"
              onPress={handleNext}
              disabled={!canContinue || submitting}
            />
            <Text style={styles.loginPrompt}>
              Already have an account?{" "}
              <Text
                style={styles.loginLink}
                accessibilityRole="link"
                onPress={() => router.push("/log-in")}>
                Log in
              </Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
  },
  flex: {
    flex: 1,
  },
  body: {
    flexGrow: 1,
    gap: spacing.xl,
    paddingHorizontal: layout.screenPadding,
    paddingVertical: spacing.lg,
  },
  intro: {
    gap: spacing.sm,
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.amicusBlue,
  },
  title: {
    ...typography.h2,
    color: colors.ink,
  },
  description: {
    ...typography.bodySmall,
    color: colors.slate,
  },
  fields: {
    gap: spacing.md,
  },
  spacer: {
    flex: 1,
  },
  actions: {
    alignItems: "center",
    gap: spacing.md,
  },
  loginPrompt: {
    ...typography.caption,
    color: colors.slate,
    textAlign: "center",
  },
  loginLink: {
    ...typography.caption,
    fontFamily: typography.button.fontFamily,
    color: colors.amicusBlue,
  },
});
