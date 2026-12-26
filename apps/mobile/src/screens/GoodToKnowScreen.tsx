import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getApplianceById, getTemplateById } from '@maintain/core';
import { ApplianceIllustration } from '../components/Illustrations';
import { useHousehold } from '../state/HouseholdContext';
import { COLORS, FONTS, formatInrRange } from '../theme/tokens';

interface GoodToKnowScreenProps {
  onShowMeHow: (taskId: string) => void;
}

export function GoodToKnowScreen({ onShowMeHow }: GoodToKnowScreenProps) {
  const { assets, tasks, dismissGoodToKnow } = useHousehold();
  const [cursor, setCursor] = useState(0);

  // Build unique list of Good-to-Know cards for the user's actual appliances
  const cards = useMemo(() => {
    const seenTemplates = new Set<string>();
    const list: Array<{
      taskId: string;
      assetNickname: string;
      illustrationKey: string;
      templateId: string;
    }> = [];

    for (const task of tasks) {
      const asset = assets.find((a) => a.id === task.assetId);
      if (!asset) continue;
      if (seenTemplates.has(task.templateId)) continue;
      const tpl = getTemplateById(task.templateId);
      if (!tpl) continue;
      seenTemplates.add(task.templateId);
      const appliance = getApplianceById(asset.applianceId);
      list.push({
        taskId: task.id,
        assetNickname: asset.nickname,
        illustrationKey:
          asset.variantId || appliance?.illustrationKey || 'washer',
        templateId: task.templateId,
      });
    }
    return list;
  }, [assets, tasks]);

  if (cards.length === 0) {
    return (
      <View style={[styles.root, { justifyContent: 'center', padding: 24 }]}>
        <Text style={styles.headline}>No appliances added yet.</Text>
      </View>
    );
  }

  const safeIdx = cursor % cards.length;
  const current = cards[safeIdx];
  const template = getTemplateById(current.templateId);

  if (!template) return null;

  const handleNotNow = () => {
    dismissGoodToKnow(current.taskId);
    setCursor((c) => (c + 1) % cards.length);
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <Text style={styles.kicker}>Good to know</Text>
        <Text style={styles.counter}>
          {safeIdx + 1} of {cards.length}
        </Text>
      </View>

      {/* Clean white rounded illustration card with part location caption inside (Image 6) */}
      <View style={styles.illustrationCard}>
        <ApplianceIllustration
          kind={current.illustrationKey}
          size={110}
          highlightCarePoint
        />
        <Text style={styles.partCaption}>{template.partLocationCaption}</Text>
      </View>

      {/* Warm Fraunces left-aligned fact headline */}
      <Text style={styles.headline}>{template.didYouKnowFact}</Text>

      {/* Consequence body paragraph */}
      <Text style={styles.bodyCopy}>{template.failureConsequence}</Text>

      {/* 2-row comparison table box (A technician vs Doing it yourself) */}
      <View style={styles.compareBox}>
        <View style={styles.compareRow}>
          <Text style={styles.compareLabel}>A technician</Text>
          <Text style={styles.compareCost}>
            {formatInrRange(
              template.repairCostMinInr,
              template.repairCostMaxInr
            )}
          </Text>
        </View>
        <View style={styles.compareRow}>
          <Text style={styles.compareLabel}>Doing it yourself</Text>
          <Text style={styles.compareDiy}>
            {template.estMinutes}{' '}
            {template.estMinutes === 1 ? 'minute' : 'minutes'}
          </Text>
        </View>
      </View>

      {/* Friendly side-by-side buttons: "Not now" + "Show me how" */}
      <View style={styles.buttonRow}>
        <Pressable
          accessibilityRole="button"
          onPress={handleNotNow}
          style={({ pressed }) => [
            styles.notNowBtn,
            pressed && { opacity: 0.8 },
          ]}
        >
          <Text style={styles.notNowText}>Not now</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => onShowMeHow(current.taskId)}
          style={({ pressed }) => [
            styles.showHowBtn,
            pressed && { opacity: 0.88 },
          ]}
        >
          <Text style={styles.showHowText}>Show me how</Text>
        </Pressable>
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
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 110,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  kicker: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: COLORS.terracotta,
  },
  counter: {
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.graphite,
    fontVariant: ['tabular-nums'],
  },
  illustrationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingVertical: 22,
    paddingHorizontal: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EAE4D7',
    marginBottom: 22,
  },
  partCaption: {
    marginTop: 14,
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.graphite,
    textAlign: 'center',
  },
  headline: {
    fontFamily: FONTS.display,
    fontSize: 25,
    lineHeight: 33,
    color: COLORS.ink,
    marginBottom: 12,
  },
  bodyCopy: {
    fontFamily: FONTS.body,
    fontSize: 17,
    lineHeight: 25,
    color: COLORS.graphite,
    marginBottom: 20,
  },
  compareBox: {
    backgroundColor: '#F1ECE1',
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 18,
    gap: 10,
    marginBottom: 20,
  },
  compareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  compareLabel: {
    fontFamily: FONTS.body,
    fontSize: 16,
    color: COLORS.graphite,
  },
  compareCost: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  compareDiy: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: COLORS.forest,
    fontVariant: ['tabular-nums'],
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  notNowBtn: {
    flex: 0.38,
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#E5DFD2',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  notNowText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: COLORS.ink,
  },
  showHowBtn: {
    flex: 0.62,
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  showHowText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: '#FFFDF9',
  },
});
