import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  CATALOG_APPLIANCES,
  CATEGORIES,
  type CategoryId,
} from '@maintain/core';
import { ApplianceIllustration } from '../components/Illustrations';
import { PillButton } from '../components/PillButton';
import { COLORS, FONTS, RADII } from '../theme/tokens';

interface PickAppliancesScreenProps {
  isAddingMore?: boolean;
  onCancel?: () => void;
  onContinue: (selected: { applianceId: string; quantity: number }[]) => void;
}

export function PickAppliancesScreen({
  isAddingMore = false,
  onCancel,
  onContinue,
}: PickAppliancesScreenProps) {
  const [category, setCategory] = useState<CategoryId | 'all'>('all');
  const [counts, setCounts] = useState<Record<string, number>>({});

  const visibleItems = useMemo(
    () =>
      category === 'all'
        ? CATALOG_APPLIANCES
        : CATALOG_APPLIANCES.filter((a) => a.category === category),
    [category]
  );

  const totalSelected = useMemo(
    () => Object.values(counts).reduce((sum, n) => sum + n, 0),
    [counts]
  );

  const toggleItem = (id: string) => {
    setCounts((prev) => {
      const current = prev[id] ?? 0;
      if (current > 0) {
        const next = { ...prev };
        delete next[id];
        return next;
      }
      return { ...prev, [id]: 1 };
    });
  };

  const adjustCount = (id: string, delta: number) => {
    setCounts((prev) => {
      const nextVal = Math.max(0, Math.min(5, (prev[id] ?? 0) + delta));
      const next = { ...prev };
      if (nextVal === 0) delete next[id];
      else next[id] = nextVal;
      return next;
    });
  };

  const handleContinue = () => {
    const selected = Object.entries(counts)
      .filter(([, q]) => q > 0)
      .map(([applianceId, quantity]) => ({ applianceId, quantity }));
    onContinue(selected);
  };

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {isAddingMore && onCancel && (
          <View style={styles.topBackRow}>
            <PillButton label="← Back" onPress={onCancel} tone="soft" compact />
          </View>
        )}

        <Text style={styles.kicker}>
          {isAddingMore ? 'ADD TO YOUR HOUSE' : 'WELCOME TO MAINTAIN'}
        </Text>
        <Text style={styles.title}>
          {isAddingMore
            ? 'What else would you like to add?'
            : "Tap what's in your house"}
        </Text>
        <Text style={styles.subtitle}>
          No typing needed. Pick what you use regularly—you can always add more
          later.
        </Text>

        <View style={styles.filterRow}>
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <Pressable
                key={cat.id}
                accessibilityRole="button"
                onPress={() => setCategory(cat.id)}
                style={[
                  styles.filterPill,
                  active && styles.filterPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.grid}>
          {visibleItems.map((item) => {
            const qty = counts[item.id] ?? 0;
            const selected = qty > 0;
            return (
              <Pressable
                key={item.id}
                onPress={() => toggleItem(item.id)}
                style={({ pressed }) => [
                  styles.tile,
                  selected && styles.tileSelected,
                  pressed && { transform: [{ scale: 0.98 }] },
                ]}
              >
                {selected && (
                  <View style={styles.checkBadge}>
                    <Text style={styles.checkBadgeText}>✓</Text>
                  </View>
                )}
                <ApplianceIllustration kind={item.illustrationKey} size={74} />
                <Text style={styles.tileName}>{item.name}</Text>

                {selected && (
                  <View style={styles.qtyRow}>
                    <Pressable
                      hitSlop={6}
                      onPress={(e) => {
                        e.stopPropagation?.();
                        adjustCount(item.id, -1);
                      }}
                      style={styles.qtyBtn}
                    >
                      <Text style={styles.qtyBtnText}>−</Text>
                    </Pressable>
                    <Text style={styles.qtyNum}>{qty}</Text>
                    <Pressable
                      hitSlop={6}
                      onPress={(e) => {
                        e.stopPropagation?.();
                        adjustCount(item.id, 1);
                      }}
                      style={styles.qtyBtn}
                    >
                      <Text style={styles.qtyBtnText}>+</Text>
                    </Pressable>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PillButton
          label={
            totalSelected === 0
              ? 'Tap at least 1 item'
              : `Continue (${totalSelected} ${
                  totalSelected === 1 ? 'item' : 'items'
                })`
          }
          onPress={handleContinue}
          tone="ink"
          disabled={totalSelected === 0}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.paper,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 120,
  },
  topBackRow: {
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  kicker: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    letterSpacing: 1,
    color: COLORS.sage,
    marginBottom: 6,
  },
  title: {
    fontFamily: FONTS.display,
    fontSize: 30,
    lineHeight: 37,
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
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingBottom: 18,
  },
  filterPill: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: RADII.pill,
    minHeight: 46,
    justifyContent: 'center',
  },
  filterPillActive: {
    backgroundColor: COLORS.ink,
  },
  filterText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: COLORS.ink,
  },
  filterTextActive: {
    color: COLORS.paper,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  tile: {
    width: '47.5%',
    backgroundColor: COLORS.card,
    borderRadius: RADII.tile,
    paddingVertical: 18,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    minHeight: 164,
    justifyContent: 'center',
  },
  tileSelected: {
    backgroundColor: COLORS.sageWash,
    borderColor: COLORS.sage,
  },
  checkBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBadgeText: {
    color: '#FFFDF9',
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
  },
  tileName: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: COLORS.ink,
    textAlign: 'center',
    marginTop: 10,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 10,
    backgroundColor: COLORS.sheet,
    borderRadius: RADII.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  qtyBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 18,
    color: COLORS.ink,
  },
  qtyNum: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    backgroundColor: COLORS.paper,
    borderTopWidth: 1,
    borderTopColor: COLORS.stone,
  },
});
