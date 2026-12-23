import { Lunar, LunarMonth, LunarYear, Solar } from 'lunar-javascript';
import {
  DAY_WEIGHT_QIAN,
  HOUR_BRANCHES,
  LUNAR_DAY_NAMES_ZH,
  LUNAR_MONTH_NAMES_ZH,
  MONTH_WEIGHT_QIAN,
  YEAR_WEIGHT_QIAN,
  ZODIAC_MAP_EN,
} from '../data/chengguTables';
import { getWeightTierEntry } from '../data/chengguReadings';
import type {
  BirthInput,
  CalculationResult,
  LunarPillarSummary,
  WeightBreakdown,
} from '../types/chenggu';

export const MIN_YEAR = 1901;
export const MAX_YEAR = 2099;

export function getLeapMonthForLunarYear(year: number): number {
  try {
    return LunarYear.fromYear(year).getLeapMonth();
  } catch {
    return 0;
  }
}

export function getDaysInSolarMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function getDaysInLunarMonth(year: number, month: number, isLeapMonth: boolean): number {
  try {
    const rawMonth = isLeapMonth ? -Math.abs(month) : Math.abs(month);
    const lm = LunarMonth.fromYm(year, rawMonth);
    if (lm) {
      return lm.getDayCount();
    }
  } catch {
    // Fallback if invalid leap month requested
  }
  return 29;
}

export function clampBirthInput(input: BirthInput): BirthInput {
  const year = Math.min(MAX_YEAR, Math.max(MIN_YEAR, Math.round(input.year)));
  const month = Math.min(12, Math.max(1, Math.round(input.month)));
  const hourBranchIndex = Math.min(11, Math.max(0, Math.round(input.hourBranchIndex)));

  if (input.calendar === 'solar') {
    const maxDay = getDaysInSolarMonth(year, month);
    return {
      ...input,
      year,
      month,
      day: Math.min(maxDay, Math.max(1, Math.round(input.day))),
      isLeapMonth: false,
      hourBranchIndex,
    };
  }

  const leapMonth = getLeapMonthForLunarYear(year);
  const validLeap = leapMonth > 0 && leapMonth === month ? input.isLeapMonth : false;
  const maxDay = getDaysInLunarMonth(year, month, validLeap);
  return {
    ...input,
    year,
    month,
    day: Math.min(maxDay, Math.max(1, Math.round(input.day))),
    isLeapMonth: validLeap,
    hourBranchIndex,
  };
}

/** Map 12 earthly branch index (0=Zi..11=Hai) to a representative 24-hour clock hour */
function representativeHour(branchIndex: number): number {
  const hours = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
  return hours[branchIndex] ?? 12;
}

export function resolvePillarSummary(rawInput: BirthInput): LunarPillarSummary {
  const input = clampBirthInput(rawInput);
  const clockHour = representativeHour(input.hourBranchIndex);

  let solar: Solar;
  let lunar: Lunar;

  if (input.calendar === 'solar') {
    solar = Solar.fromYmdHms(input.year, input.month, input.day, clockHour, 0, 0);
    lunar = solar.getLunar();
  } else {
    const rawMonth = input.isLeapMonth ? -input.month : input.month;
    lunar = Lunar.fromYmdHms(input.year, rawMonth, input.day, clockHour, 0, 0);
    solar = lunar.getSolar();
  }

  const lunarMonthRaw = lunar.getMonth();
  const isLeapMonth = lunarMonthRaw < 0;
  const absMonth = Math.abs(lunarMonthRaw);
  const lunarDay = lunar.getDay();

  // Traditional Yuan Tiangang / sanzang5 leap month rule:
  // Days 1–15 count as the current month; days 16–30 count as the following month.
  const leapAdjustedMonth = isLeapMonth
    ? lunarDay <= 15
      ? absMonth
      : (absMonth % 12) + 1
    : absMonth;

  const yearGanZhi = lunar.getYearInGanZhi();
  const monthGanZhi = lunar.getMonthInGanZhi();
  const dayGanZhi = lunar.getDayInGanZhi();
  const hourGanZhi = lunar.getTimeInGanZhi();
  const zodiacZh = lunar.getYearShengXiao();
  const zodiacEn = ZODIAC_MAP_EN[zodiacZh] ?? zodiacZh;

  const monthNameZh = `${isLeapMonth ? '闰' : ''}${LUNAR_MONTH_NAMES_ZH[absMonth - 1] ?? `${absMonth}月`}`;
  const dayNameZh = LUNAR_DAY_NAMES_ZH[lunarDay - 1] ?? `${lunarDay}日`;
  const branchInfo = HOUR_BRANCHES[input.hourBranchIndex] ?? HOUR_BRANCHES[0];

  const pad = (n: number) => String(n).padStart(2, '0');
  const solarDateLabel = `${solar.getYear()}-${pad(solar.getMonth())}-${pad(solar.getDay())}`;
  const lunarDateZh = `${lunar.getYear()}年 (${yearGanZhi}${zodiacZh}) ${monthNameZh}${dayNameZh} ${branchInfo.zh}`;
  const lunarDateEn = `Lunar ${lunar.getYear()} (${yearGanZhi} ${zodiacEn}) · ${isLeapMonth ? 'Leap ' : ''}M${absMonth} D${lunarDay} · ${branchInfo.en}`;

  return {
    solarYear: solar.getYear(),
    solarMonth: solar.getMonth(),
    solarDay: solar.getDay(),
    lunarYear: lunar.getYear(),
    lunarMonth: absMonth,
    lunarDay,
    lunarMonthRaw,
    isLeapMonth,
    leapAdjustedMonth,
    yearGanZhi,
    monthGanZhi,
    dayGanZhi,
    hourGanZhi,
    zodiacZh,
    zodiacEn,
    lunarDateZh,
    lunarDateEn,
    solarDateLabel,
  };
}

export function calculateBoneWeight(rawInput: BirthInput): CalculationResult {
  const input = clampBirthInput(rawInput);
  const pillar = resolvePillarSummary(input);

  const yearQian = YEAR_WEIGHT_QIAN[pillar.yearGanZhi] ?? 9;
  const monthQian = MONTH_WEIGHT_QIAN[pillar.leapAdjustedMonth] ?? 9;
  const dayQian = DAY_WEIGHT_QIAN[pillar.lunarDay] ?? 9;
  const hourQian = HOUR_BRANCHES[input.hourBranchIndex]?.weightQian ?? 9;
  const totalQian = yearQian + monthQian + dayQian + hourQian;
  const clampedQian = Math.min(72, Math.max(21, totalQian));

  const weights: WeightBreakdown = {
    yearQian,
    monthQian,
    dayQian,
    hourQian,
    totalQian,
    clampedQian,
  };

  const tierEntry = getWeightTierEntry(clampedQian);
  const reading = input.gender === 'female' ? tierEntry.female : tierEntry.male;

  return {
    input,
    pillar,
    weights,
    tierEntry,
    reading,
    calculatedAt: Date.now(),
  };
}

export function getDefaultBirthInput(): BirthInput {
  return {
    name: '',
    gender: 'male',
    calendar: 'solar',
    year: 1995,
    month: 8,
    day: 15,
    isLeapMonth: false,
    hourBranchIndex: 5, // Si hour (09:00-10:59)
  };
}
