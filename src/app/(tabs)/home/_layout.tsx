import { Stack } from "expo-router";
import { colors } from "@/constants/theme";

// Home and the screens opened from it (group chat). They sit inside the Home
// tab, so the tab bar stays visible, as in Figma.
export default function HomeLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.white },
      }}
    />
  );
}
