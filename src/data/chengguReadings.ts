import { READINGS_HIGH } from './chengguReadingsHigh';
import { READINGS_LOW } from './chengguReadingsLow';
import { TIER_META, tierForQian } from './chengguTables';
import type { WeightTierEntry } from '../types/chenggu';

const COMBINED = {
  ...READINGS_LOW,
  ...READINGS_HIGH,
};

export const ALL_WEIGHT_TIERS: WeightTierEntry[] = Array.from({ length: 52 }, (_, idx) => {
  const weightQian = 21 + idx;
  const entry = COMBINED[weightQian] ?? COMBINED[50];
  const tier = tierForQian(weightQian);
  return {
    weightQian,
    tier,
    tierLabelZh: TIER_META[tier].zh,
    tierLabelEn: TIER_META[tier].en,
    male: entry.male,
    female: entry.female,
  };
});

export function getWeightTierEntry(weightQian: number): WeightTierEntry {
  const clamped = Math.min(72, Math.max(21, Math.round(weightQian)));
  return ALL_WEIGHT_TIERS[clamped - 21] ?? ALL_WEIGHT_TIERS[0];
}
