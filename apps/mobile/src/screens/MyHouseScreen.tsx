import React, { useEffect, useMemo, useState } from 'react';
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
  describeAssetNextStep,
  getApplianceById,
  getTemplateById,
  humanCountThings,
} from '@maintain/core';
import { HealthRing } from '../components/HealthRing';
import {
  ApplianceIllustration,
  YoutubeIcon,
} from '../components/Illustrations';
import { PillButton } from '../components/PillButton';
import { useHousehold } from '../state/HouseholdContext';
import {
  bandPalette,
  COLORS,
  FONTS,
  RADII,
  relativeAgeLabel,
} from '../theme/tokens';

interface MyHouseScreenProps {
  selectedAssetId: string | null;
  onSelectAsset: (assetId: string | null) => void;
  onAddMoreItems: () => void;
  onOpenJobDetail: (taskId: string) => void;
  onOpenWarranties: (assetId?: string) => void;
}

const NICKNAME_PRESETS: Record<string, string[]> = {
  washer: ['Bosch washer', 'Washing machine', 'Utility washer'],
  vacuum: ['Dyson vacuum', 'Cordless vacuum'],
  ac: ['Bedroom AC', 'Living room AC', 'Study AC'],
  air_purifier: ['Bedroom air purifier', 'Living room air purifier', 'Air purifier'],
  laptop: ['15" MacBook Pro', '13" MacBook Pro', 'Work laptop'],
  scooty: ['Scooty', 'Activa', 'Commuter scooty'],
  car: ['Car', 'Family car'],
  tv: ['Living room TV', 'Bedroom TV'],
  phone: ['Primary phone', 'Secondary phone'],
  purifier: ['Kitchen RO purifier', 'Water purifier'],
  fridge: ['Kitchen fridge', 'Refrigerator'],
  geyser: ['Bathroom geyser', 'Guest bath geyser'],
};

const SUPPLY_PRESETS: Record<string, string[]> = {
  washer: ['Bosch Descaler', 'Liquid Detergent'],
  vacuum: ['Cold Water Rinse Only (24h Dry)'],
  ac: ['Indoor Mesh Filter · 6-Mo Drain Flush'],
  air_purifier: ['True HEPA H13 Cartridge · Do Not Wash HEPA'],
  scooty: ['10W-30 Scooter Oil (800ml)', 'Front 22 / Rear 33 PSI'],
  car: ['32–35 PSI Tires', 'Synthetic Engine Oil'],
  purifier: ['10-inch Spun Pre-Filter Candle'],
  laptop: ['Dry Microfiber Cloth + Soft Brush'],
};

export function MyHouseScreen({
  selectedAssetId,
  onSelectAsset,
  onAddMoreItems,
  onOpenJobDetail,
  onOpenWarranties,
}: MyHouseScreenProps) {
  const {
    assets,
    tasks,
    warranties,
    assetHealthMap,
    scoredTasks,
    scheduledJobs,
    bumpAssetUsage,
    updateAssetDetails,
    completeTask,
    removeAsset,
  } = useHousehold();
  const [editingNickname, setEditingNickname] = useState(false);

  const selectedAsset = useMemo(
    () =>
      selectedAssetId
        ? assets.find((a) => a.id === selectedAssetId) ?? null
        : null,
    [assets, selectedAssetId]
  );

  useEffect(() => {
    if (selectedAssetId && !selectedAsset) {
      onSelectAsset(null);
    }
    setEditingNickname(false);
  }, [selectedAssetId, selectedAsset, onSelectAsset]);

  // Item Detail View (1 level deep)
  if (selectedAsset) {
    const asset = selectedAsset;
    const appliance = getApplianceById(asset.applianceId);
    const health = assetHealthMap[asset.id] ?? {
      score: 100,
      band: 'healthy' as const,
    };
    const assetTasks = tasks.filter((t) => t.assetId === asset.id);
    const warranty = warranties.find((w) => w.assetId === asset.id);
    const warrantyDaysLeft = warranty
      ? Math.ceil((warranty.expiresAt - Date.now()) / 86_400_000)
      : null;

    const namePresets = NICKNAME_PRESETS[asset.applianceId] ?? [asset.nickname];
    const supplyPresets = SUPPLY_PRESETS[asset.applianceId] ?? [];

    return (
      <ScrollView
        style={styles.root}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.detailTop}>
          <PillButton
            label="← My home"
            onPress={() => onSelectAsset(null)}
            tone="soft"
            compact
          />
        </View>

        <View style={styles.detailHero}>
          <ApplianceIllustration
            kind={asset.variantId || appliance?.illustrationKey || 'washer'}
            size={76}
            highlightCarePoint
          />
          <View style={styles.detailHeroMeta}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setEditingNickname((v) => !v)}
              style={styles.nicknameRow}
            >
              <Text style={styles.detailTitle}>{asset.nickname}</Text>
              <Text style={styles.renameHint}>
                {editingNickname ? 'Close' : 'Switch label'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => onOpenWarranties(asset.id)}
              style={styles.warrantyBadge}
            >
              <Text style={styles.warrantyBadgeText}>
                {warrantyDaysLeft !== null
                  ? warrantyDaysLeft > 0
                    ? `Warranty: ${warrantyDaysLeft}d left`
                    : 'Warranty ended'
                  : '+ Add warranty bill'}
              </Text>
            </Pressable>
          </View>
          <HealthRing
            score={health.score}
            band={health.band}
            size={68}
            strokeWidth={7}
            showLabel={false}
          />
        </View>

        {editingNickname && (
          <View style={styles.presetCard}>
            <Text style={styles.presetTitle}>Tap a label (no typing):</Text>
            <View style={styles.presetWrap}>
              {namePresets.map((preset) => {
                const active = asset.nickname === preset;
                return (
                  <Pressable
                    key={preset}
                    accessibilityRole="button"
                    onPress={() => {
                      updateAssetDetails(asset.id, { nickname: preset });
                      setEditingNickname(false);
                    }}
                    style={[
                      styles.presetPill,
                      active && styles.presetPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        active && styles.presetTextActive,
                      ]}
                    >
                      {preset}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {appliance?.tracksMileage && (
          <View style={styles.mileageCard}>
            <Text style={styles.mileageTitle}>
              Distance logged: {asset.currentUsageUnits.toLocaleString('en-IN')}{' '}
              km
            </Text>
            <Text style={styles.mileageSub}>
              Tap to add rough distance without typing:
            </Text>
            <View style={styles.mileageRow}>
              {[250, 500, 1000].map((km) => (
                <PillButton
                  key={km}
                  label={`+${km} km`}
                  onPress={() => bumpAssetUsage(asset.id, km)}
                  tone="soft"
                  compact
                  style={styles.mileagePill}
                />
              ))}
            </View>
          </View>
        )}

        <Text style={styles.sectionTitle}>Routine care</Text>
        <View style={styles.taskList}>
          {assetTasks.map((task) => {
            const tpl = getTemplateById(task.templateId);
            if (!tpl) return null;
            const scored = scoredTasks.find((s) => s.taskId === task.id);
            const palette = bandPalette(scored?.band ?? 'healthy');

            return (
              <View key={task.id} style={styles.taskCard}>
                <View style={styles.taskHeader}>
                  <View
                    style={[styles.statusChip, { backgroundColor: palette.wash }]}
                  >
                    <Text style={[styles.statusText, { color: palette.fg }]}>
                      {palette.label}
                    </Text>
                  </View>
                  <Text style={styles.lastDone}>
                    {relativeAgeLabel(task.lastCompletedAt)}
                  </Text>
                </View>

                <Pressable
                  accessibilityRole="button"
                  onPress={() => onOpenJobDetail(task.id)}
                >
                  <Text style={styles.taskTitle}>{tpl.title}</Text>
                  <Text style={styles.taskSub}>
                    {tpl.howOftenLabel} · {tpl.estMinutes} mins
                  </Text>
                </Pressable>

                <View style={styles.taskBtns}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      void Linking.openURL(buildYoutubeSearchUrl(asset, tpl))
                    }
                    style={styles.ytBtn}
                  >
                    <YoutubeIcon color={COLORS.ink} size={18} />
                    <Text style={styles.ytBtnText}>YouTube</Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => completeTask(task.id)}
                    style={styles.doneBtn}
                  >
                    <Text style={styles.doneBtnText}>✓ Mark done</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>

        {supplyPresets.length > 0 && (
          <View style={styles.supplySection}>
            <Text style={styles.sectionTitle}>Saved part / supply note</Text>
            <View style={styles.presetWrap}>
              {supplyPresets.map((sp) => {
                const pinned = asset.notes === sp;
                return (
                  <Pressable
                    key={sp}
                    accessibilityRole="button"
                    onPress={() =>
                      updateAssetDetails(asset.id, {
                        notes: pinned ? '' : sp,
                      })
                    }
                    style={[
                      styles.presetPill,
                      pinned && styles.supplyPillPinned,
                    ]}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        pinned && { color: COLORS.forest },
                      ]}
                    >
                      {pinned ? `✓ ${sp}` : `+ ${sp}`}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        <View style={styles.removeRow}>
          <PillButton
            label="Remove from My home"
            onPress={() => {
              removeAsset(asset.id);
              onSelectAsset(null);
            }}
            tone="outline"
            compact
          />
        </View>
      </ScrollView>
    );
  }

  // Main "My home" Grouped List View (Matching Image 5 mock)
  const sortedAssets = [...assets].sort((a, b) => {
    const sa = assetHealthMap[a.id]?.score ?? 100;
    const sb = assetHealthMap[b.id]?.score ?? 100;
    return sa - sb;
  });

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <Text style={styles.heading}>My home</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => onOpenWarranties()}
          style={styles.warrantiesHeaderPill}
        >
          <Text style={styles.warrantiesHeaderText}>
            Warranties ({warranties.length})
          </Text>
        </Pressable>
      </View>

      <Text style={styles.subheading}>{humanCountThings(assets.length)}</Text>

      {/* Clean single grouped list container card */}
      <View style={styles.listContainer}>
        {sortedAssets.map((asset, index) => {
          const appliance = getApplianceById(asset.applianceId);
          const nextStep = describeAssetNextStep({
            assetId: asset.id,
            scheduledJobs,
          });

          return (
            <Pressable
              key={asset.id}
              accessibilityRole="button"
              onPress={() => onSelectAsset(asset.id)}
              style={({ pressed }) => [
                styles.listRow,
                index > 0 && styles.listRowDivider,
                pressed && { backgroundColor: COLORS.paper },
              ]}
            >
              <ApplianceIllustration
                kind={asset.variantId || appliance?.illustrationKey || 'washer'}
                size={46}
              />

              <View style={styles.rowTextWrap}>
                <Text style={styles.rowTitle}>{asset.nickname}</Text>
                <Text
                  style={[
                    styles.rowStatus,
                    nextStep.urgent && styles.rowStatusUrgent,
                  ]}
                >
                  {nextStep.text}
                </Text>
              </View>

              <Text style={styles.chevron}>›</Text>
            </Pressable>
          );
        })}
      </View>

      {/* Full-width green-outlined "+ Add something" button (Image 5) */}
      <Pressable
        accessibilityRole="button"
        onPress={onAddMoreItems}
        style={({ pressed }) => [
          styles.addSomethingBtn,
          pressed && { opacity: 0.8 },
        ]}
      >
        <Text style={styles.addSomethingText}>+   Add something</Text>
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
    paddingTop: 20,
    paddingBottom: 110,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  heading: {
    fontFamily: FONTS.display,
    fontSize: 32,
    color: COLORS.ink,
  },
  warrantiesHeaderPill: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  warrantiesHeaderText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.ink,
  },
  subheading: {
    fontFamily: FONTS.body,
    fontSize: 17,
    color: COLORS.graphite,
    marginTop: 4,
    marginBottom: 18,
  },
  listContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#EAE4D7',
    overflow: 'hidden',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 16,
    gap: 14,
  },
  listRowDivider: {
    borderTopWidth: 1,
    borderTopColor: '#F0ECE2',
  },
  rowTextWrap: {
    flex: 1,
  },
  rowTitle: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: COLORS.ink,
    marginBottom: 2,
  },
  rowStatus: {
    fontFamily: FONTS.body,
    fontSize: 15,
    lineHeight: 21,
    color: COLORS.graphite,
  },
  rowStatusUrgent: {
    fontFamily: FONTS.bodyBold,
    color: COLORS.terracotta,
  },
  chevron: {
    fontFamily: FONTS.body,
    fontSize: 24,
    color: '#857E74',
    paddingLeft: 4,
  },
  addSomethingBtn: {
    marginTop: 16,
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#98B4A3',
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSomethingText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: COLORS.forest,
  },
  detailTop: {
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailHero: {
    backgroundColor: COLORS.sheet,
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderColor: COLORS.stone,
    marginBottom: 16,
  },
  detailHeroMeta: {
    flex: 1,
  },
  nicknameRow: {
    marginBottom: 8,
  },
  detailTitle: {
    fontFamily: FONTS.display,
    fontSize: 21,
    color: COLORS.ink,
  },
  renameHint: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.slate,
    marginTop: 2,
  },
  presetCard: {
    backgroundColor: COLORS.sheet,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.stone,
    marginBottom: 18,
  },
  presetTitle: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: COLORS.graphite,
    marginBottom: 10,
  },
  presetWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  presetPill: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: RADII.pill,
    minHeight: 44,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  presetPillActive: {
    backgroundColor: COLORS.ink,
  },
  supplyPillPinned: {
    backgroundColor: COLORS.forestWash,
    borderColor: COLORS.forest,
  },
  presetText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.ink,
  },
  presetTextActive: {
    color: COLORS.paper,
  },
  warrantyBadge: {
    backgroundColor: COLORS.slateWash,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    alignSelf: 'flex-start',
  },
  warrantyBadgeText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.slate,
  },
  mileageCard: {
    backgroundColor: COLORS.sheet,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.stone,
    marginBottom: 20,
  },
  mileageTitle: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: COLORS.ink,
    marginBottom: 4,
    fontVariant: ['tabular-nums'],
  },
  mileageSub: {
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.graphite,
    marginBottom: 12,
  },
  mileageRow: {
    flexDirection: 'row',
    gap: 8,
  },
  mileagePill: {
    flex: 1,
    paddingHorizontal: 8,
  },
  sectionTitle: {
    fontFamily: FONTS.displayMedium,
    fontSize: 21,
    color: COLORS.ink,
    marginBottom: 12,
  },
  taskList: {
    gap: 12,
  },
  taskCard: {
    backgroundColor: COLORS.sheet,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.stone,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  statusText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
  },
  lastDone: {
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.graphite,
  },
  taskTitle: {
    fontFamily: FONTS.displayMedium,
    fontSize: 19,
    color: COLORS.ink,
    marginBottom: 3,
  },
  taskSub: {
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.graphite,
    marginBottom: 12,
  },
  taskBtns: {
    flexDirection: 'row',
    gap: 10,
  },
  ytBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  ytBtnText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: COLORS.ink,
  },
  doneBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBtnText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: '#FFFDF9',
  },
  supplySection: {
    marginTop: 22,
  },
  removeRow: {
    marginTop: 26,
    alignItems: 'center',
  },
});
