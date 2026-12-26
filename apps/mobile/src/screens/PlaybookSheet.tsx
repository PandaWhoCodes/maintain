import React from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  buildYoutubeSearchUrl,
  getApplianceById,
  getTemplateById,
} from '@maintain/core';
import {
  ApplianceIllustration,
  YoutubeIcon,
} from '../components/Illustrations';
import { PillButton } from '../components/PillButton';
import { useHousehold } from '../state/HouseholdContext';
import { COLORS, FONTS, formatInrRange } from '../theme/tokens';

interface PlaybookSheetProps {
  taskId: string;
  onClose: () => void;
}

/**
 * Concise single-screen action & YouTube video guide sheet.
 * Replaces multi-step text todos with what actually helps: where the part sits,
 * the 1 watch-out tip, and a 1-tap tailored YouTube video search.
 */
export function PlaybookSheet({ taskId, onClose }: PlaybookSheetProps) {
  const { tasks, assets, completeTask } = useHousehold();

  const task = tasks.find((t) => t.id === taskId);
  const asset = task ? assets.find((a) => a.id === task.assetId) : undefined;
  const template = task ? getTemplateById(task.templateId) : undefined;
  const appliance = asset ? getApplianceById(asset.applianceId) : undefined;

  if (!task || !asset || !template) {
    return (
      <View style={[styles.root, { padding: 20 }]}>
        <PillButton label="← Close" onPress={onClose} tone="soft" compact />
      </View>
    );
  }

  const youtubeUrl = buildYoutubeSearchUrl(asset, template);

  const handleMarkDone = () => {
    completeTask(task.id);
    onClose();
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBar}>
        <PillButton label="← Back" onPress={onClose} tone="soft" compact />
        <Text style={styles.timePill}>About {template.estMinutes} mins</Text>
      </View>

      <Text style={styles.assetLabel}>{asset.nickname}</Text>
      <Text style={styles.taskTitle}>{template.title}</Text>

      <View style={styles.artCard}>
        <ApplianceIllustration
          kind={asset.variantId || appliance?.illustrationKey || 'washer'}
          size={98}
          highlightCarePoint
        />
        <Text style={styles.partCaption}>{template.partLocationCaption}</Text>
      </View>

      {/* Primary Action: Watch a real video on YouTube */}
      <Pressable
        accessibilityRole="button"
        onPress={() => void Linking.openURL(youtubeUrl)}
        style={({ pressed }) => [
          styles.youtubePrimaryBtn,
          pressed && { opacity: 0.88 },
        ]}
      >
        <YoutubeIcon color="#FFFDF9" size={22} />
        <Text style={styles.youtubePrimaryText}>
          Watch {asset.nickname} video on YouTube
        </Text>
      </Pressable>

      {template.watchOutTip && (
        <View style={styles.cautionBox}>
          <Text style={styles.cautionTitle}>One thing to watch out for</Text>
          <Text style={styles.cautionBody}>{template.watchOutTip}</Text>
        </View>
      )}

      <View style={styles.metaCard}>
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>Handy to grab</Text>
          <Text style={styles.metaVal}>
            {template.toolsNeeded.join(', ')}
          </Text>
        </View>
        {!!asset.notes && (
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Saved supply</Text>
            <Text style={[styles.metaVal, { color: COLORS.forest }]}>
              {asset.notes}
            </Text>
          </View>
        )}
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>A technician charges</Text>
          <Text style={styles.metaVal}>
            {formatInrRange(
              template.repairCostMinInr,
              template.repairCostMaxInr
            )}
          </Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={handleMarkDone}
        style={({ pressed }) => [
          styles.markDoneBtn,
          pressed && { opacity: 0.88 },
        ]}
      >
        <Text style={styles.markDoneText}>✓ Mark as done</Text>
      </Pressable>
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
    paddingTop: 18,
    paddingBottom: 44,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  timePill: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.forest,
    backgroundColor: COLORS.forestWash,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 9999,
  },
  assetLabel: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: COLORS.graphite,
    marginBottom: 4,
  },
  taskTitle: {
    fontFamily: FONTS.display,
    fontSize: 26,
    lineHeight: 33,
    color: COLORS.ink,
    marginBottom: 16,
  },
  artCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EAE4D7',
    marginBottom: 16,
  },
  partCaption: {
    marginTop: 12,
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.graphite,
    textAlign: 'center',
  },
  youtubePrimaryBtn: {
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: COLORS.ink,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 18,
    marginBottom: 16,
  },
  youtubePrimaryText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: '#FFFDF9',
  },
  cautionBox: {
    backgroundColor: COLORS.ochreWash,
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
  },
  cautionTitle: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.ochre,
    marginBottom: 4,
  },
  cautionBody: {
    fontFamily: FONTS.body,
    fontSize: 16,
    lineHeight: 23,
    color: COLORS.ink,
  },
  metaCard: {
    backgroundColor: '#F1ECE1',
    borderRadius: 18,
    padding: 16,
    gap: 10,
    marginBottom: 18,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  metaLabel: {
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.graphite,
  },
  metaVal: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.ink,
  },
  markDoneBtn: {
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markDoneText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 18,
    color: '#FFFDF9',
  },
});
