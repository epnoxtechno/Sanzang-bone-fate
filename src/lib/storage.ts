import type { LanguageMode, SavedReading } from '../types/chenggu';

const SAVED_KEY = 'sanzang_chenggu_saved_v1';
const LANG_KEY = 'sanzang_chenggu_lang_v1';
const MAX_SAVED = 50;

export function loadSavedReadings(): SavedReading[] {
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedReading =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.createdAt === 'number' &&
        item.result &&
        item.result.weights &&
        item.result.reading
    );
  } catch {
    return [];
  }
}

export function persistSavedReadings(items: SavedReading[]): void {
  try {
    const capped = items.slice(0, MAX_SAVED);
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(capped));
  } catch {
    // Gracefully ignore storage quota issues
  }
}

export function loadLanguageMode(): LanguageMode {
  try {
    const val = window.localStorage.getItem(LANG_KEY);
    if (val === 'zh' || val === 'en' || val === 'both') return val;
  } catch {
    // ignore
  }
  return 'both';
}

export function persistLanguageMode(mode: LanguageMode): void {
  try {
    window.localStorage.setItem(LANG_KEY, mode);
  } catch {
    // ignore
  }
}
