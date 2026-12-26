import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import type { HealthBand } from '@maintain/core';
import { bandPalette, COLORS, FONTS } from '../theme/tokens';

interface HealthRingProps {
  score: number;
  band: HealthBand;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
}

export function HealthRing({
  score,
  band,
  size = 164,
  strokeWidth = 14,
  showLabel = true,
}: HealthRingProps) {
  const palette = bandPalette(band);
  const clamped = Math.max(0, Math.min(100, score));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = circumference * (1 - clamped / 100);

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={COLORS.stone}
          strokeWidth={strokeWidth}
          fill="none"
          opacity={0.55}
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={palette.fg}
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={progress}
          strokeLinecap="round"
          fill="none"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.center}>
        <Text
          style={[
            styles.scoreText,
            { fontSize: size >= 120 ? 40 : 18, color: COLORS.ink },
          ]}
        >
          {clamped}
        </Text>
        {showLabel && (
          <View style={[styles.badge, { backgroundColor: palette.wash }]}>
            <Text style={[styles.badgeText, { color: palette.fg }]}>
              {palette.label}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    fontFamily: FONTS.display,
    fontVariant: ['tabular-nums'],
  },
  badge: {
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  badgeText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
  },
});
