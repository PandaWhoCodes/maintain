import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { COLORS } from '../theme/tokens';

interface Props {
  kind: string;
  size?: number;
  highlightCarePoint?: boolean;
}

function backdropForKind(kind: string): {
  wash: string;
  tint: string;
  dotX: number;
  dotY: number;
} {
  if (kind.startsWith('washer')) {
    return {
      wash: COLORS.sageWash,
      tint: COLORS.sage,
      dotX: kind === 'washer_top_load' ? 12 : 17.5,
      dotY: kind === 'washer_top_load' ? 7 : 18.5,
    };
  }
  if (kind === 'vacuum') {
    return {
      wash: COLORS.terracottaWash,
      tint: COLORS.terracotta,
      dotX: 6.5,
      dotY: 7,
    };
  }
  if (kind === 'air_purifier') {
    return { wash: COLORS.sageWash, tint: COLORS.sage, dotX: 12, dotY: 9 };
  }
  if (kind.startsWith('ac')) {
    return { wash: COLORS.slateWash, tint: COLORS.slate, dotX: 12, dotY: 9 };
  }
  if (kind.startsWith('purifier')) {
    return { wash: COLORS.slateWash, tint: COLORS.slate, dotX: 12, dotY: 12 };
  }
  if (kind === 'fridge') {
    return { wash: COLORS.sageWash, tint: COLORS.sage, dotX: 8, dotY: 11 };
  }
  if (kind === 'geyser') {
    return { wash: COLORS.ochreWash, tint: COLORS.ochre, dotX: 12, dotY: 14 };
  }
  if (kind === 'scooty_ev' || kind === 'car_ev') {
    return { wash: COLORS.sageWash, tint: COLORS.sage, dotX: 6, dotY: 17 };
  }
  if (kind.startsWith('scooty')) {
    return { wash: COLORS.ochreWash, tint: COLORS.ochre, dotX: 7, dotY: 16 };
  }
  if (kind.startsWith('car')) {
    return { wash: COLORS.slateWash, tint: COLORS.slate, dotX: 7, dotY: 17 };
  }
  if (kind === 'phone') {
    return {
      wash: COLORS.terracottaWash,
      tint: COLORS.terracotta,
      dotX: 12,
      dotY: 19,
    };
  }
  return { wash: COLORS.card, tint: COLORS.slate, dotX: 12, dotY: 15 };
}

/**
 * Hugeicons Rounded Squircle icons (MIT License) paired with maintain's
 * soft watercolor wash cushion and duotone fill layer.
 */
export function ApplianceIllustration({
  kind,
  size = 76,
  highlightCarePoint = false,
}: Props) {
  const ink = COLORS.ink;
  const { wash, tint, dotX, dotY } = backdropForKind(kind);
  const iconSize = Math.round(size * 0.62);
  const boxRadius = Math.round(size * 0.32);

  const renderGlyph = () => {
    // Washing Machine — Front Load (hugeicons:washing-machine)
    if (kind === 'washer' || kind === 'washer_front_load') {
      return (
        <G
          fill="none"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.65}
        >
          <Path
            fill="#FFFDF9"
            fillOpacity={0.8}
            d="M3 14v-4c0-3.771 0-5.657 1.172-6.828S7.229 2 11 2h2c3.771 0 5.657 0 6.828 1.172S21 6.229 21 10v4c0 3.771 0 5.657-1.172 6.828S16.771 22 13 22h-2c-3.771 0-5.657 0-6.828-1.172S3 17.771 3 14"
          />
          <Path
            fill={tint}
            fillOpacity={0.24}
            d="M17 13a5 5 0 1 1-10 0a5 5 0 0 1 10 0"
          />
          <Path d="M7 13q2.5-2 5 0t5 0M7.125 6H7m.25 0a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0" />
        </G>
      );
    }

    // Washing Machine — Top Load (Hugeicons squircle chassis + top lid & tub)
    if (kind === 'washer_top_load') {
      return (
        <G
          fill="none"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.65}
        >
          <Path
            fill="#FFFDF9"
            fillOpacity={0.8}
            d="M4 14v-3c0-3.3 0-4.95 1.05-5.975S7.7 4 11 4h2c3.3 0 4.95 0 5.95 1.025S20 7.7 20 11v3c0 3.77 0 5.657-1.172 6.828S15.771 22 12 22s-5.657 0-6.828-1.172S4 17.771 4 14"
          />
          <Path
            fill={tint}
            fillOpacity={0.26}
            d="M6.5 4C6.5 2.62 7.62 2 9 2h6c1.38 0 2.5.62 2.5 2"
          />
          <Path
            fill={tint}
            fillOpacity={0.18}
            d="M7.5 9.5h9v6.5a2.5 2.5 0 0 1-2.5 2.5h-4a2.5 2.5 0 0 1-2.5-2.5z"
          />
          <Path d="M4.5 7h15" />
        </G>
      );
    }

    // Cordless / Vacuum Cleaner (hugeicons:vacuum-cleaner)
    if (kind === 'vacuum') {
      return (
        <G
          fill="none"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.65}
        >
          <Path
            fill={tint}
            fillOpacity={0.28}
            d="M6 21a2 2 0 1 1 0-4a2 2 0 0 1 0 4"
          />
          <Path
            fill="#FFFDF9"
            fillOpacity={0.85}
            d="M10 21h1.974c.64 0 1.124-.565 1.01-1.179l-.914-4.9C11.538 12.07 8.994 10 6.024 10C5.458 10 5 10.447 5 10.999V14.5"
          />
          <Path d="M19.5 21L12.858 6.934A6.87 6.87 0 0 0 6.649 3A4.65 4.65 0 0 0 2 7.65v.188A4.39 4.39 0 0 0 5 12m17 9h-5.5" />
        </G>
      );
    }

    // Air Purifier (hugeicons:air-vent + clean wind flow)
    if (kind === 'air_purifier') {
      return (
        <G
          fill="none"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.65}
        >
          <Path
            fill="#FFFDF9"
            fillOpacity={0.85}
            d="M14.5 2.5h-5c-2.6 0-3.9 0-4.7.8S4 5.4 4 8v8c0 2.6 0 3.9.8 4.7s2.1.8 4.7.8h5c2.6 0 3.9 0 4.7-.8s.8-2.1.8-4.7V8c0-2.6 0-3.9-.8-4.7s-2.1-.8-4.7-.8"
          />
          <Path
            fill={tint}
            fillOpacity={0.24}
            d="M7.5 11.5h9v6a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2z"
          />
          <Circle cx={12} cy={7} r={2} fill={tint} fillOpacity={0.25} />
          <Path stroke={tint} d="M9.5 14.5h5M9.5 17h5" />
        </G>
      );
    }

    // Split Air Conditioner (hugeicons:smart-ac)
    if (kind === 'ac' || kind === 'ac_split') {
      return (
        <G fill="none" stroke={ink} strokeLinecap="round" strokeWidth={1.65}>
          <Path
            fill="#FFFDF9"
            fillOpacity={0.85}
            d="M16 3c2.339 0 3.508 0 4.362.536a3.5 3.5 0 0 1 1.102 1.102C22 5.492 22 6.66 22 9s0 3.508-.537 4.362a3.5 3.5 0 0 1-1.1 1.101C19.507 15 18.338 15 16 15H8c-2.339 0-3.508 0-4.362-.537a3.5 3.5 0 0 1-1.102-1.1C2 12.507 2 11.338 2 9s0-3.508.536-4.362a3.5 3.5 0 0 1 1.102-1.102C4.492 3 5.66 3 8 3z"
          />
          <Path d="M7 12h10" />
          <Path
            strokeLinejoin="round"
            stroke={tint}
            d="M6 21a2 2 0 0 0 2-2v-1m10 3a2 2 0 0 1-2-2v-1m-4 0v3"
          />
          <Path strokeLinejoin="round" d="M18.125 7H18" />
        </G>
      );
    }

    // Window AC (hugeicons:fan-01)
    if (kind === 'ac_window') {
      return (
        <G
          fill="none"
          stroke={ink}
          strokeLinejoin="round"
          strokeWidth={1.65}
        >
          <Path
            fill={tint}
            fillOpacity={0.22}
            d="M9.263 12.246c-2.07-.191-4.623-.123-6.027.688l-.148.086c-.46.265-.8.703-.83 1.233c-.043.795.05 2.073.813 3.395c1.354 2.345 3.704 3.423 4.699 3.791c.296.11.62.066.893-.091c.503-.29.717-.902.584-1.468c-.37-1.58-.454-3.85.732-5.615a2.5 2.5 0 0 1-.716-2.02Zm4.898.918a2.5 2.5 0 0 1-1.29 1.572c.868 1.904 2.219 4.123 3.64 4.943l.148.086c.46.265 1.01.34 1.483.1a6.13 6.13 0 0 0 2.534-2.4c1.354-2.345 1.113-4.92.934-5.965a1.05 1.05 0 0 0-.526-.727c-.503-.291-1.139-.17-1.563.227c-1.208 1.134-3.187 2.368-5.36 2.164Zm-2.989-3.096a2.5 2.5 0 0 1 2.16.497C14.532 8.867 15.75 6.622 15.75 5v-.17c0-.53-.21-1.044-.654-1.334A6.13 6.13 0 0 0 11.75 2.5c-2.708 0-4.817 1.497-5.633 2.174a1.05 1.05 0 0 0-.367.82c0 .58.422 1.07.979 1.239c1.525.46 3.486 1.492 4.443 3.335Z"
          />
          <Path
            fill="#FFFDF9"
            d="M14.25 12.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0Z"
          />
        </G>
      );
    }

    // Water Purifier — RO (hugeicons:water-energy)
    if (kind === 'purifier' || kind === 'purifier_ro') {
      return (
        <G
          fill="none"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.65}
        >
          <Path d="M17.253 19.917A9.5 9.5 0 0 0 9.89 2.736m7.364 17.18V17m0 2.917H20.5M6.722 4.1a9.5 9.5 0 0 0 7.389 17.165M6.722 4.1V7m0-2.9H3.5" />
          <Path
            fill={tint}
            fillOpacity={0.28}
            d="M12 16a3.5 3.5 0 0 0 3.5-3.5C15.5 10 12 7 12 7s-3.5 3-3.5 5.5A3.5 3.5 0 0 0 12 16"
          />
        </G>
      );
    }

    // Water Purifier — UV / Gravity (hugeicons:glass-water)
    if (kind === 'purifier_uv') {
      return (
        <G
          fill="none"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.65}
        >
          <Path
            fill="#FFFDF9"
            fillOpacity={0.85}
            d="M14.35 2h-4.7c-2.02 0-3.03 0-3.634.622c-.606.621-.555 1.607-.454 3.578l.527 10.307c.128 2.497.192 3.745.966 4.55c.078.08.16.156.246.228C8.161 22 9.441 22 12 22s3.839 0 4.699-.715c.086-.072.168-.148.246-.229c.774-.804.838-2.052.966-4.55L18.438 6.2c.101-1.971.152-2.957-.453-3.578C17.379 2 16.369 2 14.349 2"
          />
          <Path stroke={tint} d="M6 9a5 5 0 0 1 6 0a5 5 0 0 0 6 0" />
        </G>
      );
    }

    // Refrigerator (hugeicons:refrigerator)
    if (kind === 'fridge') {
      return (
        <G
          fill="none"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.65}
        >
          <Path
            fill="#FFFDF9"
            fillOpacity={0.85}
            d="M13 2h-2c-2.828 0-4.243 0-5.121.879C5 3.757 5 5.172 5 8v8c0 2.828 0 4.243.879 5.121C6.757 22 8.172 22 11 22h2c2.828 0 4.243 0 5.121-.879C19 20.243 19 18.828 19 16V8c0-2.828 0-4.243-.879-5.121C17.243 2 15.828 2 13 2"
          />
          <Path d="M8 7V5m0 12v-4m-3-3h14" />
        </G>
      );
    }

    // Geyser / Heater (hugeicons:heater)
    if (kind === 'geyser') {
      return (
        <Path
          fill="#FFFDF9"
          fillOpacity={0.8}
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.65}
          d="M18 8c.975.097 1.631.315 2.121.808c.879.884.879 2.307.879 5.154s0 4.27-.879 5.154C19.243 20 17.828 20 15 20H9c-2.828 0-4.243 0-5.121-.884C3 18.23 3 16.808 3 13.962s0-4.27.879-5.154C4.369 8.315 5.025 8.097 6 8m12 12v2M6 20v2m6-10v4m4-4v4m-8-4v4m6.5-8c1.732-3-1.732-3 0-6m-5 6c1.732-3-1.732-3 0-6"
        />
      );
    }

    // Scooty — Electric EV (hugeicons:scooter-electric)
    if (kind === 'scooty_ev') {
      return (
        <G
          fill="none"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.65}
        >
          <Circle cx={4} cy={18} r={2} fill="#FFFDF9" />
          <Circle cx={20} cy={18} r={2} fill="#FFFDF9" />
          <Path d="M6.514 18h6.775c.732 0 1.099 0 1.344-.155c.245-.156.452-.596.867-1.476c.235-.498.536-.958.892-1.369m0 0L4 16m12.392-1a6 6 0 0 1 2.521-1.724c.537-.191.806-.287.896-.462c.09-.174.024-.415-.11-.896l-1.53-5.51c-.25-.902-.376-1.353-.646-1.68a2 2 0 0 0-.73-.555C16.405 4 15.937 4 15 4" />
          <Path
            stroke={tint}
            d="m11.463 7l-1.394 1.812a.33.33 0 0 0 .2.526l1.461.31a.33.33 0 0 1 .177.553L10.177 12"
          />
        </G>
      );
    }

    // Scooty — Petrol / Default seated motor scooty (hugeicons:scooter-02)
    if (kind.startsWith('scooty')) {
      return (
        <G fill="none" stroke={ink} strokeWidth={1.65}>
          <Path
            fill={tint}
            fillOpacity={0.28}
            strokeLinejoin="round"
            d="M2 16c0-3.182 2.239-5 5-5s5 1.818 5 5z"
          />
          <Path strokeLinecap="round" strokeLinejoin="round" d="M5 8h4" />
          <Path fill="#FFFDF9" d="M10 16a3 3 0 1 1-6 0" />
          <Circle cx={20} cy={17} r={2} fill="#FFFDF9" />
          <Path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16 8c1.333.638 4 3.174 4 7M15.99 5h.547c.984 0 1.888.58 2.344 1.503c.315.64 0 1.497-.896 1.497H15.99m0-3v3m0-3h-3.046m3.046 3c0 1.913-.212 8-3.99 8h5.666"
          />
        </G>
      );
    }

    // Car — Electric EV (hugeicons:car-01)
    if (kind === 'car_ev') {
      return (
        <G fill="none" stroke={ink} strokeLinejoin="round" strokeWidth={1.65}>
          <Path
            strokeLinecap="round"
            d="m2.5 12l2 1m17-.5l-2 .5M8 17.5l.246-.614c.365-.913.548-1.37.929-1.628c.38-.258.872-.258 1.856-.258h1.938c.984 0 1.476 0 1.856.258s.564.715.93 1.628L16 17.5M2 17v2.882c0 .379.24.725.622.894c.247.11.483.224.769.224h1.718c.286 0 .522-.114.77-.224c.38-.169.621-.515.621-.894V18m11 0v1.882c0 .379.24.725.622.894c.247.11.483.224.769.224h1.718c.286 0 .522-.114.77-.224c.38-.169.621-.515.621-.894V17m-2-8.5l1-.5M4 8.5L3 8"
          />
          <Path
            fill={tint}
            fillOpacity={0.22}
            d="m4.5 9l1.088-3.265c.44-1.32.66-1.98 1.184-2.357S7.992 3 9.383 3h5.234c1.391 0 2.087 0 2.61.378c.525.377.745 1.037 1.185 2.357L19.5 9m-15 0h15c.957 1.014 2.5 2.425 2.5 4v3.47c0 .57-.38 1.05-.883 1.117L18 18H6l-3.117-.413C2.38 17.522 2 17.042 2 16.47V13c0-1.575 1.543-2.986 2.5-4Z"
          />
        </G>
      );
    }

    // Car — Petrol / Hatchback (hugeicons:car-03)
    if (kind.startsWith('car')) {
      return (
        <G fill="none" stroke={ink} strokeWidth={1.65}>
          <Path
            fill="#FFFDF9"
            d="M9.007 17a2 2 0 1 1-4 0a2 2 0 0 1 4 0Zm10 0a2 2 0 1 1-4 0a2 2 0 0 1 4 0Z"
          />
          <Path
            fill={tint}
            fillOpacity={0.2}
            strokeLinecap="round"
            d="M2.007 10h16M3.642 5.42c-.48.78-1.419 2.84-1.635 4.58c0 .78-.02 3.04.004 5.26c.036.72.156 1.32 2.998 1.74m3.998-7V5m5.99 12H9.002M2.023 5H12.24s.54 0 1.02.048c.899.084 1.654.492 2.41 1.512c.8 1.08 1.415 2.448 2.23 3.18c1.355 1.216 3.933.84 4.077 3.42c.036 1.32.036 2.76-.024 3c-.096.707-.641.822-1.319.84c-.588.016-1.297-.028-1.643 0"
          />
        </G>
      );
    }

    // Laptop / MacBook Pro (hugeicons:laptop)
    if (kind === 'laptop') {
      return (
        <Path
          fill="#FFFDF9"
          fillOpacity={0.85}
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.65}
          d="M20.5 16.5v-8c0-2.357 0-3.536-.732-4.268C19.035 3.5 17.857 3.5 15.5 3.5h-7c-2.357 0-3.536 0-4.268.732S3.5 6.143 3.5 8.5v8m18.484 4H2.016c-.383 0-.632-.391-.461-.724L3.5 16.5h17l1.945 3.276a.5.5 0 0 1-.46.724"
        />
      );
    }

    // Television (hugeicons:modern-tv)
    if (kind === 'tv') {
      return (
        <Path
          fill="#FFFDF9"
          fillOpacity={0.85}
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.65}
          d="M16 3H8c-2.828 0-4.243 0-5.121.879C2 4.757 2 6.172 2 9v2c0 2.828 0 4.243.879 5.121C3.757 17 5.172 17 8 17h8c2.828 0 4.243 0 5.121-.879C22 15.243 22 13.828 22 11V9c0-2.828 0-4.243-.879-5.121C20.243 3 18.828 3 16 3m0 18a8.4 8.4 0 0 0-4-1a8.4 8.4 0 0 0-4 1"
        />
      );
    }

    // Phone (hugeicons:smart-phone-01)
    return (
      <G
        fill="none"
        stroke={ink}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.65}
      >
        <Path
          fill="#FFFDF9"
          fillOpacity={0.85}
          d="M13.5 2h-3c-2.357 0-3.536 0-4.268.732S5.5 4.643 5.5 7v10c0 2.357 0 3.535.732 4.268S8.143 22 10.5 22h3c2.357 0 3.535 0 4.268-.732c.732-.733.732-1.911.732-4.268V7c0-2.357 0-3.536-.732-4.268C17.035 2 15.857 2 13.5 2"
        />
        <Path d="M12.125 19H12m.25 0a.25.25 0 1 1-.5 0a.25.25 0 0 1 .5 0" />
      </G>
    );
  };

  return (
    <View
      style={[
        styles.cushion,
        {
          width: size,
          height: size,
          borderRadius: boxRadius,
          backgroundColor: wash,
        },
      ]}
    >
      <Svg width={iconSize} height={iconSize} viewBox="0 0 24 24">
        {renderGlyph()}
        {highlightCarePoint && (
          <>
            <Circle cx={dotX} cy={dotY} r={3.6} fill={COLORS.terracotta} opacity={0.25} />
            <Circle cx={dotX} cy={dotY} r={1.8} fill={COLORS.terracotta} />
          </>
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  cushion: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export function NavTabIcon({
  name,
  color,
  size = 22,
}: {
  name: 'today' | 'calendar' | 'house' | 'good';
  color: string;
  size?: number;
}) {
  if (name === 'today') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          fill="none"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="m5 14l3.5 3.5L19 6.5"
        />
      </Svg>
    );
  }
  if (name === 'calendar') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <G
          fill="none"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.8}
        >
          <Path d="M16 2v4M8 2v4m5-2h-2C7.229 4 5.343 4 4.172 5.172S3 8.229 3 12v2c0 3.771 0 5.657 1.172 6.828S7.229 22 11 22h2c3.771 0 5.657 0 6.828-1.172S21 17.771 21 14v-2c0-3.771 0-5.657-1.172-6.828S16.771 4 13 4M3 10h18" />
          <Circle cx={8} cy={14.5} r={1} fill={color} />
          <Circle cx={12} cy={14.5} r={1} fill={color} />
          <Circle cx={16} cy={14.5} r={1} fill={color} />
        </G>
      </Svg>
    );
  }
  if (name === 'house') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <G
          fill="none"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.85}
        >
          <Path d="M3 11.99v2.51c0 3.3 0 4.95 1.025 5.975S6.7 21.5 10 21.5h4c3.3 0 4.95 0 5.975-1.025S21 17.8 21 14.5v-2.51c0-1.682 0-2.522-.356-3.25s-1.02-1.244-2.346-2.276l-2-1.555C14.233 3.303 13.2 2.5 12 2.5s-2.233.803-4.298 2.409l-2 1.555C4.375 7.496 3.712 8.012 3.356 8.74S3 10.308 3 11.99" />
          <Path d="M10 21.5v-5a2 2 0 0 1 4 0v5" />
        </G>
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill="none"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.85}
        d="M17.292 16a8 8 0 1 0-10.583 0M12 11v5m-3.5 3h7M10 22h4"
      />
    </Svg>
  );
}

export function YoutubeIcon({
  color = '#FFFDF9',
  size = 20,
}: {
  color?: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G fill="none" stroke={color} strokeWidth={1.8}>
        <Path d="M12 20.5c1.81 0 3.545-.179 5.153-.507c2.01-.41 3.014-.614 3.93-1.792c.917-1.179.917-2.532.917-5.238v-1.926c0-2.706 0-4.06-.917-5.238c-.916-1.178-1.92-1.383-3.93-1.792A26 26 0 0 0 12 3.5c-1.81 0-3.545.179-5.153.507c-2.01.41-3.014.614-3.93 1.792C2 6.978 2 8.331 2 11.037v1.926c0 2.706 0 4.06.917 5.238c.916 1.178 1.92 1.383 3.93 1.792c1.608.328 3.343.507 5.153.507Z" />
        <Path
          fill={color}
          strokeLinejoin="round"
          d="M15.962 12.313c-.148.606-.938 1.04-2.517 1.911c-1.718.947-2.577 1.42-3.272 1.237a1.7 1.7 0 0 1-.635-.317C9 14.709 9 13.806 9 12s0-2.709.538-3.144c.182-.147.4-.256.635-.317c.695-.183 1.554.29 3.272 1.237c1.58.87 2.369 1.305 2.517 1.911c.05.206.05.42 0 .626Z"
        />
      </G>
    </Svg>
  );
}
