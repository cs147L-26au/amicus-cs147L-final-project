import { useEffect, useRef } from "react";
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Icon from "@/components/Icon";
import { colors, layout, radius, shadows, spacing, typography } from "@/constants/theme";

type JoinedNotificationProps = {
  groupName: string;
  firstSession: string; // e.g. "Nov 3, 7pm"
  onHide: () => void;
};

// How long the notification stays up before sliding away on its own.
const VISIBLE_MS = 4000;
// How far (in px) a swipe has to travel before letting go dismisses the card.
const SWIPE_DISTANCE = 60;

// "Joined notification" from Figma (S7 · Joined Group). It floats over the top of
// Group details right after the person taps "Join group". Tap it, or swipe it
// up / left / right, to hide it early.
export default function JoinedNotification({ groupName, firstSession, onHide }: JoinedNotificationProps) {
  // Start below the status bar / notch so the card isn't cut off.
  const insets = useSafeAreaInsets();
  const appear = useRef(new Animated.Value(0)).current; // 0 = hidden, 1 = shown
  const drag = useRef(new Animated.ValueXY()).current; // finger position while swiping
  const hidden = useRef(false);

  function finish() {
    if (hidden.current) return;
    hidden.current = true;
    onHide();
  }

  // Tap or timer: fade and slide up.
  function hide() {
    Animated.timing(appear, { toValue: 0, duration: 200, useNativeDriver: true }).start(finish);
  }

  // Swipe: keep moving in the direction of the swipe until it's off screen.
  function flyAway(dx: number, dy: number) {
    const toValue = Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx) * 500, y: 0 } : { x: 0, y: -200 };
    Animated.timing(drag, { toValue, duration: 180, useNativeDriver: true }).start(finish);
  }

  const panResponder = useRef(
    PanResponder.create({
      // Only take over once the finger actually moves, so a plain tap still works.
      // "Capture" lets the card take the touch from the Pressable inside it.
      onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 6 || Math.abs(g.dy) > 6,
      onPanResponderMove: (_, g) => {
        // Follow the finger sideways, and upward only (it can't be pulled down).
        drag.setValue({ x: g.dx, y: Math.min(g.dy, 0) });
      },
      onPanResponderRelease: (_, g) => {
        if (Math.abs(g.dx) > SWIPE_DISTANCE || g.dy < -SWIPE_DISTANCE / 2) {
          flyAway(g.dx, g.dy);
        } else {
          Animated.spring(drag, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(drag, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
      },
    })
  ).current;

  useEffect(() => {
    Animated.timing(appear, { toValue: 1, duration: 250, useNativeDriver: true }).start();
    const timer = setTimeout(hide, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, []); // runs once, when the notification appears

  const slideIn = appear.interpolate({ inputRange: [0, 1], outputRange: [-24, 0] });

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.wrap,
        {
          top: insets.top + spacing.sm,
          opacity: appear,
          transform: [{ translateX: drag.x }, { translateY: Animated.add(slideIn, drag.y) }],
        },
      ]}
    >
      <Pressable
        onPress={hide}
        accessibilityRole="alert"
        accessibilityLabel={`You joined ${groupName}! First session: ${firstSession}`}
        accessibilityHint="Tap or swipe to dismiss"
        style={styles.card}
      >
        <View style={styles.iconCircle}>
          <Icon name="check" size={22} color={colors.white} />
        </View>
        <View style={styles.text}>
          <Text style={styles.title}>You joined {groupName}!</Text>
          <Text style={styles.subtitle}>First session: {firstSession}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: layout.screenPadding,
    right: layout.screenPadding,
    zIndex: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    boxShadow: shadows.raised,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.success,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...typography.h4,
    color: colors.ink,
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.slate,
  },
});
