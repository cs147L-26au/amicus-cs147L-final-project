import { useEffect, useRef, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import Button from "@/components/Button";
import SelectField from "@/components/SelectField";
import { colors, radius, spacing, typography, layout } from "@/constants/theme";
import { loadCounties, loadStates, StateOption } from "@/lib/locations";

type MenuName = "state" | "county";

type ChangeLocationSheetProps = {
  visible: boolean;
  currentState: string | null;
  currentCounty: string | null;
  onClose: () => void;
  onSave: (state: string, county: string) => void;
};

// Bottom sheet on "Groups for you" for picking a new state and county.
export default function ChangeLocationSheet({
  visible,
  currentState,
  currentCounty,
  onClose,
  onSave,
}: ChangeLocationSheetProps) {
  const [selectedState, setSelectedState] = useState<string | null>(
    currentState,
  );
  const [county, setCounty] = useState<string | null>(currentCounty);
  const [openMenu, setOpenMenu] = useState<MenuName | null>(null);

  // Options come from the Census API (see src/lib/locations.ts).
  const [states, setStates] = useState<StateOption[]>([]);
  const [counties, setCounties] = useState<string[]>([]);
  const [statesLoading, setStatesLoading] = useState(true);
  const [countiesLoading, setCountiesLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  // Remembers the latest state picked, so a slow response for an old pick is ignored.
  const latestStateRef = useRef<string | null>(null);

  // stateList is passed in because right after loading, `states` isn't updated yet.
  const fetchCounties = async (stateName: string, stateList: StateOption[]) => {
    const match = stateList.find((s) => s.name === stateName);
    if (!match) {
      setCounties([]);
      return;
    }
    latestStateRef.current = stateName;
    setCountiesLoading(true);
    const result = await loadCounties(match.fips);
    if (latestStateRef.current !== stateName) return; // picked another state meanwhile
    setCounties(result.items);
    setOffline(result.offline);
    setCountiesLoading(false);
  };

  const fetchStatesAndCounties = async (stateName: string | null) => {
    setStatesLoading(true);
    const result = await loadStates();
    setStates(result.items);
    setOffline(result.offline);
    setStatesLoading(false);
    if (stateName) fetchCounties(stateName, result.items);
  };

  // Each time the sheet opens, start from the saved location.
  useEffect(() => {
    if (!visible) return;
    setSelectedState(currentState);
    setCounty(currentCounty);
    setOpenMenu(null);
    fetchStatesAndCounties(currentState);
  }, [visible]);

  const handleSelectState = (stateName: string) => {
    setOpenMenu(null);
    if (stateName === selectedState) return;
    setSelectedState(stateName);
    // A county from the old state no longer makes sense.
    setCounty(null);
    setCounties([]);
    fetchCounties(stateName, states);
  };

  const toggleMenu = (menu: MenuName) => {
    setOpenMenu((current) => (current === menu ? null : menu));
  };

  const changed = selectedState !== currentState || county !== currentCounty;
  const canSave = selectedState !== null && county !== null && changed;

  const handleSave = () => {
    if (!selectedState || !county) return;
    onSave(selectedState, county);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose} // Android back button
    >
      <View style={styles.backdrop}>
        {/* Tapping the dark area above the sheet closes it. */}
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="Close"
        />

        <View style={styles.sheet}>
          {/* Tapping anywhere outside an open menu closes the menu. */}
          {openMenu ? (
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setOpenMenu(null)}
              accessibilityLabel="Close menu"
            />
          ) : null}

          <View style={styles.handle} />

          <View style={styles.intro}>
            <Text style={styles.title}>Change your location</Text>
            <Text style={styles.description}>
              We'll show groups near this county. Only you can see it.
            </Text>
          </View>

          <View style={styles.fields}>
            <SelectField
              label="Which state are you in?"
              placeholder="Select a state"
              options={states.map((s) => s.name)}
              value={selectedState}
              open={openMenu === "state"}
              loading={statesLoading}
              onToggle={() => toggleMenu("state")}
              onSelect={handleSelectState}
            />
            <SelectField
              label="Which county?"
              placeholder={
                selectedState ? "Select a county" : "Pick a state first"
              }
              options={counties}
              value={county}
              open={openMenu === "county"}
              loading={countiesLoading}
              disabled={!selectedState}
              emptyText="We couldn't load counties for this state."
              onToggle={() => toggleMenu("county")}
              onSelect={(option) => {
                setCounty(option);
                setOpenMenu(null);
              }}
            />
          </View>

          {offline ? (
            <View style={styles.offlineNotice}>
              <Text style={styles.offlineText}>
                Showing a short list because we couldn't reach the internet.
              </Text>
              <Pressable
                onPress={() => fetchStatesAndCounties(selectedState)}
                accessibilityRole="button">
                <Text style={styles.retryText}>Try again</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Leaves room for the county menu to open downward. */}
          <View style={styles.spacer} />

          <View style={styles.buttons}>
            <Button label="Save" onPress={handleSave} disabled={!canSave} />
            <Button label="Cancel" variant="secondary" onPress={onClose} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(31, 36, 51, 0.4)", // colors.ink at 40%
  },
  sheet: {
    minHeight: "70%",
    gap: spacing.xl,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: 40, // clears the iPhone home bar
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.white,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
  },
  intro: {
    gap: spacing.sm,
  },
  title: {
    ...typography.h3,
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
  offlineNotice: {
    gap: spacing.xs,
  },
  offlineText: {
    ...typography.bodySmall,
    color: colors.slate,
  },
  retryText: {
    ...typography.bodySmall,
    color: colors.amicusBlue,
  },
  spacer: {
    flex: 1,
    minHeight: 24,
  },
  buttons: {
    gap: spacing.sm,
  },
});
