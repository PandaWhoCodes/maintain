import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { getApplianceById } from '@maintain/core';
import { ApplianceIllustration } from '../components/Illustrations';
import { PillButton } from '../components/PillButton';
import { useHousehold } from '../state/HouseholdContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';

interface WarrantiesScreenProps {
  addingForAssetId: string | null;
  onStartAdd: (assetId: string) => void;
  onCloseAdd: () => void;
}

const DURATION_MONTHS = [
  { label: '6 Months', months: 6 },
  { label: '1 Year', months: 12 },
  { label: '2 Years', months: 24 },
  { label: '3 Years', months: 36 },
  { label: '5 Years', months: 60 },
];

const PURCHASE_PRESETS = [
  { label: 'This Month', monthsAgo: 0 },
  { label: '3 Months Ago', monthsAgo: 3 },
  { label: '6 Months Ago', monthsAgo: 6 },
  { label: '11 Months Ago', monthsAgo: 11 },
  { label: '1 Year Ago', monthsAgo: 12 },
  { label: '2 Years Ago', monthsAgo: 24 },
];

export function WarrantiesScreen({
  addingForAssetId,
  onStartAdd,
  onCloseAdd,
}: WarrantiesScreenProps) {
  const {
    assets,
    warranties,
    saveWarranty,
    markWarrantyPreExpiryChecked,
  } = useHousehold();

  const [monthsAgo, setMonthsAgo] = useState(0);
  const [durationMonths, setDurationMonths] = useState(12);
  const [hasExtendedMotor, setHasExtendedMotor] = useState(false);
  const [billPhotoUri, setBillPhotoUri] = useState<string | null>(null);
  const [expandedBillWarrantyId, setExpandedBillWarrantyId] = useState<
    string | null
  >(null);

  const pickBillPhoto = async (useCamera: boolean) => {
    try {
      const result = useCamera
        ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
        : await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
      if (!result.canceled && result.assets[0]?.uri) {
        setBillPhotoUri(result.assets[0].uri);
      }
    } catch {
      // Gracefully ignore camera unavailability on web/simulator
    }
  };

  if (addingForAssetId) {
    const asset = assets.find((a) => a.id === addingForAssetId);
    const appliance = asset ? getApplianceById(asset.applianceId) : undefined;
    const existingWarranty = asset
      ? warranties.find((w) => w.assetId === asset.id)
      : undefined;
    const previewUri = billPhotoUri ?? existingWarranty?.billPhotoUri ?? null;

    const handleSave = () => {
      if (!asset) return;
      const now = new Date();
      const purchased = new Date(
        now.getFullYear(),
        now.getMonth() - monthsAgo,
        now.getDate()
      );
      const expires = new Date(
        purchased.getFullYear(),
        purchased.getMonth() + durationMonths,
        purchased.getDate()
      );
      const extended = hasExtendedMotor
        ? new Date(
            purchased.getFullYear() + 10,
            purchased.getMonth(),
            purchased.getDate()
          ).getTime()
        : null;

      saveWarranty({
        assetId: asset.id,
        purchasedAt: purchased.getTime(),
        expiresAt: expires.getTime(),
        extendedPartExpiresAt: extended,
        billPhotoUri: previewUri,
      });
      setBillPhotoUri(null);
      onCloseAdd();
    };

    return (
      <ScrollView
        style={styles.root}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBack}>
          <PillButton label="← Back" onPress={onCloseAdd} tone="soft" compact />
        </View>

        <Text style={styles.kicker}>ZERO-TYPING WARRANTY</Text>
        <Text style={styles.heading}>
          Warranty for {asset?.nickname ?? 'Appliance'}
        </Text>
        <Text style={styles.subtitle}>
          We will nudge you 30 days before it expires so you catch issues while
          repairs are still free.
        </Text>

        <View style={styles.sheetCard}>
          <Text style={styles.fieldLabel}>1. Snap or pick the bill (optional)</Text>
          {previewUri ? (
            <View style={styles.photoPreviewWrap}>
              <Image source={{ uri: previewUri }} style={styles.photoPreview} />
              <PillButton
                label="Replace Bill Photo"
                onPress={() => pickBillPhoto(false)}
                tone="soft"
                compact
              />
            </View>
          ) : (
            <View style={styles.photoRow}>
              <PillButton
                label="📷 Snap Bill"
                onPress={() => pickBillPhoto(true)}
                tone="soft"
                compact
                style={styles.flexBtn}
              />
              <PillButton
                label="Choose Photo"
                onPress={() => pickBillPhoto(false)}
                tone="outline"
                compact
                style={styles.flexBtn}
              />
            </View>
          )}

          <Text style={styles.fieldLabel}>2. Roughly when was it bought?</Text>
          <View style={styles.pillWrap}>
            {PURCHASE_PRESETS.map((p) => {
              const active = monthsAgo === p.monthsAgo;
              return (
                <Pressable
                  key={p.label}
                  onPress={() => setMonthsAgo(p.monthsAgo)}
                  style={[styles.choicePill, active && styles.choicePillActive]}
                >
                  <Text
                    style={[
                      styles.choiceText,
                      active && styles.choiceTextActive,
                    ]}
                  >
                    {p.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>3. Standard warranty length</Text>
          <View style={styles.pillWrap}>
            {DURATION_MONTHS.map((d) => {
              const active = durationMonths === d.months;
              return (
                <Pressable
                  key={d.label}
                  onPress={() => setDurationMonths(d.months)}
                  style={[styles.choicePill, active && styles.choicePillActive]}
                >
                  <Text
                    style={[
                      styles.choiceText,
                      active && styles.choiceTextActive,
                    ]}
                  >
                    {d.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {appliance?.supportsExtendedMotorWarranty && (
            <Pressable
              onPress={() => setHasExtendedMotor((v) => !v)}
              style={[
                styles.toggleCard,
                hasExtendedMotor && styles.toggleCardActive,
              ]}
            >
              <Text style={styles.toggleText}>
                {hasExtendedMotor ? '✓ ' : '+ '}10-Year Motor / Compressor Warranty
              </Text>
            </Pressable>
          )}

          <PillButton
            label="Save Warranty & Set Reminder"
            onPress={handleSave}
            tone="sage"
            style={{ marginTop: 18 }}
          />
        </View>
      </ScrollView>
    );
  }

  // Main Warranties Shelf
  const now = Date.now();
  const withWarranty = warranties
    .map((w) => {
      const totalSpan = Math.max(1, w.expiresAt - w.purchasedAt);
      const remainingPct = Math.max(
        0,
        Math.min(100, Math.round(((w.expiresAt - now) / totalSpan) * 100))
      );
      return {
        warranty: w,
        asset: assets.find((a) => a.id === w.assetId),
        daysLeft: Math.ceil((w.expiresAt - now) / 86_400_000),
        remainingPct,
      };
    })
    .filter((entry) => !!entry.asset)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const withoutWarranty = assets.filter(
    (a) => !warranties.some((w) => w.assetId === a.id)
  );

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.kicker}>CATCH ISSUES WHILE REPAIRS ARE FREE</Text>
      <Text style={styles.heading}>Warranties</Text>

      {withWarranty.length > 0 && (
        <View style={styles.list}>
          {withWarranty.map(({ warranty, asset, daysLeft, remainingPct }) => {
            if (!asset) return null;
            const inWindow = daysLeft > 0 && daysLeft <= 35;
            const expired = daysLeft <= 0;
            const appliance = getApplianceById(asset.applianceId);
            const barColor = expired
              ? COLORS.stone
              : inWindow
              ? COLORS.ochre
              : COLORS.sage;
            const showBill = expandedBillWarrantyId === warranty.id;

            return (
              <View
                key={warranty.id}
                style={[
                  styles.warrantyCard,
                  inWindow && { borderColor: COLORS.ochre },
                ]}
              >
                <View style={styles.cardRow}>
                  <ApplianceIllustration
                    kind={
                      asset.variantId || appliance?.illustrationKey || 'washer'
                    }
                    size={56}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{asset.nickname}</Text>
                    <Text
                      style={[
                        styles.expiryText,
                        {
                          color: expired
                            ? COLORS.graphite
                            : inWindow
                            ? COLORS.ochre
                            : COLORS.sage,
                        },
                      ]}
                    >
                      {expired
                        ? 'Standard warranty ended'
                        : `${daysLeft} days left · ends ${new Date(
                            warranty.expiresAt
                          ).toLocaleDateString('en-IN', {
                            month: 'short',
                            year: 'numeric',
                          })}`}
                    </Text>
                    {warranty.extendedPartExpiresAt && (
                      <Text style={styles.extendedText}>
                        + Motor/Compressor covered until{' '}
                        {new Date(warranty.extendedPartExpiresAt).getFullYear()}
                      </Text>
                    )}
                  </View>
                </View>

                {/* Rounded remaining-time bar per screens.md */}
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${remainingPct}%`, backgroundColor: barColor },
                    ]}
                  />
                </View>

                <View style={styles.cardActionRow}>
                  {warranty.billPhotoUri && (
                    <PillButton
                      label={showBill ? 'Hide Bill Photo' : 'View Bill Photo'}
                      onPress={() =>
                        setExpandedBillWarrantyId(
                          showBill ? null : warranty.id
                        )
                      }
                      tone="soft"
                      compact
                      style={styles.flexBtn}
                    />
                  )}
                  <PillButton
                    label={warranty.billPhotoUri ? 'Edit' : 'Edit / + Bill Photo'}
                    onPress={() => onStartAdd(asset.id)}
                    tone="outline"
                    compact
                    style={styles.flexBtn}
                  />
                </View>

                {showBill && warranty.billPhotoUri && (
                  <Image
                    source={{ uri: warranty.billPhotoUri }}
                    style={[styles.photoPreview, { marginTop: 12 }]}
                  />
                )}

                {inWindow && !warranty.preExpiryCheckedAt && (
                  <View style={styles.alertBox}>
                    <Text style={styles.alertText}>
                      Ending soon — run a quick noise, leak & performance check
                      before warranty runs out.
                    </Text>
                    <PillButton
                      label="Mark Pre-Expiry Check Done"
                      onPress={() => markWarrantyPreExpiryChecked(warranty.id)}
                      tone="sage"
                      compact
                    />
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}

      {withoutWarranty.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Add Bill Photos</Text>
          <Text style={styles.sectionHint}>
            Tap any item to snap its warranty card—no typing needed.
          </Text>
          <View style={styles.list}>
            {withoutWarranty.map((asset) => {
              const appliance = getApplianceById(asset.applianceId);
              return (
                <View key={asset.id} style={styles.untrackedRow}>
                  <ApplianceIllustration
                    kind={
                      asset.variantId || appliance?.illustrationKey || 'washer'
                    }
                    size={48}
                  />
                  <Text style={styles.untrackedName}>{asset.nickname}</Text>
                  <PillButton
                    label="+ Add"
                    onPress={() => onStartAdd(asset.id)}
                    tone="soft"
                    compact
                  />
                </View>
              );
            })}
          </View>
        </>
      )}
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
    paddingBottom: 120,
  },
  topBack: {
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  kicker: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    letterSpacing: 1,
    color: COLORS.slate,
    marginBottom: 2,
  },
  heading: {
    fontFamily: FONTS.display,
    fontSize: 30,
    color: COLORS.ink,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 18,
    lineHeight: 26,
    color: COLORS.graphite,
    marginBottom: 20,
  },
  sheetCard: {
    backgroundColor: COLORS.sheet,
    borderRadius: 28,
    padding: 20,
    borderWidth: 1.5,
    borderColor: COLORS.stone,
  },
  fieldLabel: {
    fontFamily: FONTS.bodyBold,
    fontSize: 18,
    color: COLORS.ink,
    marginTop: 14,
    marginBottom: 10,
  },
  photoRow: {
    flexDirection: 'row',
    gap: 10,
  },
  flexBtn: {
    flex: 1,
  },
  photoPreviewWrap: {
    gap: 10,
  },
  photoPreview: {
    width: '100%',
    height: 170,
    borderRadius: 20,
    backgroundColor: COLORS.card,
  },
  pillWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  choicePill: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: RADII.pill,
    minHeight: 48,
    justifyContent: 'center',
  },
  choicePillActive: {
    backgroundColor: COLORS.ink,
  },
  choiceText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: COLORS.ink,
  },
  choiceTextActive: {
    color: COLORS.paper,
  },
  toggleCard: {
    marginTop: 16,
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  toggleCardActive: {
    backgroundColor: COLORS.sageWash,
    borderColor: COLORS.sage,
  },
  toggleText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: COLORS.ink,
  },
  list: {
    gap: 12,
    marginTop: 12,
  },
  warrantyCard: {
    backgroundColor: COLORS.sheet,
    borderRadius: RADII.card,
    padding: 18,
    borderWidth: 1.5,
    borderColor: COLORS.stone,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  barTrack: {
    height: 10,
    backgroundColor: COLORS.card,
    borderRadius: RADII.pill,
    overflow: 'hidden',
    marginTop: 14,
  },
  barFill: {
    height: '100%',
    borderRadius: RADII.pill,
  },
  cardActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  itemTitle: {
    fontFamily: FONTS.displayMedium,
    fontSize: 20,
    color: COLORS.ink,
  },
  expiryText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    marginTop: 4,
  },
  extendedText: {
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.slate,
    marginTop: 2,
  },
  alertBox: {
    marginTop: 14,
    backgroundColor: COLORS.ochreWash,
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  alertText: {
    fontFamily: FONTS.body,
    fontSize: 16,
    lineHeight: 23,
    color: COLORS.ink,
  },
  sectionTitle: {
    fontFamily: FONTS.display,
    fontSize: 22,
    color: COLORS.ink,
    marginTop: 26,
    marginBottom: 4,
  },
  sectionHint: {
    fontFamily: FONTS.body,
    fontSize: 16,
    color: COLORS.graphite,
    marginBottom: 8,
  },
  untrackedRow: {
    backgroundColor: COLORS.sheet,
    borderRadius: 22,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderColor: COLORS.stone,
  },
  untrackedName: {
    flex: 1,
    fontFamily: FONTS.bodyBold,
    fontSize: 18,
    color: COLORS.ink,
  },
});
