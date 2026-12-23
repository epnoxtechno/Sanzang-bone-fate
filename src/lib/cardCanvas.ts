import { formatQianEn, formatQianZh } from '../data/chengguTables';
import type { CalculationResult, LanguageMode } from '../types/chenggu';

export type CardTheme = 'parchment' | 'ivory';

interface DrawOptions {
  theme: CardTheme;
  lang: LanguageMode;
  label?: string;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function renderFortuneCardCanvas(
  canvas: HTMLCanvasElement,
  result: CalculationResult,
  options: DrawOptions
): Promise<void> {
  const width = 1080;
  const height = 1440;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isParchment = options.theme === 'parchment';
  const bg = isParchment ? '#F4EFE4' : '#FCFBF8';
  const ink = '#1E1B18';
  const secondary = '#5B534A';
  const rule = isParchment ? '#CFC4B1' : '#DFD9CE';
  const cinnabar = '#9E2A2B';
  const bronze = '#7A5C32';

  // Ensure webfonts are ready
  try {
    await document.fonts.ready;
  } catch {
    // proceed with system fonts
  }

  // Base fill
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle parchment texture
  if (isParchment) {
    const paperImg = await loadImage('/src/assets/images/parchment_wash_bg_1798017677995.jpg');
    if (paperImg) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.drawImage(paperImg, 0, 0, width, height);
      ctx.restore();
    }
  }

  // Subtle ink mountain header wash along top right
  const mountainImg = await loadImage('/src/assets/images/ink_mountain_header_1798017676133.jpg');
  if (mountainImg) {
    ctx.save();
    ctx.globalAlpha = isParchment ? 0.36 : 0.24;
    ctx.drawImage(mountainImg, 0, 0, width, 460);
    ctx.restore();
  }

  // Soft outer border & inner hairline frame
  ctx.strokeStyle = rule;
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, width - 96, height - 96);
  ctx.lineWidth = 1;
  ctx.strokeRect(60, 60, width - 120, height - 120);

  // Top header kicker
  ctx.textAlign = 'center';
  ctx.fillStyle = bronze;
  ctx.font = '600 22px "DM Sans", "Noto Sans SC", sans-serif';
  ctx.fillText('袁天罡称骨算命  ·  YUAN TIANGANG BONE WEIGHT', width / 2, 134);

  // Optional label / gender edition
  const genderLabel =
    options.lang === 'zh'
      ? result.input.gender === 'male' ? '男命典藏版' : '女命典藏版'
      : options.lang === 'en'
        ? result.input.gender === 'male' ? 'Male Edition' : 'Female Edition'
        : result.input.gender === 'male' ? '男命 · Male Edition' : '女命 · Female Edition';

  ctx.fillStyle = secondary;
  ctx.font = '500 20px "DM Sans", "Noto Sans SC", sans-serif';
  ctx.fillText(
    options.label ? `${options.label}  ·  ${genderLabel}` : genderLabel,
    width / 2,
    174
  );

  // Emblem
  const emblem = await loadImage('/src/assets/images/almanac_seal_emblem_1798017675460.jpg');
  if (emblem) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(emblem, width / 2 - 76, 206, 152, 152);
    ctx.restore();
  }

  // Dominant Bone Weight
  const weightZh = formatQianZh(result.weights.totalQian);
  const weightEn = formatQianEn(result.weights.totalQian);

  ctx.fillStyle = ink;
  ctx.font = '700 84px "Noto Serif SC", "Cormorant Garamond", serif';
  ctx.fillText(weightZh, width / 2, 466);

  ctx.fillStyle = bronze;
  ctx.font = '600 32px "Cormorant Garamond", serif';
  ctx.fillText(`${weightEn}  ·  ${result.tierEntry.tierLabelZh} (${result.tierEntry.tierLabelEn})`, width / 2, 520);

  // Square Cinnabar Seal Badge (right side of weight)
  const sealX = width - 190;
  const sealY = 398;
  ctx.strokeStyle = cinnabar;
  ctx.lineWidth = 3;
  ctx.strokeRect(sealX, sealY, 68, 68);
  ctx.fillStyle = cinnabar;
  ctx.font = '700 26px "Noto Serif SC", serif';
  ctx.fillText('骨', sealX + 34, sealY + 30);
  ctx.fillText('重', sealX + 34, sealY + 58);

  // Hairline rule
  ctx.strokeStyle = rule;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(140, 560);
  ctx.lineTo(width - 140, 560);
  ctx.stroke();

  // Title
  ctx.fillStyle = ink;
  ctx.font = '600 34px "Noto Serif SC", "Cormorant Garamond", serif';
  if (options.lang !== 'en') {
    ctx.fillText(result.reading.titleZh, width / 2, 622);
  }
  ctx.fillStyle = secondary;
  ctx.font = 'italic 500 28px "Cormorant Garamond", serif';
  if (options.lang !== 'zh') {
    ctx.fillText(result.reading.titleEn, width / 2, options.lang === 'en' ? 622 : 668);
  }

  // Classical Poem
  let y = options.lang === 'en' ? 720 : 750;
  if (options.lang !== 'en') {
    ctx.fillStyle = ink;
    ctx.font = '600 38px "Noto Serif SC", serif';
    for (const line of result.reading.poemZh) {
      ctx.fillText(line, width / 2, y);
      y += 58;
    }
    y += 18;
  }

  if (options.lang !== 'zh') {
    ctx.fillStyle = secondary;
    ctx.font = 'italic 500 27px "Cormorant Garamond", serif';
    for (const line of result.reading.poemEn) {
      ctx.fillText(line, width / 2, y);
      y += 42;
    }
    y += 24;
  }

  // Hairline rule
  ctx.strokeStyle = rule;
  ctx.beginPath();
  ctx.moveTo(180, y);
  ctx.lineTo(width - 180, y);
  ctx.stroke();
  y += 52;

  // Brief reading summary
  const summaryText =
    options.lang === 'zh'
      ? result.reading.summaryZh
      : result.reading.summaryEn;
  ctx.fillStyle = secondary;
  ctx.font = options.lang === 'zh'
    ? '400 25px "Noto Sans SC", sans-serif'
    : '400 24px "DM Sans", sans-serif';

  if (options.lang === 'zh') {
    const chars = summaryText.split('');
    let line = '';
    const maxW = width - 220;
    for (const ch of chars) {
      const next = line + ch;
      if (ctx.measureText(next).width > maxW) {
        ctx.fillText(line, width / 2, y);
        line = ch;
        y += 38;
      } else {
        line = next;
      }
    }
    if (line) {
      ctx.fillText(line, width / 2, y);
      y += 38;
    }
  } else {
    const lines = wrapText(ctx, summaryText, width - 220);
    for (const l of lines.slice(0, 3)) {
      ctx.fillText(l, width / 2, y);
      y += 36;
    }
  }

  // Breakdown boxes at bottom
  const gridY = height - 290;
  ctx.strokeStyle = rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(120, gridY);
  ctx.lineTo(width - 120, gridY);
  ctx.stroke();

  const items = [
    { label: '年 · Year', value: formatQianZh(result.weights.yearQian), sub: result.pillar.yearGanZhi },
    { label: '月 · Month', value: formatQianZh(result.weights.monthQian), sub: `${result.pillar.leapAdjustedMonth}月` },
    { label: '日 · Day', value: formatQianZh(result.weights.dayQian), sub: `${result.pillar.lunarDay}日` },
    { label: '时 · Hour', value: formatQianZh(result.weights.hourQian), sub: result.pillar.hourGanZhi },
  ];

  const colW = (width - 240) / 4;
  items.forEach((item, i) => {
    const cx = 120 + colW * i + colW / 2;
    ctx.fillStyle = bronze;
    ctx.font = '500 18px "DM Sans", "Noto Sans SC", sans-serif';
    ctx.fillText(item.label, cx, gridY + 46);

    ctx.fillStyle = ink;
    ctx.font = '600 28px "Noto Serif SC", serif';
    ctx.fillText(item.value, cx, gridY + 88);

    ctx.fillStyle = secondary;
    ctx.font = '400 18px "DM Sans", "Noto Sans SC", sans-serif';
    ctx.fillText(item.sub, cx, gridY + 118);
  });

  // Footer
  ctx.fillStyle = '#766D62';
  ctx.font = '400 18px "DM Sans", "Noto Sans SC", sans-serif';
  ctx.fillText(
    `${result.pillar.solarDateLabel}  ·  ${result.pillar.lunarDateZh}`,
    width / 2,
    height - 114
  );
  ctx.fillStyle = bronze;
  ctx.font = '500 16px "DM Sans", "Noto Sans SC", sans-serif';
  ctx.fillText('三藏称骨 · SANZANG BONE WEIGHT ALMANAC', width / 2, height - 80);
}
