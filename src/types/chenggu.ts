export type Gender = 'male' | 'female';
export type EditionMode = 'male' | 'female' | 'both';
export type CalendarType = 'solar' | 'lunar';
export type LanguageMode = 'both' | 'zh' | 'en';
export type AppTab = 'calc' | 'library' | 'saved' | 'compare';
export type FortuneTierKey = 'modest' | 'balanced' | 'prosperous' | 'noble' | 'sovereign';

export interface BirthInput {
  name: string;
  gender: EditionMode;
  calendar: CalendarType;
  year: number;
  month: number;
  day: number;
  isLeapMonth: boolean;
  hourBranchIndex: number; // 0 (Zi) to 11 (Hai)
}

export interface HourBranchInfo {
  index: number;
  zh: string;
  en: string;
  pinyin: string;
  range: string;
  weightQian: number; // integer qian (10 qian = 1 liang)
}

export interface LunarPillarSummary {
  solarYear: number;
  solarMonth: number;
  solarDay: number;
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  lunarMonthRaw: number; // negative when leap month in lunar-javascript
  isLeapMonth: boolean;
  leapAdjustedMonth: number;
  yearGanZhi: string;
  monthGanZhi: string;
  dayGanZhi: string;
  hourGanZhi: string;
  zodiacZh: string;
  zodiacEn: string;
  lunarDateZh: string;
  lunarDateEn: string;
  solarDateLabel: string;
}

export interface WeightBreakdown {
  yearQian: number;
  monthQian: number;
  dayQian: number;
  hourQian: number;
  totalQian: number;
  clampedQian: number; // always 21..72 for lookup
}

export interface GenderReading {
  titleZh: string;
  titleEn: string;
  poemZh: string[]; // 4 classical lines
  poemEn: string[]; // 4 English poetic lines
  summaryZh: string;
  summaryEn: string;
  lifePathZh: string;
  lifePathEn: string;
  wealthZh: string;
  wealthEn: string;
  careerZh: string;
  careerEn: string;
  marriageZh: string;
  marriageEn: string;
  familyZh: string;
  familyEn: string;
  longevityZh: string;
  longevityEn: string;
  blessingScore: number; // 1..100 traditional fortune index
}

export interface WeightTierEntry {
  weightQian: number; // 21..72
  tier: FortuneTierKey;
  tierLabelZh: string;
  tierLabelEn: string;
  male: GenderReading;
  female: GenderReading;
}

export interface AIInsight {
  overviewZh: string;
  overviewEn: string;
  careerZh: string;
  careerEn: string;
  wealthZh: string;
  wealthEn: string;
  relationshipsZh: string;
  relationshipsEn: string;
  adviceZh: string;
  adviceEn: string;
  generatedAt: number;
}

export interface CalculationResult {
  input: BirthInput;
  pillar: LunarPillarSummary;
  weights: WeightBreakdown;
  tierEntry: WeightTierEntry;
  reading: GenderReading;
  calculatedAt: number;
}

export interface SavedReading {
  id: string;
  label: string;
  createdAt: number;
  result: CalculationResult;
  aiInsight?: AIInsight;
}
