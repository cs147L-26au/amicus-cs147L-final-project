import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { colors, radius, spacing, typography } from "@/constants/theme";

type InputFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  helper?: string;
  // Extra TextInput props, e.g. secureTextEntry or keyboardType
  inputProps?: TextInputProps;
};

// Labeled text box from Figma (Input Field component).
// The parent screen owns the value, as in lecture 4b (lifting state up).
export default function InputField({
  label,
  value,
  onChangeText,
  placeholder,
  helper,
  inputProps,
}: InputFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.slate}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel={label}
        style={[styles.field, focused && styles.fieldFocused]}
        {...inputProps}
      />
      {helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: spacing.xs,
  },
  label: {
    ...typography.inputLabel,
    color: colors.ink,
  },
  field: {
    ...typography.bodySmall,
    height: 44,
    paddingHorizontal: spacing.lg,
    paddingVertical: 0,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    color: colors.ink,
  },
  fieldFocused: {
    borderColor: colors.amicusBlue,
  },
  helper: {
    ...typography.caption,
    color: colors.slate,
  },
});
