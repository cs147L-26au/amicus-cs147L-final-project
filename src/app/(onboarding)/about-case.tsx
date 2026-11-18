import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Button from "@/components/Button";
import SelectField from "@/components/SelectField";
import TopAppBar from "@/components/TopAppBar";
import { useUser } from "@/context/UserContext";
import { CASE_TYPES, COUNTIES, STATES } from "@/data/caseOptions";
import { colors, spacing, typography, layout } from "@/constants/theme";

type MenuName = "state" | "county" | "caseType";

// S3 / S4 · Tell us about your case (step 2 of 2)
export default function AboutCaseScreen() {
  const { setCaseInfo } = useUser();
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [county, setCounty] = useState<string | null>(null);
  const [caseType, setCaseType] = useState<string | null>(null);
  // Only one dropdown can be open at a time, so the screen tracks which one.
  const [openMenu, setOpenMenu] = useState<MenuName | null>(null);

  const toggleMenu = (menu: MenuName) => {
    setOpenMenu((current) => (current === menu ? null : menu));
  };

  const canContinue = selectedState !== null && county !== null && caseType !== null;

  const handleFindGroups = () => {
    if (!selectedState || !county || !caseType) return;
    setCaseInfo({ state: selectedState, county, caseType });
    // Replace the sign-up screens so Back doesn't return to them.
    router.replace("/search");
  };

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <TopAppBar title="Sign up" />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        {/* Tapping anywhere outside an open menu closes it. */}
        {openMenu ? (
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setOpenMenu(null)}
            accessibilityLabel="Close menu"
          />
        ) : null}

        <View style={styles.intro}>
          <Text style={styles.eyebrow}>Step 2 of 2</Text>
          <Text style={styles.title}>Tell us about your case</Text>
          <Text style={styles.description}>
            We will match you with groups nearby. Only you can see these answers.
          </Text>
        </View>

        <View style={styles.fields}>
          <SelectField
            label="Which state are you in?"
            placeholder="Select a state"
            options={STATES}
            value={selectedState}
            open={openMenu === "state"}
            onToggle={() => toggleMenu("state")}
            onSelect={(option) => {
              setSelectedState(option);
              setOpenMenu(null);
            }}
          />
          <SelectField
            label="Which county?"
            placeholder="Select a county"
            options={COUNTIES}
            value={county}
            open={openMenu === "county"}
            onToggle={() => toggleMenu("county")}
            onSelect={(option) => {
              setCounty(option);
              setOpenMenu(null);
            }}
          />
          <SelectField
            label="What kind of case is it?"
            placeholder="Select a case type"
            options={CASE_TYPES}
            value={caseType}
            open={openMenu === "caseType"}
            onToggle={() => toggleMenu("caseType")}
            onSelect={(option) => {
              setCaseType(option);
              setOpenMenu(null);
            }}
          />
        </View>

        <View style={styles.spacer} />

        <Button label="Find my groups" onPress={handleFindGroups} disabled={!canContinue} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.white,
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
    gap: spacing.lg,
    zIndex: 1,
  },
  spacer: {
    flex: 1,
    minHeight: 24,
  },
});
