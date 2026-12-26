import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { getApplianceById, getVariantsForAppliance } from '@maintain/core';
import { ApplianceIllustration } from '../components/Illustrations';
import { PillButton } from '../components/PillButton';
import { COLORS, FONTS, RADII } from '../theme/tokens';

interface VariantPickerScreenProps {
  applianceIds: string[];
  onBack: () => void;
  onComplete: (variantByAppliance: Record<string, string>) => void;
}

export function VariantPickerScreen({
  applianceIds,
  onBack,
  onComplete,
}: VariantPickerScreenProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [chosen, setChosen] = useState<Record<string, string>>({});

  const currentApplianceId = applianceIds[stepIndex];
  const appliance = getApplianceById(currentApplianceId);
  const variants = getVariantsForAppliance(currentApplianceId);

  const handleSelect = (variantId: string) => {
    const nextChosen = { ...chosen, [currentApplianceId]: variantId };
    setChosen(nextChosen);
    if (stepIndex + 1 < applianceIds.length) {
      setStepIndex(stepIndex + 1);
    } else {
      onComplete(nextChosen);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1);
    else onBack();
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topRow}>
        <PillButton label="← Back" onPress={handleBack} tone="soft" compact />
        <Text style={styles.stepLabel}>
          {stepIndex + 1} of {applianceIds.length}
        </Text>
      </View>

      <Text style={styles.kicker}>ONE QUICK DETAIL</Text>
      <Text style={styles.title}>
        Which kind of {appliance?.name.toLowerCase()} do you have?
      </Text>
      <Text style={styles.subtitle}>
        Upkeep differs by type—tap the one that looks like yours.
      </Text>

      {/* Side-by-side illustrated 2-choice variant tiles per design.md & screens.md */}
      <View style={styles.sideBySide}>
        {variants.map((variant) => {
          const isSelected = chosen[currentApplianceId] === variant.id;
          return (
            <Pressable
              key={variant.id}
              onPress={() => handleSelect(variant.id)}
              style={({ pressed }) => [
                styles.card,
                isSelected && styles.cardSelected,
                pressed && { transform: [{ scale: 0.985 }] },
              ]}
            >
              <View style={styles.artWrap}>
                <ApplianceIllustration
                  kind={variant.illustrationKey}
                  size={104}
                  highlightCarePoint
                />
              </View>
              <Text style={styles.cardTitle}>{variant.name}</Text>
              <Text style={styles.cardHint}>{variant.shortHint}</Text>
            </Pressable>
          );
        })}
      </View>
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
    paddingTop: 20,
    paddingBottom: 40,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  stepLabel: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: COLORS.graphite,
    fontVariant: ['tabular-nums'],
  },
  kicker: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    letterSpacing: 1,
    color: COLORS.slate,
    marginBottom: 6,
  },
  title: {
    fontFamily: FONTS.display,
    fontSize: 28,
    lineHeight: 35,
    color: COLORS.ink,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 18,
    lineHeight: 26,
    color: COLORS.graphite,
    marginBottom: 24,
  },
  sideBySide: {
    flexDirection: 'row',
    gap: 14,
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.sheet,
    borderRadius: RADII.card,
    paddingVertical: 22,
    paddingHorizontal: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.stone,
    minHeight: 256,
  },
  cardSelected: {
    borderColor: COLORS.sage,
    backgroundColor: COLORS.sageWash,
  },
  artWrap: {
    width: '100%',
    height: 120,
    borderRadius: 22,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontFamily: FONTS.display,
    fontSize: 21,
    color: COLORS.ink,
    textAlign: 'center',
    marginBottom: 6,
  },
  cardHint: {
    fontFamily: FONTS.body,
    fontSize: 16,
    lineHeight: 22,
    color: COLORS.graphite,
    textAlign: 'center',
  },
});
