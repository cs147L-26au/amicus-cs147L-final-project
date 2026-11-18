import { StyleSheet, TextInput, View } from "react-native";
import Icon from "@/components/Icon";
import { colors, radius, spacing, typography } from "@/constants/theme";

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

export default function SearchBar({ value, onChangeText, placeholder = "Search groups" }: SearchBarProps) {
  return (
    <View style={styles.bar}>
      <Icon name="search" size={20} color={colors.slate} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.slate}
        accessibilityLabel={placeholder}
        returnKeyType="search"
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    backgroundColor: colors.cloud,
  },
  input: {
    ...typography.bodySmall,
    flex: 1,
    height: "100%",
    paddingVertical: 0,
    color: colors.ink,
  },
});
