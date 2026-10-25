import React from "react";
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

type IconName = React.ComponentProps<typeof Ionicons>["name"];

interface ButtonProps {
  icon?: IconName;
  title?: string;
  onPress: () => void;
  color?: string;
  disabled?: boolean;
  accessibilityLabel?: string;
  variant?: "ghost" | "round" | "pill";
  style?: StyleProp<ViewStyle>;
}

/** Shared icon/text button used across the camera and preview screens. */
export default function Button({
  icon,
  title,
  onPress,
  color = "#f5f5f5",
  disabled,
  accessibilityLabel,
  variant = "ghost",
  style,
}: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      hitSlop={10}
      style={({ pressed }) => [
        styles.base,
        variant === "round" && styles.round,
        variant === "pill" && styles.pill,
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.6 },
        style,
      ]}
    >
      <View style={styles.row}>
        {icon && <Ionicons name={icon} size={variant === "pill" ? 20 : 26} color={color} />}
        {title ? <Text style={[styles.text, { color }, icon && { marginLeft: 8 }]}>{title}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center", minHeight: 44, minWidth: 44 },
  row: { flexDirection: "row", alignItems: "center" },
  round: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  pill: {
    paddingHorizontal: 22,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.14)",
  },
  text: { fontWeight: "600", fontSize: 16 },
});
