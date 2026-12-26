import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { WEEKDAY_NAMES, WEEKDAY_SHORT } from '@maintain/core';
import { PillButton } from '../components/PillButton';
import { COLORS, FONTS, RADII } from '../theme/tokens';

interface MaintenanceDaySetupScreenProps {
  initialWeekday?: number;
  onFinish: (weekday: number, smartBatch: boolean) => void;
}

export function MaintenanceDaySetupScreen({
  initialWeekday = 0,
  onFinish,
}: MaintenanceDaySetupScreenProps) {
  const [weekday, setWeekday] = useState(initialWeekday);
  const [smartBatch, setSmartBatch] = useState(true);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.kicker}>SMART SCHEDULE</Text>
      <Text style={styles.title}>Pick one day for small home jobs</Text>
      <Text style={styles.subtitle}>
        Instead of nagging you on random weekdays, we group nearby 3–5 minute
        checks onto one calm day.
      </Text>

      <View style={styles.presetStack}>
        {[
          {
            day: 0,
            title: 'Sunday morning',
            hint: 'Recommended · quiet weekend 10-minute check',
          },
          {
            day: 6,
            title: 'Saturday morning',
            hint: 'Get everything out of the way before Sunday',
          },
        ].map((opt) => {
          const active = weekday === opt.day;
          return (
            <Pressable
              key={opt.day}
              accessibilityRole="button"
              onPress={() => setWeekday(opt.day)}
              style={[styles.presetCard, active && styles.presetCardActive]}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.presetTitle}>{opt.title}</Text>
                <Text style={styles.presetHint}>{opt.hint}</Text>
              </View>
              <View style={[styles.radio, active && styles.radioActive]}>
                {active && <Text style={styles.radioTick}>✓</Text>}
              </View>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.orLabel}>Or pick any day of the week:</Text>
      <View style={styles.dayRow}>
        {WEEKDAY_SHORT.map((short, idx) => {
          const active = weekday === idx;
          return (
            <Pressable
              key={short}
              accessibilityRole="button"
              onPress={() => setWeekday(idx)}
              style={[styles.dayChip, active && styles.dayChipActive]}
            >
              <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>
                {short}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => setSmartBatch((v) => !v)}
        style={[styles.batchCard, smartBatch && styles.batchCardActive]}
      >
        <Text style={styles.batchTitle}>
          {smartBatch ? '✓ ' : ''}Smart-group nearby jobs onto{' '}
          {WEEKDAY_NAMES[weekday]}s
        </Text>
        <Text style={styles.batchSub}>
          Automatically clusters due-soon tasks together and caps each session
          around ~20 minutes.
        </Text>
      </Pressable>

      <PillButton
        label={`Set ${WEEKDAY_NAMES[weekday]} & Open My Home →`}
        onPress={() => onFinish(weekday, smartBatch)}
        tone="sage"
        style={{ marginTop: 24, backgroundColor: COLORS.forest }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.paper,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 48,
  },
  kicker: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    letterSpacing: 1,
    color: COLORS.forest,
    marginBottom: 6,
  },
  title: {
    fontFamily: FONTS.display,
    fontSize: 29,
    lineHeight: 36,
    color: COLORS.ink,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 18,
    lineHeight: 26,
    color: COLORS.graphite,
    marginBottom: 22,
  },
  presetStack: {
    gap: 12,
    marginBottom: 20,
  },
  presetCard: {
    backgroundColor: COLORS.sheet,
    borderRadius: 22,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderColor: COLORS.stone,
  },
  presetCardActive: {
    borderColor: COLORS.forest,
    backgroundColor: COLORS.forestWash,
  },
  presetTitle: {
    fontFamily: FONTS.displayMedium,
    fontSize: 20,
    color: COLORS.ink,
    marginBottom: 4,
  },
  presetHint: {
    fontFamily: FONTS.body,
    fontSize: 16,
    color: COLORS.graphite,
  },
  radio: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: COLORS.stone,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.sheet,
  },
  radioActive: {
    borderColor: COLORS.forest,
    backgroundColor: COLORS.forest,
  },
  radioTick: {
    color: '#FFFDF9',
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
  },
  orLabel: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: COLORS.graphite,
    marginBottom: 10,
  },
  dayRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.card,
    minWidth: 52,
    alignItems: 'center',
  },
  dayChipActive: {
    backgroundColor: COLORS.ink,
  },
  dayChipText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: COLORS.ink,
  },
  dayChipTextActive: {
    color: COLORS.paper,
  },
  batchCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  batchCardActive: {
    backgroundColor: COLORS.sageWash,
    borderColor: COLORS.sage,
  },
  batchTitle: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: COLORS.ink,
    marginBottom: 4,
  },
  batchSub: {
    fontFamily: FONTS.body,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.graphite,
  },
});
