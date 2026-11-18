import { Stack } from "expo-router";
import { colors } from "@/constants/theme";

// Sign-up steps: create account, then tell us about your case.
export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.white },
      }}
    />
  );
}
