import React, { useMemo, useState } from 'react';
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
  toDateKey,
  WEEKDAY_NAMES,
  WEEKDAY_SHORT,
  type ScheduledJob,
} from '@maintain/core';
import {
  ApplianceIllustration,
  YoutubeIcon,
} from '../components/Illustrations';
import { useHousehold } from '../state/HouseholdContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';

export function CalendarScreen() {
  const {
    household,
    assets,
    scheduledJobs,
    setMaintenanceSchedule,
    completeTask,
  } = useHousehold();

  const now = new Date();
  const [viewMonthOffset, setViewMonthOffset] = useState(0);
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);

  const viewDate = useMemo(
    () => new Date(now.getFullYear(), now.getMonth() + viewMonthOffset, 1),
    [now.getFullYear(), now.getMonth(), viewMonthOffset]
  );

  const jobsByDate = useMemo(() => {
    const map = new Map<string, ScheduledJob[]>();
    for (const j of scheduledJobs) {
      const arr = map.get(j.scheduledDateKey) ?? [];
      arr.push(j);
      map.set(j.scheduledDateKey, arr);
    }
    return map;
  }, [scheduledJobs]);

  const calendarCells = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<{
      key: string;
      dayNum?: number;
      dateKey?: string;
      weekday?: number;
    }> = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ key: `pad_${i}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(year, month, d);
      cells.push({
        key: `day_${d}`,
        dayNum: d,
        dateKey: toDateKey(dt.getTime()),
        weekday: dt.getDay(),
      });
    }
    return cells;
  }, [viewDate]);

  const upcomingGroups = useMemo(() => {
    const entries = Array.from(jobsByDate.entries()).sort(([a], [b]) =>
      a.localeCompare(b)
    );
    if (selectedDateKey) {
      const filtered = entries.filter(([k]) => k === selectedDateKey);
      return filtered;
    }
    return entries.slice(0, 6);
  }, [jobsByDate, selectedDateKey]);

  const maintWeekday = household.maintenanceWeekday ?? 0;
  const todayKey = toDateKey(now.getTime());

  const openYoutube = (job: ScheduledJob) => {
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
      <Text style={styles.title}>Calendar</Text>
      <Text style={styles.subtitle}>
        Pick one maintenance day so small jobs fall together.
      </Text>

      {/* Smart Maintenance Day Selector */}
      <View style={styles.smartCard}>
        <View style={styles.smartTopRow}>
          <Text style={styles.smartLabel}>
            Maintenance day: {WEEKDAY_NAMES[maintWeekday]}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              setMaintenanceSchedule({
                smartBatchEnabled: !household.smartBatchEnabled,
              })
            }
            style={[
              styles.batchToggle,
              household.smartBatchEnabled && styles.batchToggleOn,
            ]}
          >
            <Text
              style={[
                styles.batchToggleText,
                household.smartBatchEnabled && { color: COLORS.forest },
              ]}
            >
              {household.smartBatchEnabled ? '✓ Smart group ON' : 'Smart group OFF'}
            </Text>
          </Pressable>
        </View>

        <View style={styles.weekdayRow}>
          {WEEKDAY_SHORT.map((short, idx) => {
            const active = maintWeekday === idx;
            return (
              <Pressable
                key={short}
                accessibilityRole="button"
                onPress={() => {
                  setSelectedDateKey(null);
                  setMaintenanceSchedule({ maintenanceWeekday: idx });
                }}
                style={[styles.dayPill, active && styles.dayPillActive]}
              >
                <Text
                  style={[
                    styles.dayPillText,
                    active && styles.dayPillTextActive,
                  ]}
                >
                  {short}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Visual Month Calendar Grid */}
      <View style={styles.calCard}>
        <View style={styles.monthHeader}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setViewMonthOffset((m) => m - 1)}
            style={styles.navBtn}
          >
            <Text style={styles.navBtnText}>‹</Text>
          </Pressable>
          <Text style={styles.monthTitle}>
            {viewDate.toLocaleDateString('en-IN', {
              month: 'long',
              year: 'numeric',
            })}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setViewMonthOffset((m) => m + 1)}
            style={styles.navBtn}
          >
            <Text style={styles.navBtnText}>›</Text>
          </Pressable>
        </View>

        <View style={styles.weekHeaderRow}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((ltr, idx) => (
            <Text
              key={`${ltr}_${idx}`}
              style={[
                styles.weekHeaderCell,
                idx === maintWeekday && { color: COLORS.forest },
              ]}
            >
              {ltr}
            </Text>
          ))}
        </View>

        <View style={styles.daysGrid}>
          {calendarCells.map((cell) => {
            if (!cell.dayNum || !cell.dateKey) {
              return <View key={cell.key} style={styles.dayCell} />;
            }
            const jobs = jobsByDate.get(cell.dateKey) ?? [];
            const isSelected = selectedDateKey === cell.dateKey;
            const isToday = cell.dateKey === todayKey;
            const isMaintColumn = cell.weekday === maintWeekday;
            const hasUrgent = jobs.some((j) => j.score < 60);

            return (
              <Pressable
                key={cell.key}
                accessibilityRole="button"
                onPress={() =>
                  setSelectedDateKey(isSelected ? null : cell.dateKey!)
                }
                style={[
                  styles.dayCell,
                  isMaintColumn && styles.dayCellMaint,
                  jobs.length > 0 && styles.dayCellHasJobs,
                  isSelected && styles.dayCellSelected,
                ]}
              >
                <Text
                  style={[
                    styles.dayNum,
                    isToday && styles.dayNumToday,
                    isSelected && { color: '#FFFDF9' },
                  ]}
                >
                  {cell.dayNum}
                </Text>
                {jobs.length > 0 && (
                  <View style={styles.dotRow}>
                    {jobs.slice(0, 3).map((j) => (
                      <View
                        key={j.taskId}
                        style={[
                          styles.dot,
                          {
                            backgroundColor: isSelected
                              ? '#FFFDF9'
                              : hasUrgent
                              ? COLORS.terracotta
                              : COLORS.forest,
                          },
                        ]}
                      />
                    ))}
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Grouped Batches Timeline */}
      <View style={styles.timelineHeader}>
        <Text style={styles.sectionTitle}>
          {selectedDateKey ? 'Selected Day' : 'Upcoming Maintenance Days'}
        </Text>
        {selectedDateKey && (
          <Pressable
            accessibilityRole="button"
            onPress={() => setSelectedDateKey(null)}
          >
            <Text style={styles.showAllLink}>Show all dates</Text>
          </Pressable>
        )}
      </View>

      {upcomingGroups.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            No jobs scheduled on this date. Tap another highlighted day or Show
            all dates.
          </Text>
        </View>
      ) : (
        <View style={styles.groupList}>
          {upcomingGroups.map(([dateKey, jobs]) => {
            const dt = new Date(jobs[0].scheduledDateMs);
            const mins = jobs.reduce((s, j) => s + j.estMinutes, 0);
            const label = dt.toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'short',
            });

            return (
              <View key={dateKey} style={styles.batchGroup}>
                <View style={styles.batchHeader}>
                  <Text style={styles.batchDate}>{label}</Text>
                  <Text style={styles.batchSummary}>
                    {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'} · ~{mins}{' '}
                    mins
                  </Text>
                </View>

                {jobs.map((job, idx) => {
                  const asset = assets.find((a) => a.id === job.assetId);
                  if (!asset) return null;
                  const appliance = getApplianceById(asset.applianceId);

                  return (
                    <View
                      key={job.taskId}
                      style={[
                        styles.batchRow,
                        idx > 0 && styles.batchRowDivider,
                      ]}
                    >
                      <ApplianceIllustration
                        kind={
                          asset.variantId ||
                          appliance?.illustrationKey ||
                          'washer'
                        }
                        size={42}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.batchJobTitle}>{job.title}</Text>
                        <Text style={styles.batchJobSub}>
                          {asset.nickname} · {job.estMinutes} mins
                        </Text>
                      </View>
                      {!job.isWarrantyTrigger && (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => openYoutube(job)}
                          style={styles.miniYtBtn}
                        >
                          <YoutubeIcon color={COLORS.ink} size={18} />
                        </Pressable>
                      )}
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => completeTask(job.taskId)}
                        style={styles.miniDoneBtn}
                      >
                        <Text style={styles.miniDoneText}>Done</Text>
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            );
          })}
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
    paddingTop: 20,
    paddingBottom: 110,
  },
  title: {
    fontFamily: FONTS.display,
    fontSize: 32,
    color: COLORS.ink,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 17,
    lineHeight: 24,
    color: COLORS.graphite,
    marginBottom: 18,
  },
  smartCard: {
    backgroundColor: COLORS.sheet,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.stone,
    marginBottom: 16,
  },
  smartTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  smartLabel: {
    fontFamily: FONTS.bodyBold,
    fontSize: 17,
    color: COLORS.ink,
  },
  batchToggle: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  batchToggleOn: {
    backgroundColor: COLORS.forestWash,
  },
  batchToggleText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.graphite,
  },
  weekdayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  dayPill: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayPillActive: {
    backgroundColor: COLORS.forest,
  },
  dayPillText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.ink,
  },
  dayPillTextActive: {
    color: '#FFFDF9',
  },
  calCard: {
    backgroundColor: COLORS.sheet,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.stone,
    marginBottom: 22,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  navBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 22,
    color: COLORS.ink,
  },
  monthTitle: {
    fontFamily: FONTS.displayMedium,
    fontSize: 20,
    color: COLORS.ink,
  },
  weekHeaderRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekHeaderCell: {
    width: '14.28%',
    textAlign: 'center',
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.graphite,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
  },
  dayCellMaint: {
    backgroundColor: COLORS.paper,
  },
  dayCellHasJobs: {
    backgroundColor: COLORS.forestWash,
  },
  dayCellSelected: {
    backgroundColor: COLORS.forest,
  },
  dayNum: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: COLORS.ink,
    fontVariant: ['tabular-nums'],
  },
  dayNumToday: {
    color: COLORS.terracotta,
  },
  dotRow: {
    flexDirection: 'row',
    gap: 3,
    marginTop: 3,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: FONTS.displayMedium,
    fontSize: 21,
    color: COLORS.ink,
  },
  showAllLink: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.forest,
  },
  emptyBox: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    padding: 18,
  },
  emptyText: {
    fontFamily: FONTS.body,
    fontSize: 16,
    lineHeight: 23,
    color: COLORS.graphite,
  },
  groupList: {
    gap: 14,
  },
  batchGroup: {
    backgroundColor: COLORS.sheet,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.stone,
  },
  batchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  batchDate: {
    fontFamily: FONTS.displayMedium,
    fontSize: 19,
    color: COLORS.ink,
  },
  batchSummary: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.forest,
  },
  batchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },
  batchRowDivider: {
    borderTopWidth: 1,
    borderTopColor: '#EFEAE0',
  },
  batchJobTitle: {
    fontFamily: FONTS.bodyBold,
    fontSize: 16,
    color: COLORS.ink,
  },
  batchJobSub: {
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.graphite,
  },
  miniYtBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniDoneBtn: {
    paddingHorizontal: 14,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.forestWash,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniDoneText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    color: COLORS.forest,
  },
});
