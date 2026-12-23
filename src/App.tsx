import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Calculator,
  GitCompareArrows,
} from 'lucide-react';
import { CalculatorForm } from './components/CalculatorForm';
import { CardExportSheet } from './components/CardExportSheet';
import { LibraryView } from './components/LibraryView';
import { ReadingResultView } from './components/ReadingResultView';
import { CompareView, SavedReadingsView } from './components/SavedAndCompareView';
import {
  calculateBoneWeight,
  getDefaultBirthInput,
} from './lib/chengguEngine';
import {
  loadLanguageMode,
  loadSavedReadings,
  persistLanguageMode,
  persistSavedReadings,
} from './lib/storage';
import type {
  AppTab,
  BirthInput,
  CalculationResult,
  EditionMode,
  Gender,
  LanguageMode,
  SavedReading,
  WeightTierEntry,
} from './types/chenggu';

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function sameBirth(a: BirthInput, b: BirthInput): boolean {
  return (
    a.gender === b.gender &&
    a.calendar === b.calendar &&
    a.year === b.year &&
    a.month === b.month &&
    a.day === b.day &&
    a.isLeapMonth === b.isLeapMonth &&
    a.hourBranchIndex === b.hourBranchIndex
  );
}

export default function App() {
  const [tab, setTab] = useState<AppTab>('calc');
  const [lang, setLang] = useState<LanguageMode>(() => loadLanguageMode());
  const [input, setInput] = useState<BirthInput>(() => getDefaultBirthInput());
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [activeSavedId, setActiveSavedId] = useState<string | null>(null);
  const [savedItems, setSavedItems] = useState<SavedReading[]>(() => loadSavedReadings());
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [exportPayload, setExportPayload] = useState<{
    result: CalculationResult;
    label?: string;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const resultAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    persistLanguageMode(lang);
  }, [lang]);

  useEffect(() => {
    persistSavedReadings(savedItems);
  }, [savedItems]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const isCurrentSaved = useMemo(() => {
    if (!result) return false;
    if (activeSavedId && savedItems.some((s) => s.id === activeSavedId)) return true;
    return savedItems.some((s) => sameBirth(s.result.input, result.input));
  }, [result, activeSavedId, savedItems]);

  const handleCalculate = () => {
    const computed = calculateBoneWeight(input);
    setResult(computed);
    setActiveSavedId(null);
    window.setTimeout(() => {
      resultAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSaveCurrent = () => {
    if (!result) return;
    if (isCurrentSaved) {
      showToast(lang === 'zh' ? '该记录已在保存列表中' : 'Reading is already saved.');
      return;
    }
    const genderTag =
      result.input.gender === 'both'
        ? '男女双版'
        : result.input.gender === 'male'
          ? '男'
          : '女';
    const label =
      result.input.name.trim() ||
      `${result.pillar.solarDateLabel} (${genderTag})`;
    const newRecord: SavedReading = {
      id: makeId(),
      label,
      createdAt: Date.now(),
      result,
    };
    setSavedItems((prev) => [newRecord, ...prev]);
    setActiveSavedId(newRecord.id);
    showToast(lang === 'zh' ? '已保存至本地记录' : 'Reading saved locally.');
  };

  const handleLoadSaved = (item: SavedReading) => {
    setInput(item.result.input);
    setResult(item.result);
    setActiveSavedId(item.id);
    setTab('calc');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSaved = (id: string) => {
    setSavedItems((prev) => prev.filter((item) => item.id !== id));
    setCompareIds((prev) => prev.filter((cid) => cid !== id));
    if (activeSavedId === id) setActiveSavedId(null);
    showToast(lang === 'zh' ? '记录已删除' : 'Reading deleted.');
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleChangeCompareSlot = (slot: 0 | 1, id: string) => {
    setCompareIds((prev) => {
      const next = [...prev];
      while (next.length < 2) {
        const fallback = savedItems.find((i) => i.id !== id)?.id ?? id;
        next.push(fallback);
      }
      next[slot] = id;
      return next;
    });
  };

  const handleExportTier = (entry: WeightTierEntry, gender: Gender) => {
    const mockResult: CalculationResult = {
      input: { ...getDefaultBirthInput(), gender, name: '' },
      pillar: {
        solarYear: 0,
        solarMonth: 0,
        solarDay: 0,
        lunarYear: 0,
        lunarMonth: 0,
        lunarDay: 0,
        lunarMonthRaw: 0,
        isLeapMonth: false,
        leapAdjustedMonth: 1,
        yearGanZhi: '经典',
        monthGanZhi: '歌诀',
        dayGanZhi: '典藏',
        hourGanZhi: '原版',
        zodiacZh: '',
        zodiacEn: '',
        lunarDateZh: '袁天罡五十二骨重典籍',
        lunarDateEn: 'Yuan Tiangang 52-Tier Canon',
        solarDateLabel: '经典典藏',
      },
      weights: {
        yearQian: 0,
        monthQian: 0,
        dayQian: 0,
        hourQian: 0,
        totalQian: entry.weightQian,
        clampedQian: entry.weightQian,
      },
      tierEntry: entry,
      reading: gender === 'male' ? entry.male : entry.female,
      calculatedAt: Date.now(),
    };
    setExportPayload({
      result: mockResult,
      label: lang === 'en' ? 'Canon Reference' : '典籍收录',
    });
  };

  const navItems: Array<{
    key: AppTab;
    zh: string;
    en: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: 'calc', zh: '称骨', en: 'Calculate', icon: Calculator },
    { key: 'library', zh: '典籍', en: 'Library', icon: BookOpen },
    { key: 'saved', zh: '记录', en: 'Saved', icon: Bookmark },
    { key: 'compare', zh: '对比', en: 'Compare', icon: GitCompareArrows },
  ];

  return (
    <div className="min-h-screen parchment-paper text-[#1E1B18] flex flex-col">
      {/* Top Bar Contract: 3 clean zones on desktop, compact bar on mobile */}
      <header className="sticky top-0 z-30 h-[54px] sm:h-[64px] bg-[#F8F5EE]/92 backdrop-blur-md border-b border-[#DCD3C3]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setTab('calc')}
            className="font-serif-zh text-lg sm:text-xl font-bold tracking-tight text-[#1E1B18] whitespace-nowrap shrink-0 cursor-pointer"
          >
            三藏称骨
          </button>

          {/* Zone 2: 4 concise single-line text nav links (Desktop) */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {navItems.map((item) => {
              const active = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#9E2A2B] text-[#9E2A2B]'
                      : 'border-transparent text-[#5B534A] hover:text-[#1E1B18]'
                  }`}
                >
                  {lang === 'en' ? item.en : lang === 'zh' ? item.zh : `${item.zh} ${item.en}`}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setTab('calc');
                if (result) {
                  setResult(null);
                  setActiveSavedId(null);
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="min-h-[38px] px-4 rounded-lg bg-[#9E2A2B] hover:bg-[#822122] text-[#FCF9F4] text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {lang === 'zh' ? '立即测算' : lang === 'en' ? 'New Reading' : '测算'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-14 space-y-6">
        {/* Compact Workspace Hero & Language Switch */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[#DCD3C3]">
          <div className="space-y-1">
            <h1 className="font-serif-zh text-2xl sm:text-3xl font-bold text-[#1E1B18] tracking-tight text-balance">
              {lang === 'zh'
                ? '袁天罡称骨算命'
                : lang === 'en'
                  ? 'Yuan Tiangang Bone Weight Almanac'
                  : '袁天罡称骨算命 · Bone Weight Almanac'}
            </h1>
            <p className="text-xs sm:text-sm text-[#5B534A]">
              {lang === 'zh'
                ? '公历农历精准换算 · 男女双版五十二歌诀 · 骨重详批'
                : lang === 'en'
                  ? 'Exact solar-lunar conversion · 52 classical male & female verses · Detailed readings'
                  : '公历农历精准换算 · 52 Classical Male & Female Verses'}
            </p>
          </div>

          {/* Segmented Language Mode Switch (Workspace Toolbar, not Header) */}
          <div
            role="group"
            aria-label="Language mode"
            className="inline-flex items-center self-start sm:self-auto gap-1 p-1 rounded-xl bg-[#F1ECE0] border border-[#DCD3C3] shrink-0"
          >
            {(['both', 'zh', 'en'] as LanguageMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setLang(mode)}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  lang === mode
                    ? 'bg-[#FCF9F4] text-[#9E2A2B] border border-[#DCD3C3]'
                    : 'text-[#5B534A] hover:text-[#1E1B18]'
                }`}
              >
                {mode === 'both' ? '双语' : mode === 'zh' ? '中文' : 'EN'}
              </button>
            ))}
          </div>
        </div>

        {/* Active View */}
        {tab === 'calc' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Left Rail: Faithful Calculator Form */}
            <div className="lg:col-span-5 lg:sticky lg:top-[84px]">
              <CalculatorForm
                input={input}
                lang={lang}
                onChange={setInput}
                onSubmit={handleCalculate}
              />
            </div>

            {/* Right Column: Result View or Calm Editorial Almanac Intro */}
            <div ref={resultAnchorRef} className="lg:col-span-7 scroll-mt-20">
              {result ? (
                <ReadingResultView
                  result={result}
                  lang={lang}
                  isSaved={isCurrentSaved}
                  onEditionChange={(edition: EditionMode) => {
                    const updatedInput: BirthInput = { ...result.input, gender: edition };
                    setInput(updatedInput);
                    const updatedResult: CalculationResult = {
                      ...result,
                      input: updatedInput,
                      reading: edition === 'female' ? result.tierEntry.female : result.tierEntry.male,
                    };
                    setResult(updatedResult);
                  }}
                  onSave={handleSaveCurrent}
                  onOpenCompare={() => {
                    if (!isCurrentSaved && result) {
                      handleSaveCurrent();
                    }
                    setTab('compare');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenExport={() =>
                    setExportPayload({
                      result,
                      label: result.input.name || undefined,
                    })
                  }
                  onRecalculate={() => {
                    setResult(null);
                    setActiveSavedId(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              ) : (
                <section className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl overflow-hidden">
                  <div className="relative h-44 sm:h-52 border-b border-[#DCD3C3] bg-[#F2ECE0] overflow-hidden">
                    <img
                      src="/src/assets/images/ink_mountain_header_1798017676133.jpg"
                      alt="Minimalist sumi-ink mountain landscape on parchment"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>

                  <div className="p-6 sm:p-8 text-center space-y-5">
                    <div className="w-24 h-24 mx-auto -mt-16 relative z-10 rounded-full border border-[#DCD3C3] bg-[#F8F5EE] overflow-hidden shadow-xs">
                      <img
                        src="/src/assets/images/almanac_seal_emblem_1798017675460.jpg"
                        alt="Traditional bone weighing steelyard emblem"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover mix-blend-multiply"
                      />
                    </div>

                    <div className="space-y-2 max-w-md mx-auto">
                      <h2 className="font-serif-zh text-2xl font-semibold text-[#1E1B18]">
                        {lang === 'zh'
                          ? '称骨知命，观照人生'
                          : lang === 'en'
                            ? 'Weighing the Four Pillars'
                            : '称骨知命 · Weighing the Four Pillars'}
                      </h2>
                      <p className="text-sm text-[#5B534A] leading-relaxed">
                        {lang === 'zh'
                          ? '输入生辰年月日与时辰，系统自动换算干支农历，按唐代袁天罡流传骨重表累加得出二两一钱至七两二钱之总重，呈献对应男女歌诀与现代解读。'
                          : 'Enter your birth date and two-hour earthly branch to compute the traditional sum of year, month, day, and hour weights (2.1–7.2 Liang), complete with classical verse and modern interpretation.'}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#DCD3C3] grid grid-cols-3 gap-3 text-center">
                      <div>
                        <p className="font-serif-display text-2xl font-bold text-[#9E2A2B] tabular-nums">60</p>
                        <p className="text-xs text-[#5B534A]">{lang === 'en' ? 'Jiazi Years' : '甲子年表'}</p>
                      </div>
                      <div>
                        <p className="font-serif-display text-2xl font-bold text-[#9E2A2B] tabular-nums">52</p>
                        <p className="text-xs text-[#5B534A]">{lang === 'en' ? 'Weight Tiers' : '骨重歌诀'}</p>
                      </div>
                      <div>
                        <p className="font-serif-display text-2xl font-bold text-[#9E2A2B] tabular-nums">12</p>
                        <p className="text-xs text-[#5B534A]">{lang === 'en' ? 'Hour Branches' : '传统时辰'}</p>
                      </div>
                    </div>
                  </div>
                </section>
              )}
            </div>
          </div>
        )}

        {tab === 'library' && (
          <LibraryView lang={lang} onExportTier={handleExportTier} />
        )}

        {tab === 'saved' && (
          <SavedReadingsView
            items={savedItems}
            lang={lang}
            compareIds={compareIds}
            onLoad={handleLoadSaved}
            onDelete={handleDeleteSaved}
            onToggleCompare={handleToggleCompare}
            onGoToCompare={() => setTab('compare')}
            onGoToCalc={() => setTab('calc')}
          />
        )}

        {tab === 'compare' && (
          <CompareView
            items={savedItems}
            compareIds={compareIds}
            lang={lang}
            onChangeSlot={handleChangeCompareSlot}
            onGoToSaved={() => setTab('saved')}
            onGoToCalc={() => setTab('calc')}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-[#DCD3C3] py-6 text-center text-xs text-[#766D62]">
        三藏称骨 · SanZang Bone Weight Almanac · Traditional Yuan Tiangang Folk Literature
      </footer>

      {/* Mobile Bottom Tab Navigation (<= 60px + safe area) */}
      <nav
        aria-label="Primary navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F8F5EE]/95 backdrop-blur-md border-t border-[#DCD3C3] pb-safe"
      >
        <div className="grid grid-cols-4 h-[58px]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setTab(item.key);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                  active ? 'text-[#9E2A2B]' : 'text-[#5B534A]'
                }`}
              >
                <Icon className="w-[20px] h-[20px]" />
                <span className="text-[11px] font-medium leading-none">
                  {lang === 'en' ? item.en : item.zh}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Card Export Bottom Sheet / Modal */}
      {exportPayload && (
        <CardExportSheet
          result={exportPayload.result}
          label={exportPayload.label}
          lang={lang}
          onClose={() => setExportPayload(null)}
          onToast={showToast}
        />
      )}

      {/* Non-blocking Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#1E1B18] text-[#FCF9F4] text-xs font-medium shadow-md whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
