import { Pressable, StyleSheet, View } from "react-native";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import Icon, { IconName } from "@/components/Icon";
import { colors, radius, spacing } from "@/constants/theme";

// Which icon to show for each tab route in src/app/(tabs)/
const TAB_ICONS: Record<string, IconName> = {
  home: "home",
  search: "search",
  community: "community",
  profile: "profile",
};

// Bottom tab bar from Figma: four icons, with a light blue pill behind the active one.
export default function TabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  return (
    // On phones with a home bar, the safe area alone (minus the space already
    // inside each 48px tab) is enough room. Other phones get the 8px from Figma.
    <View style={[styles.bar, { paddingBottom: Math.max(spacing.sm, insets.bottom - spacing.md) }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const { options } = descriptors[route.key];

        const onPress = () => {
          const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={options.title ?? route.name}
            style={styles.tab}
          >
            {focused ? <View style={styles.highlight} /> : null}
            <Icon
              name={TAB_ICONS[route.name] ?? "home"}
              color={focused ? colors.amicusBlue : colors.slate}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
  },
  tab: {
    width: 72,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  highlight: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 56,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: colors.skyBlue,
    opacity: 0.3,
  },
});
