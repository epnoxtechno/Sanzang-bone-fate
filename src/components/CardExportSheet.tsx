import { useEffect, useRef, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import { type CardTheme, renderFortuneCardCanvas } from '../lib/cardCanvas';
import type { CalculationResult, Gender, LanguageMode } from '../types/chenggu';

interface CardExportSheetProps {
  result: CalculationResult | null;
  lang: LanguageMode;
  label?: string;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function CardExportSheet({
  result,
  lang,
  label,
  onClose,
  onToast,
}: CardExportSheetProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [theme, setTheme] = useState<CardTheme>('parchment');
  const [cardLang, setCardLang] = useState<LanguageMode>(lang);
  const [cardGender, setCardGender] = useState<Gender>(
    result?.input.gender === 'female' ? 'female' : 'male'
  );
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    setCardLang(lang);
  }, [lang]);

  useEffect(() => {
    if (result && result.input.gender !== 'both') {
      setCardGender(result.input.gender);
    }
  }, [result]);

  const effectiveResult: CalculationResult | null = result
    ? {
        ...result,
        input: { ...result.input, gender: cardGender },
        reading: cardGender === 'female' ? result.tierEntry.female : result.tierEntry.male,
      }
    : null;

  useEffect(() => {
    if (!effectiveResult || !canvasRef.current) return;
    let cancelled = false;
    setRendering(true);
    renderFortuneCardCanvas(canvasRef.current, effectiveResult, {
      theme,
      lang: cardLang,
      label: label || effectiveResult.input.name || undefined,
    }).finally(() => {
      if (!cancelled) setRendering(false);
    });
    return () => {
      cancelled = true;
    };
  }, [effectiveResult?.weights.totalQian, effectiveResult?.pillar.solarDateLabel, cardGender, theme, cardLang, label]);

  if (!result) return null;

  const filename = `sanzang-bone-weight-${(result.weights.totalQian / 10).toFixed(1)}.png`;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();
    onToast(lang === 'zh' ? '卡片已保存为 PNG 图片' : 'Fortune card downloaded as PNG.');
  };

  const handleShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (blob && navigator.canShare) {
        const file = new File([blob], filename, { type: 'image/png' });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: '三藏称骨算命 · Bone Weight Reading',
          });
          return;
        }
      }
      handleDownload();
    } catch {
      handleDownload();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1B18]/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[92vh] bg-[#F8F5EE] rounded-t-3xl sm:rounded-2xl border border-[#DCD3C3] flex flex-col overflow-hidden pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#DCD3C3] flex items-center justify-between">
          <h3 className="font-serif-zh text-lg font-semibold text-[#1E1B18]">
            {lang === 'zh' ? '导出称骨卡片' : 'Export Fortune Card'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#5B534A] hover:bg-[#EAE3D3] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          {/* Style & Language Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F1ECE0] border border-[#DCD3C3]">
              <button
                type="button"
                onClick={() => setTheme('parchment')}
                className={`min-h-[34px] px-3 rounded-md text-xs font-medium cursor-pointer ${
                  theme === 'parchment' ? 'bg-[#FCF9F4] text-[#1E1B18] border border-[#DCD3C3]' : 'text-[#5B534A]'
                }`}
              >
                {lang === 'zh' ? '宣纸古韵' : 'Parchment'}
              </button>
              <button
                type="button"
                onClick={() => setTheme('ivory')}
                className={`min-h-[34px] px-3 rounded-md text-xs font-medium cursor-pointer ${
                  theme === 'ivory' ? 'bg-[#FCF9F4] text-[#1E1B18] border border-[#DCD3C3]' : 'text-[#5B534A]'
                }`}
              >
                {lang === 'zh' ? '素雅米白' : 'Clean Ivory'}
              </button>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F1ECE0] border border-[#DCD3C3]">
              {(['both', 'zh', 'en'] as LanguageMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setCardLang(mode)}
                  className={`min-h-[34px] px-2.5 rounded-md text-xs font-medium cursor-pointer ${
                    cardLang === mode ? 'bg-[#FCF9F4] text-[#9E2A2B] border border-[#DCD3C3]' : 'text-[#5B534A]'
                  }`}
                >
                  {mode === 'both' ? '双语' : mode === 'zh' ? '中文' : 'EN'}
                </button>
              ))}
            </div>

            {result.input.gender === 'both' && (
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F1ECE0] border border-[#DCD3C3]">
                {(['male', 'female'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setCardGender(g)}
                    className={`min-h-[34px] px-2.5 rounded-md text-xs font-medium cursor-pointer ${
                      cardGender === g ? 'bg-[#FCF9F4] text-[#9E2A2B] border border-[#DCD3C3]' : 'text-[#5B534A]'
                    }`}
                  >
                    {g === 'male' ? '男命' : '女命'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Live Canvas Preview */}
          <div className="relative rounded-xl border border-[#DCD3C3] bg-[#EAE3D3]/40 overflow-hidden aspect-[3/4] flex items-center justify-center">
            <canvas
              ref={canvasRef}
              className="w-full h-full object-contain"
            />
            {rendering && (
              <div className="absolute inset-0 bg-[#F8F5EE]/60 flex items-center justify-center text-xs text-[#5B534A]">
                {lang === 'zh' ? '正在绘制卡片…' : 'Rendering card…'}
              </div>
            )}
          </div>
        </div>

        <div className="px-5 py-4 border-t border-[#DCD3C3] grid grid-cols-2 gap-3 bg-[#FCF9F4]">
          <button
            type="button"
            onClick={handleDownload}
            className="min-h-[46px] px-4 rounded-xl bg-[#9E2A2B] hover:bg-[#822122] text-[#FCF9F4] text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{lang === 'zh' ? '保存 PNG' : 'Download'}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="min-h-[46px] px-4 rounded-xl bg-[#F1ECE0] hover:bg-[#E5DEC9] border border-[#DCD3C3] text-[#1E1B18] text-sm font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>{lang === 'zh' ? '分享卡片' : 'Share'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
