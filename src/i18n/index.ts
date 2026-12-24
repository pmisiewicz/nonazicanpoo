import { en } from './en';
import { enStory } from './en-story';
import { pl } from './pl';
import { plStory } from './pl-story';
import type { Story } from './story';
import type { BaseTexts, Texts } from './types';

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

/** Skleja podstawowe pule z nowszymi. */
function join(b: BaseTexts, s: Story): Texts {
  const NAZI = { ...b.NAZI };
  for (const [role, more] of Object.entries(s.MORE) as [keyof typeof NAZI, NonNullable<Story['MORE']['uniform']>][]) {
    const base = NAZI[role]!;
    NAZI[role] = { ask: [...base.ask, ...more.ask], sure: [...base.sure, ...more.sure], haggle: [...base.haggle, ...more.haggle] };
  }
  return {
    ...b, ...s, NAZI,
    SHOP_LINES: { ...b.SHOP_LINES, any: [...b.SHOP_LINES.any, ...s.MORE_SHOP] },
    PEE_LINES: { ...b.PEE_LINES, any: [...b.PEE_LINES.any, ...s.MORE_PEE] },
    REFUSALS: [...b.REFUSALS, ...s.MORE_REFUSALS],
    NAZI_LEAVE: [...b.NAZI_LEAVE, ...s.MORE_LEAVE],
  };
}
export const T: Texts = lang === 'pl' ? join(pl, plStory) : join(en, enStory);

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
