import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { COLORS, FONTS, RADII } from '../theme/tokens';

type Tone = 'ink' | 'sage' | 'terracotta' | 'soft' | 'outline';

interface PillButtonProps {
  label: string;
  onPress: () => void;
  tone?: Tone;
  disabled?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

const TONE_MAP: Record<Tone, { bg: string; fg: string; border?: string }> = {
  ink: { bg: COLORS.ink, fg: COLORS.paper },
  sage: { bg: COLORS.sage, fg: '#FFFDF9' },
  terracotta: { bg: COLORS.terracotta, fg: '#FFFDF9' },
  soft: { bg: COLORS.card, fg: COLORS.ink },
  outline: { bg: COLORS.sheet, fg: COLORS.ink, border: COLORS.stone },
};

export function PillButton({
  label,
  onPress,
  tone = 'ink',
  disabled = false,
  compact = false,
  style,
}: PillButtonProps) {
  const palette = TONE_MAP[tone];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compact : styles.regular,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border ?? 'transparent',
          borderWidth: palette.border ? 1.5 : 0,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
          transform: [{ scale: pressed ? 0.985 : 1 }],
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.label,
          compact && styles.labelCompact,
          { color: palette.fg },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  regular: {
    minHeight: 56,
    paddingVertical: 14,
  },
  compact: {
    minHeight: 48,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  label: {
    fontFamily: FONTS.bodyBold,
    fontSize: 18,
    textAlign: 'center',
  },
  labelCompact: {
    fontSize: 16,
  },
});
