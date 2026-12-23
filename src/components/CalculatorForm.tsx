import { useMemo } from 'react';
import {
  HOUR_BRANCHES,
  LUNAR_DAY_NAMES_ZH,
  LUNAR_MONTH_NAMES_ZH,
  formatQianDecimal,
} from '../data/chengguTables';
import {
  MAX_YEAR,
  MIN_YEAR,
  clampBirthInput,
  getDaysInLunarMonth,
  getDaysInSolarMonth,
  getLeapMonthForLunarYear,
  resolvePillarSummary,
} from '../lib/chengguEngine';
import type { BirthInput, LanguageMode } from '../types/chenggu';

interface CalculatorFormProps {
  input: BirthInput;
  lang: LanguageMode;
  onChange: (next: BirthInput) => void;
  onSubmit: () => void;
}

const YEARS = Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MAX_YEAR - i);

function t(lang: LanguageMode, zh: string, en: string): string {
  if (lang === 'zh') return zh;
  if (lang === 'en') return en;
  return `${zh} · ${en}`;
}

export function CalculatorForm({
  input,
  lang,
  onChange,
  onSubmit,
}: CalculatorFormProps) {
  const safeInput = useMemo(() => clampBirthInput(input), [input]);
  const leapMonthForYear = useMemo(
    () => (safeInput.calendar === 'lunar' ? getLeapMonthForLunarYear(safeInput.year) : 0),
    [safeInput.calendar, safeInput.year]
  );

  const maxDays = useMemo(() => {
    if (safeInput.calendar === 'solar') {
      return getDaysInSolarMonth(safeInput.year, safeInput.month);
    }
    return getDaysInLunarMonth(safeInput.year, safeInput.month, safeInput.isLeapMonth);
  }, [safeInput.calendar, safeInput.year, safeInput.month, safeInput.isLeapMonth]);

  const previewPillar = useMemo(() => resolvePillarSummary(safeInput), [safeInput]);

  const update = (patch: Partial<BirthInput>) => {
    onChange(clampBirthInput({ ...safeInput, ...patch }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl p-5 sm:p-7 space-y-5"
    >
      {/* Optional Name */}
      <div className="space-y-1.5">
        <label
          htmlFor="birth-name"
          className="block text-sm font-medium text-[#1E1B18]"
        >
          {t(lang, '姓名（选填）', 'Name (optional)')}
        </label>
        <input
          id="birth-name"
          type="text"
          maxLength={40}
          value={safeInput.name}
          onChange={(e) => update({ name: e.target.value })}
          placeholder={t(lang, '用于保存与对比记录', 'For saving & comparing readings')}
          className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F8F5EE] border border-[#DCD3C3] text-[15px] text-[#1E1B18] placeholder:text-[#8E8477] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2A2B]/35 focus-visible:border-[#9E2A2B] transition-colors"
        />
      </div>

      {/* Gender Edition */}
      <div className="space-y-1.5">
        <span className="block text-sm font-medium text-[#1E1B18]">
          {t(lang, '性别版本', 'Edition')}
        </span>
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F1ECE0] border border-[#DCD3C3]">
          <button
            type="button"
            onClick={() => update({ gender: 'male' })}
            className={`min-h-[44px] px-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              safeInput.gender === 'male'
                ? 'bg-[#FCF9F4] text-[#9E2A2B] shadow-xs border border-[#DCD3C3]'
                : 'text-[#5B534A] hover:text-[#1E1B18]'
            }`}
          >
            {lang === 'en' ? 'Male' : lang === 'zh' ? '男命' : '男命 · M'}
          </button>
          <button
            type="button"
            onClick={() => update({ gender: 'female' })}
            className={`min-h-[44px] px-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              safeInput.gender === 'female'
                ? 'bg-[#FCF9F4] text-[#9E2A2B] shadow-xs border border-[#DCD3C3]'
                : 'text-[#5B534A] hover:text-[#1E1B18]'
            }`}
          >
            {lang === 'en' ? 'Female' : lang === 'zh' ? '女命' : '女命 · F'}
          </button>
          <button
            type="button"
            onClick={() => update({ gender: 'both' })}
            className={`min-h-[44px] px-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              safeInput.gender === 'both'
                ? 'bg-[#FCF9F4] text-[#9E2A2B] shadow-xs border border-[#DCD3C3]'
                : 'text-[#5B534A] hover:text-[#1E1B18]'
            }`}
          >
            {lang === 'en' ? 'Both' : lang === 'zh' ? '双版' : '双版 · Both'}
          </button>
        </div>
      </div>

      {/* Calendar Type */}
      <div className="space-y-1.5">
        <span className="block text-sm font-medium text-[#1E1B18]">
          {t(lang, '历法选择', 'Calendar')}
        </span>
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F1ECE0] border border-[#DCD3C3]">
          <button
            type="button"
            onClick={() => update({ calendar: 'solar', isLeapMonth: false })}
            className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              safeInput.calendar === 'solar'
                ? 'bg-[#FCF9F4] text-[#1E1B18] shadow-xs border border-[#DCD3C3]'
                : 'text-[#5B534A] hover:text-[#1E1B18]'
            }`}
          >
            {t(lang, '公历 / 阳历', 'Solar')}
          </button>
          <button
            type="button"
            onClick={() => update({ calendar: 'lunar' })}
            className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              safeInput.calendar === 'lunar'
                ? 'bg-[#FCF9F4] text-[#1E1B18] shadow-xs border border-[#DCD3C3]'
                : 'text-[#5B534A] hover:text-[#1E1B18]'
            }`}
          >
            {t(lang, '农历 / 阴历', 'Lunar')}
          </button>
        </div>
      </div>

      {/* Year / Month / Day Pickers */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="space-y-1.5">
          <label htmlFor="birth-year" className="block text-xs font-medium text-[#5B534A]">
            {t(lang, '年', 'Year')}
          </label>
          <select
            id="birth-year"
            value={safeInput.year}
            onChange={(e) => update({ year: Number(e.target.value) })}
            className="w-full min-h-[46px] px-2.5 rounded-xl bg-[#F8F5EE] border border-[#DCD3C3] text-[15px] tabular-nums text-[#1E1B18] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2A2B]/35 focus-visible:border-[#9E2A2B]"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="birth-month" className="block text-xs font-medium text-[#5B534A]">
            {t(lang, '月', 'Month')}
          </label>
          <select
            id="birth-month"
            value={safeInput.month}
            onChange={(e) => {
              const m = Number(e.target.value);
              update({
                month: m,
                isLeapMonth: safeInput.calendar === 'lunar' && leapMonthForYear === m ? safeInput.isLeapMonth : false,
              });
            }}
            className="w-full min-h-[46px] px-2.5 rounded-xl bg-[#F8F5EE] border border-[#DCD3C3] text-[15px] tabular-nums text-[#1E1B18] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2A2B]/35 focus-visible:border-[#9E2A2B]"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                {safeInput.calendar === 'lunar' && lang !== 'en'
                  ? LUNAR_MONTH_NAMES_ZH[m - 1]
                  : `${m}${lang === 'zh' ? '月' : ''}`}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="birth-day" className="block text-xs font-medium text-[#5B534A]">
            {t(lang, '日', 'Day')}
          </label>
          <select
            id="birth-day"
            value={safeInput.day}
            onChange={(e) => update({ day: Number(e.target.value) })}
            className="w-full min-h-[46px] px-2.5 rounded-xl bg-[#F8F5EE] border border-[#DCD3C3] text-[15px] tabular-nums text-[#1E1B18] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2A2B]/35 focus-visible:border-[#9E2A2B]"
          >
            {Array.from({ length: maxDays }, (_, i) => i + 1).map((d) => (
              <option key={d} value={d}>
                {safeInput.calendar === 'lunar' && lang !== 'en'
                  ? LUNAR_DAY_NAMES_ZH[d - 1]
                  : `${d}${lang === 'zh' ? '日' : ''}`}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Leap Month Toggle (only when lunar year contains leap month matching selected month) */}
      {safeInput.calendar === 'lunar' && leapMonthForYear > 0 && leapMonthForYear === safeInput.month && (
        <label className="flex items-center gap-3 min-h-[44px] px-3.5 rounded-xl bg-[#F1ECE0] border border-[#DCD3C3] cursor-pointer text-sm text-[#1E1B18]">
          <input
            type="checkbox"
            checked={safeInput.isLeapMonth}
            onChange={(e) => update({ isLeapMonth: e.target.checked })}
            className="w-4 h-4 accent-[#9E2A2B]"
          />
          <span>
            {t(
              lang,
              `闰${LUNAR_MONTH_NAMES_ZH[leapMonthForYear - 1]}（该年有闰月）`,
              `Leap Month ${leapMonthForYear} (this lunar year includes a leap month)`
            )}
          </span>
        </label>
      )}

      {/* Birth Hour Branch Selector */}
      <div className="space-y-1.5">
        <label htmlFor="birth-hour" className="block text-sm font-medium text-[#1E1B18]">
          {t(lang, '出生时辰', 'Birth Hour Branch')}
        </label>
        <select
          id="birth-hour"
          value={safeInput.hourBranchIndex}
          onChange={(e) => update({ hourBranchIndex: Number(e.target.value) })}
          className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F8F5EE] border border-[#DCD3C3] text-[15px] tabular-nums text-[#1E1B18] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2A2B]/35 focus-visible:border-[#9E2A2B]"
        >
          {HOUR_BRANCHES.map((branch) => (
            <option key={branch.index} value={branch.index}>
              {lang === 'zh'
                ? `${branch.zh} (${branch.range}) · ${formatQianDecimal(branch.weightQian)} 两`
                : lang === 'en'
                  ? `${branch.en} (${branch.range}) · ${formatQianDecimal(branch.weightQian)} Liang`
                  : `${branch.zh} ${branch.en} (${branch.range}) · ${formatQianDecimal(branch.weightQian)} Liang`}
            </option>
          ))}
        </select>
      </div>

      {/* Live Alternate Calendar Conversion Preview */}
      <div className="pt-3 border-t border-[#DCD3C3] text-xs text-[#5B534A] space-y-1 tabular-nums">
        {lang !== 'en' && (
          <p>
            <span className="text-[#7A5C32] font-medium">换算：</span>
            {previewPillar.solarDateLabel} · {previewPillar.lunarDateZh}
          </p>
        )}
        {lang !== 'zh' && (
          <p>
            <span className="text-[#7A5C32] font-medium">Converted: </span>
            {previewPillar.solarDateLabel} · {previewPillar.lunarDateEn}
          </p>
        )}
        {previewPillar.isLeapMonth && (
          <p className="text-[#766D62]">
            {t(
              lang,
              '闰月按传统规则：初一至十五归当月，十六至三十归下月。',
              'Traditional leap-month rule: days 1–15 use the current month; days 16–30 use the next.'
            )}
          </p>
        )}
      </div>

      {/* Primary Action */}
      <button
        type="submit"
        className="w-full min-h-[50px] px-6 rounded-xl bg-[#9E2A2B] hover:bg-[#822122] active:scale-[0.99] text-[#FCF9F4] text-[15px] font-semibold tracking-wide transition-all cursor-pointer whitespace-nowrap"
      >
        {t(lang, '立即称骨详批', 'Calculate Bone Weight')}
      </button>
    </form>
  );
}
