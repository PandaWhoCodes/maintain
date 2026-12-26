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
  WEEKDAY_NAMES,
  type ScheduledJob,
} from '@maintain/core';
import {
  ApplianceIllustration,
  YoutubeIcon,
} from '../components/Illustrations';
import { useHousehold } from '../state/HouseholdContext';
import { bandPalette, COLORS, FONTS, RADII } from '../theme/tokens';

interface HomeScreenProps {
  onOpenJobDetail: (taskId: string) => void;
  onOpenAsset: (assetId: string) => void;
  onOpenCalendar: () => void;
}

export function HomeScreen({
  onOpenJobDetail,
  onOpenAsset,
  onOpenCalendar,
}: HomeScreenProps) {
  const {
    household,
    assets,
    homeHealthScore,
    homeHealthBand,
    todayJobs,
    completeTask,
  } = useHousehold();

  const totalMinutes = todayJobs.reduce((sum, j) => sum + j.estMinutes, 0);
  const maintDayName = WEEKDAY_NAMES[household.maintenanceWeekday ?? 0];
  const healthPalette = bandPalette(homeHealthBand);

  const openYoutubeForJob = (job: ScheduledJob) => {
    const asset = assets.find((a) => a.id === job.assetId);
    const tpl = getTemplateById(job.templateId);
    if (!asset || !tpl) return;
    void Linking.openURL(buildYoutubeSearchUrl(asset, tpl));
  };

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topRow}>
        <Pressable
          accessibilityRole="button"
          onPress={onOpenCalendar}
          style={styles.dayPill}
        >
          <Text style={styles.dayPillText}>
            Maintenance day: {maintDayName}s ›
          </Text>
        </Pressable>

        <View
          style={[styles.healthPill, { backgroundColor: healthPalette.wash }]}
        >
          <Text style={[styles.healthPillText, { color: healthPalette.fg }]}>
            Health {homeHealthScore}
          </Text>
        </View>
      </View>

      {todayJobs.length > 0 ? (
        <View style={styles.heroTextWrap}>
          <Text style={styles.heroTitle}>
            {todayJobs.length} small {todayJobs.length === 1 ? 'job' : 'jobs'}.
          </Text>
          <Text style={styles.heroSubtitle}>
            About {totalMinutes} minutes.
          </Text>
        </View>
      ) : (
        <View style={styles.heroTextWrap}>
          <Text style={styles.heroTitle}>Nothing due today.</Text>
          <Text style={styles.heroSubtitle}>
            Next checkup day is {maintDayName}.
          </Text>
        </View>
      )}

      {todayJobs.length > 0 ? (
        <View style={styles.list}>
          {todayJobs.map((job) => {
            const asset = assets.find((a) => a.id === job.assetId);
            if (!asset) return null;
            const appliance = getApplianceById(asset.applianceId);
            const tpl = getTemplateById(job.templateId);
            const palette = bandPalette(job.band);

            if (job.isWarrantyTrigger) {
              return (
                <View
                  key={job.taskId}
                  style={[styles.jobCard, { borderColor: COLORS.ochre }]}
                >
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => onOpenAsset(asset.id)}
                    style={styles.jobTop}
                  >
                    <ApplianceIllustration
                      kind={
                        asset.variantId ||
                        appliance?.illustrationKey ||
                        'washer'
                      }
                      size={52}
                    />
                    <View style={styles.jobInfo}>
                      <Text style={styles.jobTitle}>
                        Check before warranty ends
                      </Text>
                      <Text style={[styles.jobMeta, { color: COLORS.ochre }]}>
                        {asset.nickname} · {job.warrantyDaysLeft} days left
                      </Text>
                    </View>
                  </Pressable>
                  <View style={styles.actionRow}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => onOpenAsset(asset.id)}
                      style={styles.secondaryBtn}
                    >
                      <Text style={styles.secondaryBtnText}>Inspect item</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => completeTask(job.taskId)}
                      style={styles.primaryDoneBtn}
                    >
                      <Text style={styles.primaryDoneText}>✓ Looks good</Text>
                    </Pressable>
                  </View>
                </View>
              );
            }

            return (
              <View key={job.taskId} style={styles.jobCard}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onOpenJobDetail(job.taskId)}
                  style={styles.jobTop}
                >
                  <ApplianceIllustration
                    kind={
                      asset.variantId || appliance?.illustrationKey || 'washer'
                    }
                    size={52}
                    highlightCarePoint
                  />
                  <View style={styles.jobInfo}>
                    <Text style={styles.jobTitle}>{job.title}</Text>
                    <Text style={styles.jobMeta}>
                      {asset.nickname} · {job.estMinutes} mins
                    </Text>
                  </View>
                  <View
                    style={[styles.badge, { backgroundColor: palette.wash }]}
                  >
                    <Text style={[styles.badgeText, { color: palette.fg }]}>
                      {job.score < 60 ? 'Now' : maintDayName.slice(0, 3)}
                    </Text>
                  </View>
                </Pressable>

                {tpl?.watchOutTip && (
                  <Text style={styles.quickTip} numberOfLines={2}>
                    Tip: {tpl.watchOutTip}
                  </Text>
                )}

                <View style={styles.actionRow}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => openYoutubeForJob(job)}
                    style={styles.youtubeBtn}
                  >
                    <YoutubeIcon color={COLORS.ink} size={19} />
                    <Text style={styles.youtubeBtnText}>YouTube guide</Text>
                  </Pressable>

                  <Pressable
                    accessibilityRole="button"
                    onPress={() => completeTask(job.taskId)}
                    style={styles.primaryDoneBtn}
                  >
                    <Text style={styles.primaryDoneText}>✓ Mark done</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      ) : (
        <View style={styles.calmCard}>
          <Text style={styles.calmCardTitle}>Everything is looked after</Text>
          <Text style={styles.calmCardBody}>
            All {assets.length} items in your home are on track. Open Calendar
            to see how future jobs line up on {maintDayName}s.
          </Text>
        </View>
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
    paddingBottom: 110,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 20,
  },
  dayPill: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  dayPillText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.ink,
  },
  healthPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  healthPillText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  heroTextWrap: {
    marginBottom: 24,
  },
  heroTitle: {
    fontFamily: FONTS.display,
    fontSize: 34,
    lineHeight: 42,
    color: COLORS.ink,
  },
  heroSubtitle: {
    fontFamily: FONTS.displayMedium,
    fontSize: 30,
    lineHeight: 38,
    color: COLORS.graphite,
    marginTop: 2,
  },
  list: {
    gap: 14,
  },
  jobCard: {
    backgroundColor: COLORS.sheet,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.stone,
  },
  jobTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  jobInfo: {
    flex: 1,
  },
  jobTitle: {
    fontFamily: FONTS.bodyBold,
    fontSize: 18,
    lineHeight: 24,
    color: COLORS.ink,
  },
  jobMeta: {
    fontFamily: FONTS.body,
    fontSize: 16,
    color: COLORS.graphite,
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  badgeText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
  },
  quickTip: {
    fontFamily: FONTS.body,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.graphite,
    backgroundColor: COLORS.paper,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginTop: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  youtubeBtn: {
    flex: 1.1,
    minHeight: 48,
    borderRadius: 15,
    backgroundColor: COLORS.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 12,
  },
  youtubeBtnText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: COLORS.ink,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 15,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: COLORS.ink,
  },
  primaryDoneBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 15,
    backgroundColor: COLORS.forest,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  primaryDoneText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: '#FFFDF9',
  },
  calmCard: {
    backgroundColor: COLORS.sageWash,
    borderRadius: 22,
    padding: 20,
  },
  calmCardTitle: {
    fontFamily: FONTS.displayMedium,
    fontSize: 21,
    color: COLORS.forest,
    marginBottom: 6,
  },
  calmCardBody: {
    fontFamily: FONTS.body,
    fontSize: 17,
    lineHeight: 25,
    color: COLORS.ink,
  },
});
