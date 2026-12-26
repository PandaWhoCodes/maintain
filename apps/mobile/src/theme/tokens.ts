import type { HealthBand } from '@maintain/core';

export const COLORS = {
  paper: '#FAF6F0',
  card: '#F2ECE1',
  sheet: '#FFFDF9',
  ink: '#23201D',
  graphite: '#59534C',
  stone: '#E5DEC9',
  forest: '#236347',
  forestWash: '#DCECE2',
  sage: '#4E7D5B',
  sageWash: '#E3EFE6',
  ochre: '#B8782A',
  ochreWash: '#F7EBDA',
  terracotta: '#B84A32',
  terracottaWash: '#F6E2DC',
  slate: '#4C6B84',
  slateWash: '#E2EAF1',
} as const;

export const RADII = {
  tile: 24,
  card: 26,
  sheet: 32,
  pill: 9999,
} as const;

export const FONTS = {
  display: 'Fraunces_600SemiBold',
  displayMedium: 'Fraunces_500Medium',
  body: 'AtkinsonHyperlegible_400Regular',
  bodyBold: 'AtkinsonHyperlegible_700Bold',
} as const;

export function bandPalette(band: HealthBand): {
  fg: string;
  wash: string;
  label: string;
} {
  switch (band) {
    case 'healthy':
      return { fg: COLORS.sage, wash: COLORS.sageWash, label: 'Healthy' };
    case 'due_soon':
      return { fg: COLORS.ochre, wash: COLORS.ochreWash, label: 'Due Soon' };
    case 'overdue':
      return {
        fg: COLORS.terracotta,
        wash: COLORS.terracottaWash,
        label: 'Needs Care',
      };
    case 'critical':
      return {
        fg: COLORS.terracotta,
        wash: COLORS.terracottaWash,
        label: 'Overdue',
      };
  }
}

export function formatInrRange(min: number, max: number): string {
  const fmt = (n: number) => `₹${n.toLocaleString('en-IN')}`;
  return `${fmt(min)} – ${fmt(max)}`;
}

export function relativeAgeLabel(timestampMs?: number | null): string {
  if (!timestampMs) return 'Not checked yet';
  const days = Math.max(0, Math.floor((Date.now() - timestampMs) / 86_400_000));
  if (days === 0) return 'Done today';
  if (days === 1) return 'Yesterday';
  if (days < 14) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 8) return `${weeks} weeks ago`;
  const months = Math.floor(days / 30);
  return `${months} ${months === 1 ? 'month' : 'months'} ago`;
}
