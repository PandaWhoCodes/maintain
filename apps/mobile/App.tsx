import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  Fraunces_500Medium,
  Fraunces_600SemiBold,
} from '@expo-google-fonts/fraunces';
import {
  AtkinsonHyperlegible_400Regular,
  AtkinsonHyperlegible_700Bold,
} from '@expo-google-fonts/atkinson-hyperlegible';
import { getApplianceById } from '@maintain/core';
import { NavTabIcon } from './src/components/Illustrations';
import { PillButton } from './src/components/PillButton';
import { UndoToast } from './src/components/UndoToast';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { GoodToKnowScreen } from './src/screens/GoodToKnowScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { MaintenanceDaySetupScreen } from './src/screens/MaintenanceDaySetupScreen';
import { MyHouseScreen } from './src/screens/MyHouseScreen';
import { PickAppliancesScreen } from './src/screens/PickAppliancesScreen';
import { PlaybookSheet } from './src/screens/PlaybookSheet';
import { VariantPickerScreen } from './src/screens/VariantPickerScreen';
import { WarrantiesScreen } from './src/screens/WarrantiesScreen';
import {
  HouseholdProvider,
  useHousehold,
} from './src/state/HouseholdContext';
import { COLORS, FONTS } from './src/theme/tokens';

type TabKey = 'today' | 'calendar' | 'house' | 'good';
type FlowMode =
  | { kind: 'tabs' }
  | { kind: 'pick'; isAddingMore: boolean }
  | {
      kind: 'variants';
      isAddingMore: boolean;
      selected: { applianceId: string; quantity: number }[];
      variantApplianceIds: string[];
    }
  | { kind: 'schedule_setup' }
  | { kind: 'job_detail'; taskId: string }
  | { kind: 'warranties_sheet'; assetId: string | null };

function MaintainAppShell() {
  const {
    ready,
    household,
    assets,
    addSelectedAssets,
    setMaintenanceSchedule,
  } = useHousehold();
  const [tab, setTab] = useState<TabKey>('today');
  const [flow, setFlow] = useState<FlowMode>({ kind: 'tabs' });
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.forest} />
      </View>
    );
  }

  // First-run auto-entry into Tap-to-Add Grid (no login wall, no Tinder swipe wall!)
  const activeFlow: FlowMode =
    assets.length === 0 && flow.kind === 'tabs'
      ? { kind: 'pick', isAddingMore: false }
      : flow;

  const finalizeSelections = (
    selected: { applianceId: string; quantity: number }[],
    variantMap: Record<string, string>,
    isAddingMore: boolean
  ) => {
    const expanded: { applianceId: string; variantId?: string }[] = [];
    for (const item of selected) {
      for (let i = 0; i < item.quantity; i++) {
        expanded.push({
          applianceId: item.applianceId,
          variantId: variantMap[item.applianceId],
        });
      }
    }

    addSelectedAssets(expanded);

    if (isAddingMore) {
      setFlow({ kind: 'tabs' });
      setTab('house');
    } else {
      // First-time setup lets user pick their Maintenance Day so jobs cluster together
      setFlow({ kind: 'schedule_setup' });
    }
  };

  if (activeFlow.kind === 'pick') {
    return (
      <PickAppliancesScreen
        isAddingMore={activeFlow.isAddingMore}
        onCancel={
          activeFlow.isAddingMore ? () => setFlow({ kind: 'tabs' }) : undefined
        }
        onContinue={(selected) => {
          const variantApplianceIds = selected
            .map((s) => s.applianceId)
            .filter((id) => getApplianceById(id)?.hasVariants);

          if (variantApplianceIds.length > 0) {
            setFlow({
              kind: 'variants',
              isAddingMore: activeFlow.isAddingMore,
              selected,
              variantApplianceIds,
            });
          } else {
            finalizeSelections(selected, {}, activeFlow.isAddingMore);
          }
        }}
      />
    );
  }

  if (activeFlow.kind === 'variants') {
    return (
      <VariantPickerScreen
        applianceIds={activeFlow.variantApplianceIds}
        onBack={() =>
          setFlow({ kind: 'pick', isAddingMore: activeFlow.isAddingMore })
        }
        onComplete={(variantMap) =>
          finalizeSelections(
            activeFlow.selected,
            variantMap,
            activeFlow.isAddingMore
          )
        }
      />
    );
  }

  if (activeFlow.kind === 'schedule_setup') {
    return (
      <MaintenanceDaySetupScreen
        initialWeekday={household.maintenanceWeekday ?? 0}
        onFinish={(weekday, smartBatch) => {
          setMaintenanceSchedule({
            maintenanceWeekday: weekday,
            smartBatchEnabled: smartBatch,
          });
          setFlow({ kind: 'tabs' });
          setTab('today');
        }}
      />
    );
  }

  if (activeFlow.kind === 'job_detail') {
    return (
      <PlaybookSheet
        taskId={activeFlow.taskId}
        onClose={() => setFlow({ kind: 'tabs' })}
      />
    );
  }

  if (activeFlow.kind === 'warranties_sheet') {
    return (
      <View style={styles.shell}>
        {activeFlow.assetId === null && (
          <View style={styles.sheetTopClose}>
            <PillButton
              label="← Back to My home"
              onPress={() => setFlow({ kind: 'tabs' })}
              tone="soft"
              compact
            />
          </View>
        )}
        <WarrantiesScreen
          addingForAssetId={activeFlow.assetId}
          onStartAdd={(assetId) =>
            setFlow({ kind: 'warranties_sheet', assetId })
          }
          onCloseAdd={() =>
            setFlow({ kind: 'warranties_sheet', assetId: null })
          }
        />
      </View>
    );
  }

  const navItems: {
    key: TabKey;
    label: string;
    icon: 'today' | 'calendar' | 'house' | 'good';
  }[] = [
    { key: 'today', label: 'Today', icon: 'today' },
    { key: 'calendar', label: 'Calendar', icon: 'calendar' },
    { key: 'house', label: 'My home', icon: 'house' },
    { key: 'good', label: 'Good to know', icon: 'good' },
  ];

  return (
    <View style={styles.shell}>
      <View style={styles.contentArea}>
        {tab === 'today' && (
          <HomeScreen
            onOpenJobDetail={(taskId) =>
              setFlow({ kind: 'job_detail', taskId })
            }
            onOpenAsset={(assetId) => {
              setSelectedAssetId(assetId);
              setTab('house');
            }}
            onOpenCalendar={() => setTab('calendar')}
          />
        )}
        {tab === 'calendar' && <CalendarScreen />}
        {tab === 'house' && (
          <MyHouseScreen
            selectedAssetId={selectedAssetId}
            onSelectAsset={setSelectedAssetId}
            onAddMoreItems={() => setFlow({ kind: 'pick', isAddingMore: true })}
            onOpenJobDetail={(taskId) =>
              setFlow({ kind: 'job_detail', taskId })
            }
            onOpenWarranties={(assetId) =>
              setFlow({
                kind: 'warranties_sheet',
                assetId: assetId ?? null,
              })
            }
          />
        )}
        {tab === 'good' && (
          <GoodToKnowScreen
            onShowMeHow={(taskId) => setFlow({ kind: 'job_detail', taskId })}
          />
        )}
      </View>

      <UndoToast />

      {/* Clean Bottom Bar matching Images 5 & 6 (Hugeicons + light-sage active pill) */}
      <View style={styles.tabBar}>
        {navItems.map((item) => {
          const active = tab === item.key;
          const color = active ? COLORS.forest : '#5B564E';
          return (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              onPress={() => {
                setTab(item.key);
                if (item.key !== 'house') setSelectedAssetId(null);
              }}
              style={[styles.tabItem, active && styles.tabItemActive]}
            >
              <NavTabIcon name={item.icon} color={color} size={21} />
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Fraunces_500Medium,
    Fraunces_600SemiBold,
    AtkinsonHyperlegible_400Regular,
    AtkinsonHyperlegible_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.forest} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <HouseholdProvider>
        <View style={styles.webBackdrop}>
          <SafeAreaView style={styles.phoneFrame} edges={['top', 'bottom']}>
            <StatusBar style="dark" />
            <MaintainAppShell />
          </SafeAreaView>
        </View>
      </HouseholdProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  webBackdrop: {
    flex: 1,
    backgroundColor: COLORS.paper,
    alignItems: 'center',
  },
  phoneFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    backgroundColor: COLORS.paper,
  },
  loading: {
    flex: 1,
    backgroundColor: COLORS.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shell: {
    flex: 1,
    backgroundColor: COLORS.paper,
  },
  contentArea: {
    flex: 1,
  },
  sheetTopClose: {
    paddingHorizontal: 20,
    paddingTop: 14,
    alignItems: 'flex-start',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EAE4D7',
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 4,
  },
  tabItem: {
    flex: 1,
    minHeight: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 3,
  },
  tabItemActive: {
    backgroundColor: COLORS.forestWash,
  },
  tabLabel: {
    fontFamily: FONTS.bodyBold,
    fontSize: 13.5,
    color: '#5B564E',
  },
  tabLabelActive: {
    color: COLORS.forest,
  },
});
