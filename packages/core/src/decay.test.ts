import { describe, expect, test } from 'bun:test';
import {
  aggregateHealth,
  bandForScore,
  initialWearFromSwipe,
  taskHealthScore,
  warrantyCheckScore,
} from './decay';

describe('Decay & Home Health Score Algorithm', () => {
  test('maps piecewise wear ratios to calm non-linear scores', () => {
    expect(taskHealthScore(0)).toBe(100);
    expect(taskHealthScore(0.4)).toBe(91);
    expect(taskHealthScore(0.7)).toBe(85);
    expect(taskHealthScore(1.0)).toBe(60);
    expect(taskHealthScore(1.07)).toBe(53);
    expect(taskHealthScore(2.5)).toBeLessThan(10);
  });

  test('seeds Day-1 wear accurately from swipe deck', () => {
    expect(taskHealthScore(initialWearFromSwipe('knew'))).toBe(93);
    expect(taskHealthScore(initialWearFromSwipe('didnt_know'))).toBe(55);
    expect(bandForScore(55)).toBe('overdue');
  });

  test('triggers pre-warranty-expiry checkups in final 35 days (including 31-day months)', () => {
    expect(warrantyCheckScore(45, false)).toBeNull();
    expect(warrantyCheckScore(31, false)).toBe(80);
    expect(warrantyCheckScore(30, false)).toBe(80);
    expect(warrantyCheckScore(15, false)).toBe(53);
    expect(warrantyCheckScore(5, false)).toBe(34);
    expect(warrantyCheckScore(10, true)).toBeNull();
  });

  test('reproduces worked household snapshot from DECAY_ALGORITHM.md', () => {
    const snapshot = [
      { score: 91, criticality: 2 as const }, // Dyson
      { score: 53, criticality: 3 as const }, // Bosch
      { score: 72, criticality: 3 as const }, // Scooty
      { score: 90, criticality: 3 as const }, // Car
      { score: 93, criticality: 2 as const }, // 15" MacBook Pro
      { score: 93, criticality: 1 as const }, // Phones
    ];
    expect(aggregateHealth(snapshot)).toBe(73);

    // Completing Bosch task (53 -> 100) lifts Home Health from 73 -> 85
    const afterBoschClean = snapshot.map((item, idx) =>
      idx === 1 ? { ...item, score: 100 } : item
    );
    expect(aggregateHealth(afterBoschClean)).toBe(85);
  });
});
