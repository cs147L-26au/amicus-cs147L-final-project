import { Stack } from "expo-router";
import { colors } from "@/constants/theme";

// Home and the screens opened from it (group page, chat, channel info). They sit inside the Home
// tab, so the tab bar stays visible, as in Figma.

// Home is the "anchor" of this stack: screens opened from outside the Home tab
// with { withAnchor: true } (Join group -> Home tab) get Home underneath them,
// so their back button returns to Home.
export const unstable_settings = {
  initialRouteName: "index",
};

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
