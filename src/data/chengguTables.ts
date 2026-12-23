import type { FortuneTierKey, HourBranchInfo } from '../types/chenggu';

/**
 * Standard Yuan Tiangang (袁天罡称骨算命) 60-Jiazi year bone weights in integer qian.
 * 10 qian = 1 liang (e.g. 12 = 1.2 liang / 一两二钱, 9 = 0.9 liang / 九钱).
 */
export const YEAR_WEIGHT_QIAN: Record<string, number> = {
  甲子: 12, 乙丑: 9,  丙寅: 6,  丁卯: 7,  戊辰: 12, 己巳: 5,
  庚午: 9,  辛未: 8,  壬申: 7,  癸酉: 8,  甲戌: 15, 乙亥: 9,
  丙子: 16, 丁丑: 8,  戊寅: 8,  己卯: 19, 庚辰: 12, 辛巳: 6,
  壬午: 8,  癸未: 7,  甲申: 5,  乙酉: 15, 丙戌: 6,  丁亥: 16,
  戊子: 15, 己丑: 7,  庚寅: 9,  辛卯: 12, 壬辰: 10, 癸巳: 7,
  甲午: 15, 乙未: 6,  丙申: 5,  丁酉: 14, 戊戌: 14, 己亥: 9,
  庚子: 7,  辛丑: 7,  壬寅: 9,  癸卯: 12, 甲辰: 8,  乙巳: 7,
  丙午: 13, 丁未: 5,  戊申: 14, 己酉: 5,  庚戌: 9,  辛亥: 17,
  壬子: 5,  癸丑: 7,  甲寅: 12, 乙卯: 8,  丙辰: 8,  丁巳: 6,
  戊午: 19, 己未: 6,  庚申: 8,  辛酉: 16, 壬戌: 10, 癸亥: 6,
};

/**
 * Standard Lunar month weights (1..12) in integer qian.
 */
export const MONTH_WEIGHT_QIAN: Record<number, number> = {
  1: 6,
  2: 7,
  3: 18,
  4: 9,
  5: 5,
  6: 16,
  7: 9,
  8: 15,
  9: 18,
  10: 8,
  11: 9,
  12: 5,
};

/**
 * Standard Lunar day weights (1..30) in integer qian.
 */
export const DAY_WEIGHT_QIAN: Record<number, number> = {
  1: 5,  2: 10, 3: 8,  4: 15, 5: 16, 6: 15, 7: 8,  8: 16, 9: 8,  10: 16,
  11: 9, 12: 17, 13: 8, 14: 17, 15: 10, 16: 8, 17: 9, 18: 18, 19: 5, 20: 15,
  21: 10, 22: 9, 23: 8, 24: 9, 25: 15, 26: 17, 27: 7, 28: 8, 29: 16, 30: 6,
};

/**
 * Standard 12 earthly branches (十二时辰) bone weights in integer qian.
 */
export const HOUR_BRANCHES: HourBranchInfo[] = [
  { index: 0,  zh: '子时', en: 'Zi',   pinyin: 'Zǐ',   range: '23:00–00:59', weightQian: 16 },
  { index: 1,  zh: '丑时', en: 'Chou', pinyin: 'Chǒu', range: '01:00–02:59', weightQian: 6  },
  { index: 2,  zh: '寅时', en: 'Yin',  pinyin: 'Yín',  range: '03:00–04:59', weightQian: 7  },
  { index: 3,  zh: '卯时', en: 'Mao',  pinyin: 'Mǎo',  range: '05:00–06:59', weightQian: 10 },
  { index: 4,  zh: '辰时', en: 'Chen', pinyin: 'Chén', range: '07:00–08:59', weightQian: 9  },
  { index: 5,  zh: '巳时', en: 'Si',   pinyin: 'Sì',   range: '09:00–10:59', weightQian: 16 },
  { index: 6,  zh: '午时', en: 'Wu',   pinyin: 'Wǔ',   range: '11:00–12:59', weightQian: 10 },
  { index: 7,  zh: '未时', en: 'Wei',  pinyin: 'Wèi',  range: '13:00–14:59', weightQian: 8  },
  { index: 8,  zh: '申时', en: 'Shen', pinyin: 'Shēn', range: '15:00–16:59', weightQian: 8  },
  { index: 9,  zh: '酉时', en: 'You',  pinyin: 'Yǒu',  range: '17:00–18:59', weightQian: 9  },
  { index: 10, zh: '戌时', en: 'Xu',   pinyin: 'Xū',   range: '19:00–20:59', weightQian: 6  },
  { index: 11, zh: '亥时', en: 'Hai',  pinyin: 'Hài',  range: '21:00–22:59', weightQian: 6  },
];

export const LUNAR_MONTH_NAMES_ZH = [
  '正月', '二月', '三月', '四月', '五月', '六月',
  '七月', '八月', '九月', '十月', '冬月', '腊月',
];

export const LUNAR_DAY_NAMES_ZH = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
];

export const ZODIAC_MAP_EN: Record<string, string> = {
  鼠: 'Rat', 牛: 'Ox', 虎: 'Tiger', 兔: 'Rabbit',
  龙: 'Dragon', 蛇: 'Snake', 马: 'Horse', 羊: 'Goat',
  猴: 'Monkey', 鸡: 'Rooster', 狗: 'Dog', 猪: 'Pig',
};

const CN_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

export function formatQianZh(qian: number): string {
  const safe = Math.max(0, Math.round(qian));
  const liang = Math.floor(safe / 10);
  const rem = safe % 10;
  if (liang === 0) {
    return `${CN_DIGITS[rem]}钱`;
  }
  if (rem === 0) {
    return `${CN_DIGITS[liang]}两`;
  }
  return `${CN_DIGITS[liang]}两${CN_DIGITS[rem]}钱`;
}

export function formatQianEn(qian: number): string {
  const safe = Math.max(0, Math.round(qian));
  const liang = Math.floor(safe / 10);
  const rem = safe % 10;
  if (liang === 0) {
    return `${rem} Qian`;
  }
  return `${liang}.${rem} Liang`;
}

export function formatQianDecimal(qian: number): string {
  return (Math.max(0, Math.round(qian)) / 10).toFixed(1);
}

export const TIER_META: Record<FortuneTierKey, { zh: string; en: string }> = {
  modest:     { zh: '磨砺之格', en: 'Tempered' },
  balanced:   { zh: '安稳之格', en: 'Balanced' },
  prosperous: { zh: '小康福禄', en: 'Prosperous' },
  noble:      { zh: '显达贵格', en: 'Noble' },
  sovereign:  { zh: '至贵上格', en: 'Sovereign' },
};

export function tierForQian(weightQian: number): FortuneTierKey {
  if (weightQian <= 31) return 'modest';
  if (weightQian <= 42) return 'balanced';
  if (weightQian <= 52) return 'prosperous';
  if (weightQian <= 64) return 'noble';
  return 'sovereign';
}
