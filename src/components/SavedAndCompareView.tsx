import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  GitCompareArrows,
  Trash2,
} from 'lucide-react';
import {
  formatQianDecimal,
  formatQianEn,
  formatQianZh,
} from '../data/chengguTables';
import type { LanguageMode, SavedReading } from '../types/chenggu';

interface SavedReadingsViewProps {
  items: SavedReading[];
  lang: LanguageMode;
  compareIds: string[];
  onLoad: (item: SavedReading) => void;
  onDelete: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onGoToCompare: () => void;
  onGoToCalc: () => void;
}

export function SavedReadingsView({
  items,
  lang,
  compareIds,
  onLoad,
  onDelete,
  onToggleCompare,
  onGoToCompare,
  onGoToCalc,
}: SavedReadingsViewProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <section className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl p-10 text-center space-y-4">
        <p className="font-serif-zh text-xl font-semibold text-[#1E1B18]">
          {lang === 'zh' ? '暂无保存的测算记录' : 'No Saved Readings Yet'}
        </p>
        <p className="text-sm text-[#5B534A] max-w-sm mx-auto">
          {lang === 'zh'
            ? '完成一次称骨测算后点击「保存记录」，即可随时回顾或与他人骨重进行对比。'
            : 'Calculate a bone weight reading and tap Save to keep charts here for future reference and side-by-side comparison.'}
        </p>
        <button
          type="button"
          onClick={onGoToCalc}
          className="min-h-[46px] px-6 rounded-xl bg-[#9E2A2B] hover:bg-[#822122] text-[#FCF9F4] text-sm font-medium transition-colors cursor-pointer"
        >
          {lang === 'zh' ? '开始测算' : 'Go to Calculator'}
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
        <div>
          <h2 className="font-serif-zh text-xl font-semibold text-[#1E1B18]">
            {lang === 'zh' ? '已保存记录' : lang === 'en' ? 'Saved Readings' : '已保存记录 · Saved Readings'}
          </h2>
          <p className="text-xs text-[#5B534A] mt-0.5 tabular-nums">
            {lang === 'zh'
              ? `共 ${items.length} 条记录 · 勾选任意两条即可对比`
              : `${items.length} saved · Select any two charts to compare side by side`}
          </p>
        </div>

        {compareIds.length >= 2 && (
          <button
            type="button"
            onClick={onGoToCompare}
            className="min-h-[44px] px-4 rounded-xl bg-[#9E2A2B] hover:bg-[#822122] text-[#FCF9F4] text-xs sm:text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <GitCompareArrows className="w-4 h-4" />
            <span>{lang === 'zh' ? '立即对比 (2)' : 'Compare Selected (2)'}</span>
          </button>
        )}
      </div>

      <section className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl divide-y divide-[#DCD3C3] overflow-hidden">
        {items.map((item) => {
          const isSelected = compareIds.includes(item.id);
          const { result } = item;
          const weightDecimal = formatQianDecimal(result.weights.totalQian);
          return (
            <div
              key={item.id}
              className="p-4 sm:px-5 sm:py-4 flex items-center gap-3 sm:gap-4"
            >
              {/* Compare Select Checkbox */}
              <button
                type="button"
                onClick={() => onToggleCompare(item.id)}
                aria-label={`Select ${item.label} for comparison`}
                className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#9E2A2B] border-[#9E2A2B] text-[#FCF9F4]'
                    : 'bg-[#F8F5EE] border-[#C6BAA5] text-transparent hover:border-[#9E2A2B]'
                }`}
              >
                <Check className="w-4 h-4" />
              </button>

              {/* Clickable Summary */}
              <button
                type="button"
                onClick={() => onLoad(item)}
                className="flex-1 min-w-0 text-left space-y-0.5 cursor-pointer group"
              >
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-serif-zh text-base font-semibold text-[#1E1B18] group-hover:text-[#9E2A2B] transition-colors truncate">
                    {item.label}
                  </span>
                  <span className="font-serif-display text-sm font-semibold text-[#9E2A2B] tabular-nums">
                    {formatQianZh(result.weights.totalQian)} · {weightDecimal}
                  </span>
                </div>
                <p className="text-xs text-[#5B534A] tabular-nums truncate">
                  {result.input.gender === 'both'
                    ? lang === 'en' ? 'Both' : '双版'
                    : result.input.gender === 'male'
                      ? lang === 'en' ? 'Male' : '男命'
                      : lang === 'en' ? 'Female' : '女命'}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {result.pillar.solarDateLabel}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {result.pillar.yearGanZhi} {result.pillar.zodiacZh}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {lang === 'en' ? result.tierEntry.tierLabelEn : result.tierEntry.tierLabelZh}
                </p>
              </button>

              {/* Actions */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onLoad(item)}
                  aria-label="Open reading"
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#5B534A] hover:text-[#1E1B18] hover:bg-[#F1ECE0] cursor-pointer"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                {confirmDeleteId === item.id ? (
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(item.id);
                      setConfirmDeleteId(null);
                    }}
                    className="min-h-[36px] px-2.5 rounded-lg bg-[#9E2A2B] text-[#FCF9F4] text-xs font-medium cursor-pointer"
                  >
                    {lang === 'zh' ? '删除' : 'Confirm'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(item.id)}
                    aria-label="Delete reading"
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#766D62] hover:text-[#9E2A2B] hover:bg-[#9E2A2B]/8 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

interface CompareViewProps {
  items: SavedReading[];
  compareIds: string[];
  lang: LanguageMode;
  onChangeSlot: (slot: 0 | 1, id: string) => void;
  onGoToSaved: () => void;
  onGoToCalc: () => void;
}

export function CompareView({
  items,
  compareIds,
  lang,
  onChangeSlot,
  onGoToSaved,
  onGoToCalc,
}: CompareViewProps) {
  if (items.length < 2) {
    return (
      <section className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl p-10 text-center space-y-4">
        <p className="font-serif-zh text-xl font-semibold text-[#1E1B18]">
          {lang === 'zh' ? '至少需要两条记录方可对比' : 'Save Two Readings to Compare'}
        </p>
        <p className="text-sm text-[#5B534A] max-w-md mx-auto">
          {lang === 'zh'
            ? '保存自己、伴侣或家人的测算结果后，即可在此并排对比年月日时骨重、差值与歌诀详批。'
            : 'Once you save at least two charts, you can compare their four component weights, total delta, classical verses, and life dimensions side by side.'}
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onGoToCalc}
            className="min-h-[46px] px-5 rounded-xl bg-[#9E2A2B] hover:bg-[#822122] text-[#FCF9F4] text-sm font-medium cursor-pointer"
          >
            {lang === 'zh' ? '去测算' : 'Calculate'}
          </button>
          {items.length > 0 && (
            <button
              type="button"
              onClick={onGoToSaved}
              className="min-h-[46px] px-5 rounded-xl bg-[#F1ECE0] border border-[#DCD3C3] text-[#1E1B18] text-sm font-medium cursor-pointer"
            >
              {lang === 'zh' ? '查看记录' : 'View Saved'}
            </button>
          )}
        </div>
      </section>
    );
  }

  const firstId = compareIds[0] && items.some((i) => i.id === compareIds[0]) ? compareIds[0] : items[0].id;
  const secondFallback = items.find((i) => i.id !== firstId)?.id ?? items[0].id;
  const secondId = compareIds[1] && items.some((i) => i.id === compareIds[1]) && compareIds[1] !== firstId
    ? compareIds[1]
    : secondFallback;

  const left = items.find((i) => i.id === firstId) ?? items[0];
  const right = items.find((i) => i.id === secondId) ?? items[1];
  const deltaQian = right.result.weights.totalQian - left.result.weights.totalQian;
  const deltaLabel =
    deltaQian === 0
      ? lang === 'zh' ? '同重' : 'Identical Weight'
      : `${deltaQian > 0 ? '+' : ''}${(deltaQian / 10).toFixed(1)} Liang`;

  const weightRows = [
    { label: lang === 'zh' ? '年骨重' : 'Year', a: left.result.weights.yearQian, b: right.result.weights.yearQian },
    { label: lang === 'zh' ? '月骨重' : 'Month', a: left.result.weights.monthQian, b: right.result.weights.monthQian },
    { label: lang === 'zh' ? '日骨重' : 'Day', a: left.result.weights.dayQian, b: right.result.weights.dayQian },
    { label: lang === 'zh' ? '时骨重' : 'Hour', a: left.result.weights.hourQian, b: right.result.weights.hourQian },
    { label: lang === 'zh' ? '总骨重' : 'Total', a: left.result.weights.totalQian, b: right.result.weights.totalQian, isTotal: true },
  ];

  return (
    <div className="space-y-5">
      {/* Pickers */}
      <section className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#7A5C32]">
            {lang === 'zh' ? '对照命造 A' : 'Reading A'}
          </label>
          <select
            value={left.id}
            onChange={(e) => onChangeSlot(0, e.target.value)}
            className="w-full min-h-[46px] px-3 rounded-xl bg-[#F8F5EE] border border-[#DCD3C3] text-sm text-[#1E1B18] focus:outline-none focus-visible:border-[#9E2A2B]"
          >
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label} · {formatQianDecimal(item.result.weights.totalQian)} 两
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#7A5C32]">
            {lang === 'zh' ? '对照命造 B' : 'Reading B'}
          </label>
          <select
            value={right.id}
            onChange={(e) => onChangeSlot(1, e.target.value)}
            className="w-full min-h-[46px] px-3 rounded-xl bg-[#F8F5EE] border border-[#DCD3C3] text-sm text-[#1E1B18] focus:outline-none focus-visible:border-[#9E2A2B]"
          >
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label} · {formatQianDecimal(item.result.weights.totalQian)} 两
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Weight Delta Table */}
      <section className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#DCD3C3] flex items-center justify-between gap-3">
          <h3 className="font-serif-zh text-lg font-semibold text-[#1E1B18]">
            {lang === 'zh' ? '骨重构成对比' : 'Component Comparison'}
          </h3>
          <span className="text-xs font-semibold text-[#9E2A2B] tabular-nums">
            B − A: {deltaLabel}
          </span>
        </div>

        <div className="divide-y divide-[#DCD3C3]">
          <div className="grid grid-cols-3 px-4 py-2.5 bg-[#F5F0E5] text-xs font-medium text-[#5B534A]">
            <span>{lang === 'zh' ? '维度' : 'Part'}</span>
            <span className="text-center truncate">{left.label}</span>
            <span className="text-center truncate">{right.label}</span>
          </div>
          {weightRows.map((row) => (
            <div
              key={row.label}
              className={`grid grid-cols-3 px-4 py-3 text-sm tabular-nums items-center ${
                row.isTotal ? 'bg-[#F8F5EE] font-semibold' : ''
              }`}
            >
              <span className="text-[#5B534A]">{row.label}</span>
              <span className={`text-center ${row.isTotal ? 'text-[#9E2A2B] font-serif-zh text-base' : 'text-[#1E1B18]'}`}>
                {row.isTotal ? `${formatQianZh(row.a)} (${formatQianDecimal(row.a)})` : formatQianDecimal(row.a)}
              </span>
              <span className={`text-center ${row.isTotal ? 'text-[#9E2A2B] font-serif-zh text-base' : 'text-[#1E1B18]'}`}>
                {row.isTotal ? `${formatQianZh(row.b)} (${formatQianDecimal(row.b)})` : formatQianDecimal(row.b)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Side-by-Side Verses & Key Dimensions */}
      <div className="grid sm:grid-cols-2 gap-4">
        {[left, right].map((item) => (
          <article
            key={item.id}
            className="bg-[#FCF9F4] border border-[#DCD3C3] rounded-2xl p-5 space-y-4"
          >
            <div className="border-b border-[#DCD3C3] pb-3 space-y-1">
              <p className="text-xs text-[#7A5C32] font-medium">
                {item.label} ·{' '}
                {item.result.input.gender === 'both'
                  ? lang === 'en' ? 'Both' : '双版'
                  : item.result.input.gender === 'male'
                    ? lang === 'en' ? 'Male' : '男命'
                    : lang === 'en' ? 'Female' : '女命'}
              </p>
              <p className="font-serif-zh text-2xl font-bold text-[#1E1B18]">
                {formatQianZh(item.result.weights.totalQian)}
                <span className="ml-2 font-serif-display text-lg font-normal text-[#5B534A] tabular-nums">
                  {formatQianEn(item.result.weights.totalQian)}
                </span>
              </p>
              <p className="text-xs text-[#5B534A] tabular-nums">
                {item.result.pillar.solarDateLabel} · {item.result.tierEntry.tierLabelZh} ({item.result.reading.blessingScore}/100)
              </p>
            </div>

            {lang !== 'en' && (
              <div className="font-serif-zh text-base font-medium text-[#1E1B18] space-y-1">
                {item.result.reading.poemZh.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            )}

            {lang !== 'zh' && (
              <div className="font-serif-display italic text-[15px] text-[#5B534A] space-y-0.5">
                {item.result.reading.poemEn.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            )}

            <div className="pt-3 border-t border-[#DCD3C3] space-y-2.5 text-xs leading-relaxed">
              <p className="text-[#1E1B18]">
                <strong className="text-[#9E2A2B]">{lang === 'zh' ? '财运：' : 'Wealth: '}</strong>
                {lang === 'en' ? item.result.reading.wealthEn : item.result.reading.wealthZh}
              </p>
              <p className="text-[#1E1B18]">
                <strong className="text-[#9E2A2B]">{lang === 'zh' ? '事业：' : 'Career: '}</strong>
                {lang === 'en' ? item.result.reading.careerEn : item.result.reading.careerZh}
              </p>
              <p className="text-[#1E1B18]">
                <strong className="text-[#9E2A2B]">{lang === 'zh' ? '婚姻：' : 'Marriage: '}</strong>
                {lang === 'en' ? item.result.reading.marriageEn : item.result.reading.marriageZh}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
