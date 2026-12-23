import {
  Bookmark,
  BookmarkCheck,
  GitCompareArrows,
  ImageDown,
  RotateCcw,
} from 'lucide-react';
import { getTraditionalAnnotation } from '../data/chengguAnnotations';
import {
  formatQianDecimal,
  formatQianEn,
  formatQianZh,
} from '../data/chengguTables';
import type {
  CalculationResult,
  EditionMode,
  Gender,
  LanguageMode,
} from '../types/chenggu';

interface ReadingResultViewProps {
  result: CalculationResult;
  lang: LanguageMode;
  isSaved: boolean;
  onEditionChange: (edition: EditionMode) => void;
  onSave: () => void;
  onOpenCompare: () => void;
  onOpenExport: () => void;
  onRecalculate: () => void;
}

function DualLine({
  lang,
  zh,
  en,
  classNameZh = 'text-[15px] leading-relaxed text-[#1E1B18]',
  classNameEn = 'text-[14px] leading-relaxed text-[#5B534A]',
}: {
  lang: LanguageMode;
  zh: string;
  en: string;
  classNameZh?: string;
  classNameEn?: string;
}) {
  return (
    <div className="space-y-1.5">
      {lang !== 'en' && <p className={classNameZh}>{zh}</p>}
      {lang !== 'zh' && <p className={classNameEn}>{en}</p>}
    </div>
  );
}

export function ReadingResultView({
  result,
  lang,
  isSaved,
  onEditionChange,
  onSave,
  onOpenCompare,
  onOpenExport,
  onRecalculate,
}: ReadingResultViewProps) {
  const { weights, pillar, tierEntry, input } = result;
  const edition: EditionMode = input.gender;
  const primaryGender: Gender = edition === 'female' ? 'female' : 'male';
  const activeReading = edition === 'female' ? tierEntry.female : tierEntry.male;
  const visibleGenders: Gender[] =
    edition === 'both' ? ['male', 'female'] : [primaryGender];

  const weightZh = formatQianZh(weights.totalQian);
  const weightEn = formatQianEn(weights.totalQian);

  const dimensions = [
    { zhLabel: '一生总论', enLabel: 'Life Path', zh: activeReading.lifePathZh, en: activeReading.lifePathEn },
    { zhLabel: '财运走势', enLabel: 'Wealth', zh: activeReading.wealthZh, en: activeReading.wealthEn },
    { zhLabel: '事业方向', enLabel: 'Career', zh: activeReading.careerZh, en: activeReading.careerEn },
    { zhLabel: '婚姻感情', enLabel: 'Marriage', zh: activeReading.marriageZh, en: activeReading.marriageEn },
    { zhLabel: '六亲助力', enLabel: 'Family', zh: activeReading.familyZh, en: activeReading.familyEn },
    { zhLabel: '健康寿元', enLabel: 'Longevity', zh: activeReading.longevityZh, en: activeReading.longevityEn },
  ];

  const breakdownRows = [
    {
      labelZh: '年骨重',
      labelEn: 'Year',
      pillar: `${pillar.yearGanZhi}${pillar.zodiacZh}`,
      qian: weights.yearQian,
    },
    {
      labelZh: '月骨重',
      labelEn: 'Month',
      pillar: `${pillar.leapAdjustedMonth}月`,
      qian: weights.monthQian,
    },
    {
      labelZh: '日骨重',
      labelEn: 'Day',
      pillar: `${pillar.lunarDay}日`,
      qian: weights.dayQian,
    },
    {
      labelZh: '时骨重',
      labelEn: 'Hour',
      pillar: pillar.hourGanZhi,
      qian: weights.hourQian,
    },
  ];

  const editionLabel =
    edition === 'both'
      ? lang === 'en' ? 'Male & Female' : lang === 'zh' ? '男女双版' : '男女双版 · Both'
      : edition === 'male'
        ? lang === 'en' ? 'Male Edition' : lang === 'zh' ? '男命' : '男命 · Male'
        : lang === 'en' ? 'Female Edition' : lang === 'zh' ? '女命' : '女命 · Female';

  return (
    <div className="space-y-6">
      {/* Primary Seal & Weight Header Card */}
      <section className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl overflow-hidden">
        <div className="relative px-5 pt-6 pb-5 sm:px-8 sm:pt-8 sm:pb-6 border-b border-[#DCD3C3]">
          <img
            src="/src/assets/images/ink_mountain_header_1798017676133.jpg"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-right opacity-35"
          />
          <div className="relative flex items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs text-[#7A5C32] font-medium">
                {input.name ? `${input.name} · ` : ''}
                {editionLabel}
                <span className="mx-1.5" aria-hidden="true">·</span>
                {lang === 'en' ? tierEntry.tierLabelEn : lang === 'zh' ? tierEntry.tierLabelZh : `${tierEntry.tierLabelZh} · ${tierEntry.tierLabelEn}`}
              </p>

              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                {lang !== 'en' && (
                  <h2 className="font-serif-zh text-4xl sm:text-5xl font-bold text-[#1E1B18] tracking-tight">
                    {weightZh}
                  </h2>
                )}
                {lang !== 'zh' && (
                  <span className={`font-serif-display ${lang === 'en' ? 'text-4xl sm:text-5xl font-bold text-[#1E1B18]' : 'text-2xl text-[#5B534A]'} tabular-nums`}>
                    {weightEn}
                  </span>
                )}
                <span className="text-xs font-medium text-[#766D62] tabular-nums">
                  ({weights.totalQian} {lang === 'en' ? 'qian' : '钱'})
                </span>
              </div>

              <p className="text-xs text-[#5B534A] tabular-nums">
                {pillar.solarDateLabel}
                <span className="mx-1.5" aria-hidden="true">·</span>
                {lang === 'en' ? pillar.lunarDateEn : pillar.lunarDateZh}
              </p>
            </div>

            {/* Traditional Square Cinnabar Seal */}
            <div
              className="seal-stamp shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-sm flex flex-col items-center justify-center font-serif-zh text-base sm:text-lg font-bold leading-none select-none"
              aria-hidden="true"
            >
              <span>骨</span>
              <span className="mt-0.5">重</span>
            </div>
          </div>

          {/* Fortune Title & Blessing Balance Bar */}
          <div className="relative mt-5 pt-4 border-t border-[#DCD3C3]/80 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <div>
                {lang !== 'en' && (
                  <p className="font-serif-zh text-xl font-semibold text-[#1E1B18]">
                    {activeReading.titleZh}
                  </p>
                )}
                {lang !== 'zh' && (
                  <p className="font-serif-display italic text-lg text-[#5B534A]">
                    {activeReading.titleEn}
                  </p>
                )}
              </div>

              {/* Quick In-Result Edition Toggle */}
              <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#F1ECE0] border border-[#DCD3C3]">
                {(['male', 'female', 'both'] as EditionMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onEditionChange(mode)}
                    className={`min-h-[32px] px-2.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      edition === mode
                        ? 'bg-[#FCF9F4] text-[#9E2A2B] border border-[#DCD3C3]'
                        : 'text-[#5B534A] hover:text-[#1E1B18]'
                    }`}
                  >
                    {mode === 'male'
                      ? lang === 'en' ? 'Male' : '男命'
                      : mode === 'female'
                        ? lang === 'en' ? 'Female' : '女命'
                        : lang === 'en' ? 'Both' : '双版'}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:w-44 space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#5B534A]">
                <span>{lang === 'zh' ? '传统福气指数' : lang === 'en' ? 'Fortune Index' : '福气指数 · Index'}</span>
                <span className="font-semibold text-[#1E1B18] tabular-nums">{activeReading.blessingScore} / 100</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#E5DEC9] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#9E2A2B] transition-all duration-300"
                  style={{ width: `${activeReading.blessingScore}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 4-Part Bone Weight Formula Breakdown */}
        <div className="grid grid-cols-4 divide-x divide-[#DCD3C3] bg-[#F5F0E5]">
          {breakdownRows.map((item) => (
            <div key={item.labelEn} className="px-2 py-3.5 sm:px-4 text-center space-y-0.5">
              <p className="text-[11px] sm:text-xs text-[#7A5C32] font-medium">
                {lang === 'zh' ? item.labelZh : lang === 'en' ? item.labelEn : `${item.labelZh}·${item.labelEn}`}
              </p>
              <p className="font-serif-zh text-base sm:text-lg font-semibold text-[#1E1B18] tabular-nums">
                {formatQianDecimal(item.qian)}
                <span className="text-xs font-normal text-[#5B534A] ml-0.5">{lang === 'en' ? '' : '两'}</span>
              </p>
              <p className="text-[11px] text-[#766D62] tabular-nums truncate">{item.pillar}</p>
            </div>
          ))}
        </div>

        {/* Subtle Day 26 alignment note */}
        {pillar.lunarDay === 26 && (
          <div className="px-4 py-2 border-t border-[#DCD3C3] bg-[#F8F5EE] text-[11px] text-[#766D62] text-center">
            {lang === 'en'
              ? 'Aligned with sanzang5.com: Lunar Day 26 is weighted at 1.7 Liang (17 qian).'
              : '已对齐三藏称骨规则：农历廿六按 1.7 两（17 钱）计重。'}
          </div>
        )}

        {/* Action Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-[#DCD3C3] border-t border-[#DCD3C3] bg-[#FCF9F4]">
          <button
            type="button"
            onClick={onSave}
            className="min-h-[46px] px-3 flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-[#1E1B18] hover:bg-[#F5F0E5] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isSaved ? <BookmarkCheck className="w-4 h-4 text-[#9E2A2B]" /> : <Bookmark className="w-4 h-4" />}
            <span>{isSaved ? (lang === 'zh' ? '已保存' : 'Saved') : (lang === 'zh' ? '保存记录' : 'Save')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="min-h-[46px] px-3 flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-[#1E1B18] hover:bg-[#F5F0E5] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ImageDown className="w-4 h-4" />
            <span>{lang === 'zh' ? '导出卡片' : 'Export Card'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCompare}
            className="min-h-[46px] px-3 flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-[#1E1B18] hover:bg-[#F5F0E5] transition-colors cursor-pointer whitespace-nowrap"
          >
            <GitCompareArrows className="w-4 h-4" />
            <span>{lang === 'zh' ? '对比记录' : 'Compare'}</span>
          </button>

          <button
            type="button"
            onClick={onRecalculate}
            className="min-h-[46px] px-3 flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-[#5B534A] hover:text-[#1E1B18] hover:bg-[#F5F0E5] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{lang === 'zh' ? '重新测算' : 'Reset'}</span>
          </button>
        </div>
      </section>

      {/* Classical Yuan Tiangang Poetic Verse (Displays Male, Female, or Both) */}
      <section className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl px-6 py-7 sm:px-10 sm:py-8 text-center space-y-6">
        <p className="text-xs font-medium text-[#7A5C32]">
          {lang === 'zh' ? '袁天罡称骨歌诀' : lang === 'en' ? 'Yuan Tiangang Classical Verse' : '袁天罡称骨歌诀 · Classical Verse'}
        </p>

        {visibleGenders.map((g, idx) => {
          const r = g === 'male' ? tierEntry.male : tierEntry.female;
          const note = getTraditionalAnnotation(tierEntry, g);
          return (
            <div
              key={g}
              className={`space-y-4 ${idx > 0 ? 'pt-6 border-t border-[#DCD3C3]' : ''}`}
            >
              {edition === 'both' && (
                <p className="font-serif-zh text-sm font-semibold text-[#9E2A2B]">
                  {g === 'male' ? '【男命】 · Male Edition' : '【女命】 · Female Edition'}
                </p>
              )}

              {lang !== 'en' && (
                <div className="space-y-2 font-serif-zh text-xl sm:text-2xl font-semibold text-[#1E1B18] tracking-wide">
                  {note.verifiedSanzang5 ? (
                    <p className="leading-relaxed max-w-xl mx-auto">{note.poemTextZh}</p>
                  ) : (
                    r.poemZh.map((line) => <p key={line}>{line}</p>)
                  )}
                </div>
              )}

              {lang === 'both' && <div className="w-16 h-px bg-[#DCD3C3] mx-auto" />}

              {lang !== 'zh' && (
                <div className="space-y-1.5 font-serif-display italic text-lg sm:text-xl text-[#5B534A] max-w-lg mx-auto">
                  {note.verifiedSanzang5 ? (
                    <p className="leading-relaxed">{note.poemTextEn}</p>
                  ) : (
                    r.poemEn.map((line) => <p key={line}>{line}</p>)
                  )}
                </div>
              )}
            </div>
          );
        })}

        <div className="pt-4 border-t border-[#DCD3C3] max-w-2xl mx-auto">
          <DualLine
            lang={lang}
            zh={activeReading.summaryZh}
            en={activeReading.summaryEn}
            classNameZh="text-[15px] leading-relaxed text-[#3D3731]"
            classNameEn="text-[14px] leading-relaxed text-[#5B534A]"
          />
        </div>
      </section>

      {/* Traditional Sanzang5 Verbatim Annotation (经典原注 / 注解) */}
      <section className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#DCD3C3]">
          <h3 className="font-serif-zh text-lg font-semibold text-[#1E1B18]">
            {lang === 'zh'
              ? '经典原注与称骨歌详解'
              : lang === 'en'
                ? 'Traditional Annotation & Commentary'
                : '经典原注 · Traditional Annotation'}
          </h3>
          <span className="text-xs text-[#7A5C32]">
            {weightZh} · {lang === 'en' ? 'Classic Lore' : '传统注疏'}
          </span>
        </div>

        <div className="space-y-4">
          {visibleGenders.map((g) => {
            const note = getTraditionalAnnotation(tierEntry, g);
            return (
              <div
                key={`note-${g}`}
                className="rounded-xl bg-[#F5F0E5] border border-[#DCD3C3] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-serif-zh text-sm font-semibold text-[#9E2A2B]">
                    {g === 'male'
                      ? lang === 'en' ? 'Male · Classic Note' : '【男命 · 注解】'
                      : lang === 'en' ? 'Female · Classic Note' : '【女命 · 注解】'}
                  </p>
                  {note.classicLabelZh && (
                    <span className="text-xs text-[#766D62]">
                      {lang === 'en' ? note.classicLabelEn : note.classicLabelZh}
                    </span>
                  )}
                </div>

                <DualLine
                  lang={lang}
                  zh={note.annotationZh}
                  en={note.annotationEn}
                  classNameZh="font-serif-zh text-[15px] leading-[1.85] text-[#1E1B18]"
                  classNameEn="text-[13.5px] leading-relaxed text-[#5B534A]"
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Detailed Classical Dimensions */}
      <section className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl divide-y divide-[#DCD3C3]">
        <div className="px-5 py-4 sm:px-7">
          <h3 className="font-serif-zh text-lg font-semibold text-[#1E1B18]">
            {lang === 'zh' ? '现代分项详批' : lang === 'en' ? 'Structured Life Dimensions' : '分项详批 · Life Dimensions'}
          </h3>
        </div>

        <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 divide-[#DCD3C3]">
          {dimensions.map((dim, idx) => (
            <div
              key={dim.enLabel}
              className={`p-5 sm:px-7 sm:py-5 space-y-2 ${
                idx % 2 === 1 ? 'sm:border-l sm:border-[#DCD3C3]' : ''
              } ${idx >= 2 ? 'sm:border-t sm:border-[#DCD3C3]' : ''}`}
            >
              <h4 className="text-xs font-semibold text-[#9E2A2B]">
                {lang === 'zh' ? dim.zhLabel : lang === 'en' ? dim.enLabel : `${dim.zhLabel} · ${dim.enLabel}`}
              </h4>
              <DualLine lang={lang} zh={dim.zh} en={dim.en} />
            </div>
          ))}
        </div>
      </section>

      <p className="text-center text-xs text-[#766D62] px-4 leading-relaxed">
        {lang === 'zh'
          ? '民俗提示：称骨算命属中国传统民俗文化，仅供文化体验与自我观照参考。'
          : 'Note: Yuan Tiangang bone weight reading is a classical folk tradition presented for cultural appreciation and personal reflection.'}
      </p>
    </div>
  );
}
