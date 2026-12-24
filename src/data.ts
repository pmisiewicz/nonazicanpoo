import { innocentLook, type Look, type Role } from './characters';

/**
 * shop      – uczciwe zakupy
 * pee       – uczciwe siku
 * regular   – stały bywalec ze swoją historyjką
 * naziBuy   – ancymon naprawdę chce tylko akcesoria kiblowe
 * naziAsk   – ancymon prosi o toaletę
 * naziTrick – ancymon kupuje papier, a potem i tak prosi
 * reszta    – numery popisowe (stunts.ts)
 */
export type Kind =
  | 'shop' | 'pee' | 'regular'
  | 'naziBuy' | 'naziAsk' | 'naziTrick'
  | 'theft' | 'rage' | 'parcel' | 'fight' | 'sneak' | 'blackout' | 'tank';

export type RegularId = 'zenek' | 'halinka' | 'kinga' | 'rysiek';

export interface Day {
  disguise: Role;
  honest: Kind[];
  villain: Kind[];
  /** Numer na koniec dnia. */
  finale: Kind;
  regulars: RegularId[];
  /** ile wizualnych wpadek widać */
  tells: number;
  /** co ile sekund burczy / puszcza bąka */
  gas: number;
  patience: number;
  /** szansa, że niewinny ma mylącą cechę */
  decoy: number;
  /** szansa, że ancymon wstrzymuje bąka do pytania */
  hold: number;
  /** szansa na nieudolnie pomalowaną twarz */
  paint: number;
  /** ile razy ancymon się targuje */
  haggle: [number, number];
  /** ile osób czeka za klientem przy kasie */
  queue: number;
  /** szansa, że wstrzymywany bąk puści dopiero po drugim pytaniu */
  mega: number;
}

const HONEST: Kind[] = ['shop', 'pee', 'regular', 'shop', 'pee', 'regular'];

export const DAYS: Day[] = [
  { disguise: 'uniform', honest: ['shop', 'pee', 'regular', 'shop', 'regular'], villain: ['naziAsk', 'naziBuy'], finale: 'naziAsk', regulars: ['zenek', 'halinka'],
    tells: 5, gas: 2.6, patience: 20, decoy: 0, hold: 0, paint: 0, haggle: [0, 1], queue: 0, mega: 0 },
  { disguise: 'babcia', honest: HONEST, villain: ['naziAsk', 'naziTrick'], finale: 'theft', regulars: ['kinga', 'zenek'],
    tells: 4, gas: 3, patience: 18, decoy: 0.2, hold: 0.25, paint: 0, haggle: [0, 1], queue: 0, mega: 0 },
  { disguise: 'hydraulik', honest: HONEST, villain: ['naziAsk', 'sneak', 'naziBuy'], finale: 'rage', regulars: ['rysiek', 'halinka'],
    tells: 3, gas: 3.4, patience: 17, decoy: 0.35, hold: 0.35, paint: 0.35, haggle: [0, 1], queue: 0, mega: 0 },
  { disguise: 'sanepid', honest: HONEST, villain: ['naziAsk', 'theft', 'naziTrick'], finale: 'parcel', regulars: ['zenek', 'kinga'],
    tells: 3, gas: 3.8, patience: 16, decoy: 0.4, hold: 0.4, paint: 0.2, haggle: [1, 2], queue: 1, mega: 0.35 },
  { disguise: 'dama', honest: HONEST, villain: ['naziAsk', 'sneak', 'rage'], finale: 'fight', regulars: ['halinka', 'rysiek'],
    tells: 2, gas: 4.2, patience: 15, decoy: 0.45, hold: 0.45, paint: 0.2, haggle: [2, 2], queue: 2, mega: 0.5 },
  { disguise: 'dziecko', honest: HONEST, villain: ['naziAsk', 'parcel', 'naziTrick'], finale: 'blackout', regulars: ['kinga', 'zenek'],
    tells: 2, gas: 4.4, patience: 14, decoy: 0.5, hold: 0.5, paint: 0.25, haggle: [2, 3], queue: 2, mega: 0.6 },
  { disguise: 'kierownik', honest: HONEST, villain: ['naziAsk', 'sneak', 'fight'], finale: 'tank', regulars: ['halinka', 'rysiek'],
    tells: 2, gas: 4.6, patience: 13, decoy: 0.5, hold: 0.5, paint: 0.2, haggle: [2, 3], queue: 3, mega: 0.65 },
];

/** Dzień w trybie bez końca: n = ilu klientów już było. */
export function endlessDay(n: number, disguise: Role): Day {
  return {
    ...DAYS[5], disguise,
    tells: n < 8 ? 3 : 2, patience: Math.max(7, 16 - n * 0.25), haggle: [1, 2],
    queue: n < 5 ? 0 : n < 12 ? 1 : n < 20 ? 2 : 3,
  };
}
export const DISGUISES: Role[] = DAYS.map((d) => d.disguise);
export const ENDLESS_STUNTS: Kind[] = ['naziAsk', 'naziAsk', 'naziTrick', 'naziBuy', 'theft', 'rage', 'parcel', 'fight', 'sneak', 'blackout'];

export function regularLook(id: RegularId): Look {
  const base = (role: Role, o: Partial<Look>): Look => ({ ...innocentLook(role, false), ...o });
  switch (id) {
    case 'zenek':
      return base('pan', { skin: '#ffcba4', hair: '#b9b3c4', hairStyle: 'bald', top: '#7fb87a', topStyle: 'stripes', bottom: '#7a5a8c', hat: 'none', beard: true });
    case 'halinka':
      return base('dama', { skin: '#ffd9bf', hair: '#d9688f', hairStyle: 'bun', top: '#8a6fd1', bottom: '#8a6fd1', hat: 'none', glasses: true });
    case 'kinga':
      return base('studentka', { skin: '#b97750', hair: '#2f2540', hairStyle: 'curly', top: '#ffd25e', topStyle: 'plain', skirt: false, bottom: '#4f8a8b', glasses: true });
    case 'rysiek':
      return base('hydraulik', { skin: '#ffd9bf', hair: '#e2703a', top: '#ffb13d', topStyle: 'plain', bottom: '#4a5a9c', hatColor: '#ffb13d', prop: 'purse', bushy: true });
  }
}

/** Bazowa wysokość głosu. */
export const PITCH: Record<Role, number> = {
  uniform: 150, pan: 210, studentka: 380, babcia: 300, hydraulik: 180, sanepid: 240, dama: 400, dziecko: 560, kierownik: 200,
};

/** Pan Edek: komik kina niemego, nosi taki sam wąsik zupełnie legalnie. Dni liczone od zera. */
export const EDEK_DAYS: Record<number, 'shop' | 'pee'> = { 2: 'pee', 4: 'shop', 5: 'pee', 6: 'pee' };
export function edekLook(): Look {
  return {
    ...innocentLook('pan', false), skin: '#ffe6d6', hair: '#2f2540', hairStyle: 'curly', top: '#4a4458', topStyle: 'suit', accent: '#33222e',
    bottom: '#8a8298', hat: 'bowler', hatColor: '#3a3346', prop: 'cane', beard: false, bushy: false, glasses: false, bigNose: false, tells: ['wasik'],
  };
}

/** Ancymon udający Edka: zdradza go wielki nos i to, co wystaje spod garnituru. */
export function fakeEdekLook(): Look {
  return { ...edekLook(), skin: '#ffd0b8', bigNose: true, tells: ['wasik', Math.random() < 0.5 ? 'kolnierz' : 'oficerki'] };
}

export const GADGETS = [
  { id: 'gasmeter', price: 260 }, { id: 'mirror', price: 190 }, { id: 'lock', price: 380 },
  { id: 'dog', price: 240 }, { id: 'tea', price: 160 }, { id: 'cactus', price: 320 },
] as const;
