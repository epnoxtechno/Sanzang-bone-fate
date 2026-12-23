import { useMemo, useState } from 'react';
import { ChevronRight, ImageDown, Search, X } from 'lucide-react';
import { ALL_WEIGHT_TIERS } from '../data/chengguReadings';
import { getTraditionalAnnotation } from '../data/chengguAnnotations';
import {
  TIER_META,
  formatQianDecimal,
  formatQianEn,
  formatQianZh,
} from '../data/chengguTables';
import type {
  FortuneTierKey,
  Gender,
  LanguageMode,
  WeightTierEntry,
} from '../types/chenggu';

interface LibraryViewProps {
  lang: LanguageMode;
  onExportTier: (entry: WeightTierEntry, gender: Gender) => void;
}

const TIER_FILTERS: Array<{ key: 'all' | FortuneTierKey; zh: string; en: string }> = [
  { key: 'all', zh: '全部', en: 'All 52' },
  { key: 'modest', zh: TIER_META.modest.zh, en: TIER_META.modest.en },
  { key: 'balanced', zh: TIER_META.balanced.zh, en: TIER_META.balanced.en },
  { key: 'prosperous', zh: TIER_META.prosperous.zh, en: TIER_META.prosperous.en },
  { key: 'noble', zh: TIER_META.noble.zh, en: TIER_META.noble.en },
  { key: 'sovereign', zh: TIER_META.sovereign.zh, en: TIER_META.sovereign.en },
];

export function LibraryView({ lang, onExportTier }: LibraryViewProps) {
  const [gender, setGender] = useState<Gender>('male');
  const [tierFilter, setTierFilter] = useState<'all' | FortuneTierKey>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<WeightTierEntry | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_WEIGHT_TIERS.filter((entry) => {
      if (tierFilter !== 'all' && entry.tier !== tierFilter) return false;
      if (!q) return true;
      const reading = gender === 'male' ? entry.male : entry.female;
      const decimal = formatQianDecimal(entry.weightQian);
      const zhWeight = formatQianZh(entry.weightQian);
      const enWeight = formatQianEn(entry.weightQian).toLowerCase();
      return (
        decimal.includes(q) ||
        zhWeight.includes(q) ||
        enWeight.includes(q) ||
        reading.titleZh.toLowerCase().includes(q) ||
        reading.titleEn.toLowerCase().includes(q) ||
        reading.poemZh.some((l) => l.includes(q)) ||
        reading.poemEn.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [gender, tierFilter, query]);

  const activeEntry = selected ?? filtered[0] ?? null;

  return (
    <div className="space-y-5">
      {/* Controls */}
      <section className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif-zh text-xl font-semibold text-[#1E1B18]">
              {lang === 'zh' ? '五十二骨重典籍' : lang === 'en' ? 'Complete 52-Tier Canon' : '五十二骨重典籍 · 52-Tier Library'}
            </h2>
            <p className="text-xs text-[#5B534A] mt-0.5">
              {lang === 'zh'
                ? '收录二两一钱至七两二钱男女全本歌诀与详批'
                : 'Browse every Yuan Tiangang weight from 2.1 to 7.2 Liang across male and female editions.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F1ECE0] border border-[#DCD3C3] shrink-0">
            <button
              type="button"
              onClick={() => setGender('male')}
              className={`min-h-[40px] px-4 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                gender === 'male'
                  ? 'bg-[#FCF9F4] text-[#9E2A2B] border border-[#DCD3C3]'
                  : 'text-[#5B534A] hover:text-[#1E1B18]'
              }`}
            >
              {lang === 'en' ? 'Male' : lang === 'zh' ? '男命版' : '男命 · Male'}
            </button>
            <button
              type="button"
              onClick={() => setGender('female')}
              className={`min-h-[40px] px-4 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                gender === 'female'
                  ? 'bg-[#FCF9F4] text-[#9E2A2B] border border-[#DCD3C3]'
                  : 'text-[#5B534A] hover:text-[#1E1B18]'
              }`}
            >
              {lang === 'en' ? 'Female' : lang === 'zh' ? '女命版' : '女命 · Female'}
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#766D62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'zh'
                ? '搜索骨重（如 5.3 / 五两三）、标题或诗句…'
                : 'Search weight (e.g. 5.3 / 五两三), title, or verse…'
            }
            className="w-full min-h-[46px] pl-10 pr-10 rounded-xl bg-[#F8F5EE] border border-[#DCD3C3] text-sm text-[#1E1B18] placeholder:text-[#8E8477] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E2A2B]/35 focus-visible:border-[#9E2A2B]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="w-9 h-9 flex items-center justify-center absolute right-1.5 top-1/2 -translate-y-1/2 text-[#5B534A] hover:text-[#1E1B18] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Tier Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {TIER_FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setTierFilter(f.key)}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tierFilter === f.key
                  ? 'bg-[#1E1B18] text-[#FCF9F4]'
                  : 'bg-[#F1ECE0] text-[#5B534A] hover:text-[#1E1B18]'
              }`}
            >
              {lang === 'zh' ? f.zh : lang === 'en' ? f.en : f.key === 'all' ? '全部 · All' : `${f.zh} · ${f.en}`}
            </button>
          ))}
        </div>
      </section>

      {/* Split Layout: List Rail + Desktop Editorial Reader */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-5 bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl divide-y divide-[#DCD3C3] overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5B534A]">
              {lang === 'zh' ? '未找到匹配的骨重条目' : 'No matching bone weight tiers found.'}
            </div>
          ) : (
            filtered.map((entry) => {
              const reading = gender === 'male' ? entry.male : entry.female;
              const isActive = activeEntry?.weightQian === entry.weightQian;
              return (
                <button
                  key={entry.weightQian}
                  type="button"
                  onClick={() => setSelected(entry)}
                  className={`w-full min-h-[64px] px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    isActive ? 'bg-[#F1ECE0]' : 'hover:bg-[#F8F5EE]'
                  }`}
                >
                  <div className="min-w-0 flex items-center gap-3.5">
                    <div className="w-12 shrink-0 text-center">
                      <span className="font-serif-display text-xl font-bold text-[#9E2A2B] tabular-nums">
                        {formatQianDecimal(entry.weightQian)}
                      </span>
                      <span className="block text-[10px] text-[#7A5C32]">
                        {lang === 'en' ? 'Liang' : '两'}
                      </span>
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <p className="font-serif-zh text-[15px] font-semibold text-[#1E1B18] truncate">
                        {lang === 'en' ? reading.titleEn : reading.titleZh}
                      </p>
                      <p className="text-xs text-[#5B534A] truncate tabular-nums">
                        {formatQianZh(entry.weightQian)}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {lang === 'en' ? entry.tierLabelEn : entry.tierLabelZh}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        {reading.blessingScore}
                      </p>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-[#8E8477] shrink-0" />
                </button>
              );
            })
          )}
        </section>

        {/* Desktop Reader Panel */}
        <section className="hidden lg:block lg:col-span-7 sticky top-20">
          {activeEntry && (
            <TierDetailCard
              entry={activeEntry}
              gender={gender}
              lang={lang}
              onExport={() => onExportTier(activeEntry, gender)}
            />
          )}
        </section>
      </div>

      {/* Mobile Reader Modal / Bottom Sheet */}
      {selected && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-[#1E1B18]/45 backdrop-blur-[2px] flex items-end"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-h-[88vh] overflow-y-auto bg-[#F8F5EE] rounded-t-3xl border-t border-[#DCD3C3] pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-[#F8F5EE]/95 backdrop-blur-xs pt-3 pb-2 px-5 flex items-center justify-between border-b border-[#DCD3C3]">
              <div className="w-10" />
              <div className="w-10 h-1 rounded-full bg-[#C6BAA5]" />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close reader"
                className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#5B534A] hover:bg-[#EAE3D3] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4">
              <TierDetailCard
                entry={selected}
                gender={gender}
                lang={lang}
                onExport={() => onExportTier(selected, gender)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TierDetailCard({
  entry,
  gender,
  lang,
  onExport,
}: {
  entry: WeightTierEntry;
  gender: Gender;
  lang: LanguageMode;
  onExport: () => void;
}) {
  const reading = gender === 'male' ? entry.male : entry.female;
  const note = getTraditionalAnnotation(entry, gender);
  return (
    <article className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="flex items-start justify-between gap-4 border-b border-[#DCD3C3] pb-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#7A5C32]">
            {gender === 'male' ? (lang === 'en' ? 'Male Edition' : '男命 · Male') : (lang === 'en' ? 'Female Edition' : '女命 · Female')}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {lang === 'en' ? entry.tierLabelEn : `${entry.tierLabelZh} · ${entry.tierLabelEn}`}
          </p>
          <div className="flex flex-wrap items-baseline gap-2.5">
            {lang !== 'en' && (
              <h3 className="font-serif-zh text-3xl font-bold text-[#1E1B18]">
                {formatQianZh(entry.weightQian)}
              </h3>
            )}
            {lang !== 'zh' && (
              <span className="font-serif-display text-2xl text-[#5B534A] tabular-nums">
                {formatQianEn(entry.weightQian)}
              </span>
            )}
          </div>
          <p className="font-serif-zh text-lg text-[#1E1B18]">
            {lang === 'en' ? reading.titleEn : lang === 'zh' ? reading.titleZh : `${reading.titleZh} · ${reading.titleEn}`}
          </p>
        </div>

        <button
          type="button"
          onClick={onExport}
          className="min-h-[42px] px-3.5 rounded-xl bg-[#F1ECE0] hover:bg-[#E5DEC9] border border-[#DCD3C3] text-xs font-medium text-[#1E1B18] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ImageDown className="w-4 h-4" />
          <span>{lang === 'zh' ? '生成卡片' : 'Card'}</span>
        </button>
      </div>

      {/* Verse */}
      <div className="text-center py-2 space-y-3">
        {lang !== 'en' && (
          <div className="space-y-1.5 font-serif-zh text-xl font-semibold text-[#1E1B18]">
            {note.verifiedSanzang5 ? (
              <p className="leading-relaxed">{note.poemTextZh}</p>
            ) : (
              reading.poemZh.map((line) => <p key={line}>{line}</p>)
            )}
          </div>
        )}
        {lang !== 'zh' && (
          <div className="space-y-1 font-serif-display italic text-lg text-[#5B534A]">
            {note.verifiedSanzang5 ? (
              <p className="leading-relaxed">{note.poemTextEn}</p>
            ) : (
              reading.poemEn.map((line) => <p key={line}>{line}</p>)
            )}
          </div>
        )}
      </div>

      {/* Traditional Annotation Inset */}
      <div className="rounded-xl bg-[#F5F0E5] border border-[#DCD3C3] p-4 space-y-2">
        <p className="font-serif-zh text-xs font-semibold text-[#9E2A2B]">
          {lang === 'en' ? 'Traditional Annotation' : '【经典原注 · 注解】'}
        </p>
        {lang !== 'en' && (
          <p className="font-serif-zh text-sm leading-[1.85] text-[#1E1B18]">
            {note.annotationZh}
          </p>
        )}
        {lang !== 'zh' && (
          <p className="text-xs leading-relaxed text-[#5B534A]">
            {note.annotationEn}
          </p>
        )}
      </div>

      <div className="pt-4 border-t border-[#DCD3C3] space-y-4 text-sm leading-relaxed">
        {[
          { zhLabel: '总论', enLabel: 'Summary', zh: reading.summaryZh, en: reading.summaryEn },
          { zhLabel: '一生', enLabel: 'Life Path', zh: reading.lifePathZh, en: reading.lifePathEn },
          { zhLabel: '财运', enLabel: 'Wealth', zh: reading.wealthZh, en: reading.wealthEn },
          { zhLabel: '事业', enLabel: 'Career', zh: reading.careerZh, en: reading.careerEn },
          { zhLabel: '婚姻', enLabel: 'Marriage', zh: reading.marriageZh, en: reading.marriageEn },
          { zhLabel: '寿元', enLabel: 'Longevity', zh: reading.longevityZh, en: reading.longevityEn },
        ].map((item) => (
          <div key={item.enLabel} className="space-y-1">
            <h4 className="text-xs font-semibold text-[#9E2A2B]">
              {lang === 'zh' ? item.zhLabel : lang === 'en' ? item.enLabel : `${item.zhLabel} · ${item.enLabel}`}
            </h4>
            {lang !== 'en' && <p className="text-[#1E1B18]">{item.zh}</p>}
            {lang !== 'zh' && <p className="text-[#5B534A]">{item.en}</p>}
          </div>
        ))}
      </div>
    </article>
  );
}
