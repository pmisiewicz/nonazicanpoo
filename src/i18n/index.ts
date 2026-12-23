import { en } from './en';
import { pl } from './pl';
import type { Texts } from './types';

export type Lang = 'pl' | 'en';
const KEY = 'nncp-lang';

function detect(): Lang {
  // kolejność: ?lang=, wcześniejszy wybór gracza, język przeglądarki
  const asked = new URLSearchParams(location.search).get('lang');
  if (asked === 'pl' || asked === 'en') return asked;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'pl' || saved === 'en') return saved;
  } catch {
    // zablokowany localStorage: zostaje język przeglądarki
  }
  return (navigator.languages?.[0] ?? navigator.language ?? 'en').toLowerCase().startsWith('pl') ? 'pl' : 'en';
}

export const lang: Lang = detect();
export const T: Texts = lang === 'pl' ? pl : en;

export function switchLang(): void {
  try {
    localStorage.setItem(KEY, lang === 'pl' ? 'en' : 'pl');
  } catch {
    // bez zapisu wybór niesie sam adres
  }
  const url = new URL(location.href);
  url.searchParams.set('lang', lang === 'pl' ? 'en' : 'pl');
  location.href = url.href;
}
