import type { Role } from './characters';

/**
 * shop      – uczciwe zakupy
 * pee       – uczciwe siku
 * naziBuy   – ancymon naprawdę chce tylko akcesoria kiblowe
 * naziAsk   – ancymon prosi o toaletę
 * naziTrick – ancymon kupuje papier, a potem i tak prosi
 */
export type Kind = 'shop' | 'pee' | 'naziBuy' | 'naziAsk' | 'naziTrick';

export interface Day {
  disguise: Role;
  plan: Kind[];
  /** ile wizualnych wpadek widać */
  tells: number;
  /** co ile sekund burczy / puszcza bąka */
  gas: number;
  patience: number;
  /** szansa, że niewinny ma mylącą cechę */
  decoy: number;
}

export const DAYS: Day[] = [
  {
    disguise: 'uniform',
    plan: ['shop', 'pee', 'naziAsk', 'shop', 'naziBuy', 'pee', 'naziAsk'],
    tells: 5, gas: 2.6, patience: 20, decoy: 0,
  },
  {
    disguise: 'babcia',
    plan: ['shop', 'pee', 'naziAsk', 'shop', 'naziTrick', 'pee', 'shop', 'naziAsk'],
    tells: 4, gas: 3, patience: 18, decoy: 0.2,
  },
  {
    disguise: 'hydraulik',
    plan: ['shop', 'naziAsk', 'pee', 'naziBuy', 'shop', 'naziAsk', 'pee', 'naziTrick'],
    tells: 3, gas: 3.4, patience: 17, decoy: 0.35,
  },
  {
    disguise: 'sanepid',
    plan: ['pee', 'shop', 'naziAsk', 'shop', 'naziTrick', 'pee', 'naziAsk', 'pee'],
    tells: 3, gas: 3.8, patience: 16, decoy: 0.4,
  },
  {
    disguise: 'dama',
    plan: ['shop', 'pee', 'naziAsk', 'pee', 'naziBuy', 'naziAsk', 'shop', 'pee', 'naziTrick'],
    tells: 2, gas: 4.2, patience: 15, decoy: 0.45,
  },
  {
    disguise: 'dziecko',
    plan: ['shop', 'naziAsk', 'pee', 'shop', 'naziTrick', 'pee', 'naziAsk', 'shop', 'pee'],
    tells: 2, gas: 4.4, patience: 14, decoy: 0.5,
  },
  {
    disguise: 'kierownik',
    plan: ['shop', 'pee', 'naziAsk', 'pee', 'naziTrick', 'shop', 'naziAsk', 'pee', 'naziBuy', 'naziAsk'],
    tells: 2, gas: 4.6, patience: 13, decoy: 0.5,
  },
];

/** Bazowa wysokość głosu. */
export const PITCH: Record<Role, number> = {
  uniform: 150, pan: 210, studentka: 380, babcia: 300, hydraulik: 180, sanepid: 240, dama: 400, dziecko: 560, kierownik: 200,
};
