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
  title: string;
  memo: string;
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
    title: 'Dzień 1: Mundur',
    memo: 'Witamy w pracy! Sprzedawaj towary, a klientów puszczaj do toalety TYLKO na siku. Kręci się tu taki jeden w mundurze. On zawsze kłamie. Nazi nie może zrobić dwójki!',
    disguise: 'uniform',
    plan: ['shop', 'pee', 'naziAsk', 'shop', 'naziBuy', 'pee', 'naziAsk'],
    tells: 5, gas: 2.6, patience: 20, decoy: 0,
  },
  {
    title: 'Dzień 2: Babcia',
    memo: 'Podobno ancymon zwinął komuś chustkę i laskę. Prawdziwe babcie wpuszczaj, bo to zacne kobiety. I zwykle nie mają wąsika.',
    disguise: 'babcia',
    plan: ['shop', 'pee', 'naziAsk', 'shop', 'naziTrick', 'pee', 'shop', 'naziAsk'],
    tells: 4, gas: 3, patience: 18, decoy: 0.2,
  },
  {
    title: 'Dzień 3: Hydraulik',
    memo: 'Nie zamawiałem hydraulika. A jeśli zamawiałem, to on też czasem musi siku. Słuchaj brzuchów!',
    disguise: 'hydraulik',
    plan: ['shop', 'naziAsk', 'pee', 'naziBuy', 'shop', 'naziAsk', 'pee', 'naziTrick'],
    tells: 3, gas: 3.4, patience: 17, decoy: 0.35,
  },
  {
    title: 'Dzień 4: Sanepid',
    memo: 'Kontrola! Prawdziwy inspektor jest spokojny i pachnie mydłem. Fałszywy trzyma się za tyłek.',
    disguise: 'sanepid',
    plan: ['pee', 'shop', 'naziAsk', 'shop', 'naziTrick', 'pee', 'naziAsk', 'pee'],
    tells: 3, gas: 3.8, patience: 16, decoy: 0.4,
  },
  {
    title: 'Dzień 5: Dama',
    memo: 'Elegancka dama chce tylko przypudrować nosek. Zwróć uwagę, KTÓRY to nosek i co przy tym burczy.',
    disguise: 'dama',
    plan: ['shop', 'pee', 'naziAsk', 'pee', 'naziBuy', 'naziAsk', 'shop', 'pee', 'naziTrick'],
    tells: 2, gas: 4.2, patience: 15, decoy: 0.45,
  },
  {
    title: 'Dzień 6: Dziecko',
    memo: 'Dzieci są super. Dzieci z monoklem i basem są podejrzane.',
    disguise: 'dziecko',
    plan: ['shop', 'naziAsk', 'pee', 'shop', 'naziTrick', 'pee', 'naziAsk', 'shop', 'pee'],
    tells: 2, gas: 4.4, patience: 14, decoy: 0.5,
  },
  {
    title: 'Dzień 7: Kierownik',
    memo: 'Dziś zajrzę osobiście. Wpuść mnie na siku bez gadania! Ale jakby przyszło nas dwóch… to ten prawdziwy nie puszcza bąków. Zwykle.',
    disguise: 'kierownik',
    plan: ['shop', 'pee', 'naziAsk', 'pee', 'naziTrick', 'shop', 'naziAsk', 'pee', 'naziBuy', 'naziAsk'],
    tells: 2, gas: 4.6, patience: 13, decoy: 0.5,
  },
];

export const NAMES: Record<Role, string> = {
  uniform: 'Oberst von Kloc',
  pan: 'Klient',
  studentka: 'Klientka',
  babcia: 'Babcia',
  hydraulik: 'Hydraulik',
  sanepid: 'Inspektor sanepidu',
  dama: 'Elegancka dama',
  dziecko: 'Dziecko',
  kierownik: 'Kierownik',
};

/** Bazowa wysokość głosu. */
export const PITCH: Record<Role, number> = {
  uniform: 150, pan: 210, studentka: 380, babcia: 300, hydraulik: 180, sanepid: 240, dama: 400, dziecko: 560, kierownik: 200,
};

export interface NaziLines {
  ask: string[];
  sure: string[];
  /** kolejne próby po odmowie, coraz głupsze */
  haggle: string[];
}

export const NAZI: Partial<Record<Role, NaziLines>> = {
  uniform: {
    ask: [
      'Guten Tag! Ja bym chciał do toaleta. Ale TYLKO siku, ja?',
      'Halo, sprzedafca! Gdzie jest klo? Ja mam malutkie, tycie siku!',
    ],
    sure: [
      'Jawohl! Siku! Płynne! Znaczy… normalne!',
      'Kto panu mófił o dwójce?! Znaczy… jaka dwójka?',
    ],
    haggle: [
      'Ale to bendzie siku ekspresowe! Zwei sekunden!',
      'Słowo honoru oficera! To burczenie to… mój czołg.',
      'A jak ja tam tylko USIĄDĘ? Dla odpoczynku?',
    ],
  },
  babcia: {
    ask: [
      'Oj, synku, wpuść starą babcię na siku… Kolana już nie te, ja?',
      'Dzień dobry, wnusiu! Babunia tylko siku i zurück na mszę.',
    ],
    sure: [
      'No siku, siku! Babcie robią tylko siku, to jest naukowo dowiedzione!',
      'Ja, natürlich! To znaczy… o Jezusicku, pewnie że siku!',
    ],
    haggle: [
      'A dam ci cukierka! Z kieszeni munduru… znaczy fartuszka!',
      'Za moich czasów to się puszczało! Jak ja BYŁEM… byłam młodą panną!',
      'Ten wąs to mam po dziadku, a ten brzuch burczy ze wzruszenia!',
    ],
  },
  hydraulik: {
    ask: [
      'Dobry. Ja sprafdzić rurę w kiblu. Od środka. Na siedząco. A, i siku.',
      'Awaria u pana! Muszę przetestować spłuczkę. Tylko siku, oczywiście.',
    ],
    sure: [
      'Siku testowe! Procedura taka! Norma DIN 1986!',
      'No… hydraulicy robią siku. Kluczem. Trzynastką.',
    ],
    haggle: [
      'Panie, bez próby CIĘŻKIEJ nie podbiję gwarancji!',
      'To nie ja burczę, to rury! Słyszy pan? Kompletnie zapchane!',
      'Fachowiec prosi! Szybki test na dwa… na JEDEN klocek! Hamulcowy!',
    ],
  },
  sanepid: {
    ask: [
      'Kontrola! Muszę zbadać toaletę. Osobiście. Próbka… tylko siku.',
      'Sanepid. Proszę natychmiast otworzyć WC, bo wlepię Strafe! Mandat!',
    ],
    sure: [
      'W protokole jest „siku”. Proszę nie patrzeć, co jest skreślone.',
      'Kwestionujesz pan inspektora?! Siku, paragraf jeden! Nie dwa!',
    ],
    haggle: [
      'To zapach z pana sklepu! Zapisuję! …Uff. Już przeszło.',
      'Dam pięć gwiazdek czystości! Jeszcze zanim skończę!',
      'Zamknę ten sklep! Tylko najpierw zamknę się w kiblu!',
    ],
  },
  dama: {
    ask: [
      'Ach, kochanieńki! Ja tylko przypudruję nosek. Nic więcej, mein Schatz!',
      'Uch, jaki upał! Muszę pilnie przypudrować nos. Bardzo pilnie. JUŻ.',
    ],
    sure: [
      'Pudrować! Nosek! To małe pudrowanie, nie DUŻE pudrowanie!',
      'Damy nie robią dwójki, głuptasku! Damy… prrr… pachną fiołkami!',
    ],
    haggle: [
      'Ale ja mam bardzo duży nos! To potrwa z kwadrans, z gazetą!',
      'Ten dźwięk? To moja torebka. Skóra. Skrzypi. Ze środka.',
      'Dżentelmen by wpuścił! Generał by wpuścił! JA BYM SIEBIE WPUŚCIŁ!',
    ],
  },
  dziecko: {
    ask: [
      'Plose pana, ja chcę siusiu! Mam pięć lat i ani jednego Panzera!',
      'Dzień dobly! Mama kazała siusiu. Mama jest… w Berlinie. W sklepie obok!',
    ],
    sure: [
      'Siusiu! Dzieci nie znają innych rzeczy! Ja nawet nie umiem liczyć do dwóch!',
      'Tylko siusiu, słowo zucha! Zuch Hans! Znaczy Jasio!',
    ],
    haggle: [
      'Bo się popłaczę! Uwaga, płaczę! BUUU… prrt.',
      'Oddam panu lizaka! Prawie nie lizany! Trochę wąsem ruszony!',
      'Ja mam kolana z tyłu, bo szybko rosnę! Wpuść pan malucha!',
    ],
  },
  kierownik: {
    ask: [
      'No cześć, pracowniku. To ja, twój Kierownik. Otwieraj kibel. Tylko siku.',
      'Inspekcja własna! Kierownik idzie na siku! Schnell! Znaczy: proszę.',
    ],
    sure: [
      'Oczywiście, że siku! Mam to w umowie! Na stronie dwó… pierwszej!',
      'Nie poznajesz szefa? Przecież mam krawat! Kierownicy mają krawat!',
    ],
    haggle: [
      'Dostaniesz podwyżkę! Dwójkę! DWIE ZŁOTE! Dwie złote miałem na myśli!',
      'Zwalniam cię! Przywracam! Zwalniam! Błagam cię, człowieku!',
      'JA SIEDEM DNI NIE ROBIŁEM! SIEDEM DNI! …Znaczy siku. Siku nie robiłem.',
    ],
  },
};

export const NAZI_BUY = [
  'Dzisiaj naprafde tylko zakupy. Mam swoją toaletę. W domu. Daleko.',
  'Akcesoria kiblowe poproszę. Do… kolekcji. Nic nie chcę, tylko kupić.',
  'Papier trzywarstwowy, bitte. Dziś bez podstępu, słowo!',
];
export const NAZI_BUY_THANKS = ['Danke! Znaczy… dziękuję!', 'Wunderbar! Będzie jak znalazł. Kiedyś.', 'Uczciwy interes! Auf Wiedersehen!'];
export const NAZI_TRICK_BUY = ['Poproszę to wszystko. Bez powodu. Szybko.', 'Tylko te drobiazgi. I nic więcej… na razie.'];
export const NAZI_TRICK_ASK = [
  'O, skoro już mam papier… to może skoczę na siku? Papier tylko do rąk!',
  'Muszę WYPRÓBOWAĆ towar. Na miejscu. Na siku, ma się rozumieć!',
  'Klient, który kupił papier, ma prawo do siku! Prawo konsumenta!',
];
export const NAZI_LEAVE = [
  'Ja tu jeszcze WRÓCĘ! Małymi kroczkami…',
  'Verdammt! Znaczy… do widzenia…',
  'Dobra! Wytrzymam! Jestem z żelaza! …Oj. Oj oj oj.',
];
export const NAZI_WIN = ['HA! Naiwniak! ACHTUNG, IDZIE DWÓJKA!', 'Hehehe… to NIE BĘDZIE siku!'];

export const SHOP_LINES: Record<'any' | Role, string[]> = {
  any: ['Dzień dobry! Tylko to poproszę.', 'Poproszę skasować, spieszę się na tramwaj.', 'Karta czy gotówka? A, to pan tu pyta.', 'Donut to dla kolegi. Kolega to ja.', 'Ładnie tu dziś pachnie. Chyba.', 'Siatkę mam swoją, z 1998.'],
  uniform: [],
  pan: ['Żona dała listę, ale zgubiłem. To biorę to.'],
  studentka: ['To mój obiad na cały tydzień. Proszę nie oceniać.'],
  babcia: ['Świeże to, kochany? Bo ostatnio nie było świeże.', 'Dla wnusia biorę, bo chudziutki.'],
  hydraulik: ['Fajrant! Kasuj pan, bo głodny jestem.'],
  sanepid: ['Dziś prywatnie. Ale data ważności ładna, gratuluję.'],
  dama: ['Proszę zapakować elegancko, skarbie.'],
  dziecko: ['Dzień dobry! Uzbierałem do skarbonki!'],
  kierownik: ['Pracownicza zniżka, prawda? Żartuję. A może nie.'],
};
export const PEE_LINES: Record<'any' | Role, string[]> = {
  any: ['Przepraszam, czy mogę do toalety? Tylko siku.', 'Można skorzystać z WC? Wypiłem za dużo oranżady!', 'Strasznie mi się chce siku. Mogę?'],
  uniform: [],
  pan: ['Korek był na dwie godziny. Błagam, tylko siku.'],
  studentka: ['Duża kawa to był błąd. Mogę szybko siku?', 'Czy jest tu toaleta? Muszę tylko siku.'],
  babcia: ['Kochany, puść babcię na siku. Tabletki moczopędne biorę.', 'Synku, siusiu mi się chce, autobus dopiero za godzinę.'],
  hydraulik: ['Szefie, cały dzień przy cudzych kiblach, a sam siku nie mam gdzie.'],
  sanepid: ['Prywatnie pytam: można siku? Bez protokołu.'],
  dama: ['Czy mogłabym przypudrować nosek? Tylko momencik.', 'Skarbie, muszę tylko przypudrować nos.'],
  dziecko: ['Proszę pana, mogę siusiu? Mama czeka przed sklepem.'],
  kierownik: ['Cześć, to ja. Zaglądam na siku i zaraz mnie nie ma.'],
};
export const PEE_SURE: Record<'any' | Role, string[]> = {
  any: ['No siku, a co innego? Zaraz się zsikam!', 'Tylko siku, przysięgam na paragon.', 'Tak! Siku! Czemu pan o to pyta?!'],
  uniform: [],
  pan: [],
  studentka: [],
  babcia: ['Siku, kochany, siku. W moim wieku nie ma co kłamać.'],
  hydraulik: ['Jedyneczka, szefie. Zawodowo mówię.'],
  sanepid: ['Siku. Umyję ręce przez regulaminowe 30 sekund.'],
  dama: ['No dobrze, siku! Musiał pan to z damy wyciągać?'],
  dziecko: ['Siusiu! Dwójkę zrobiłem w domu!'],
  kierownik: ['Siku. I doceniam czujność, tak trzymać!'],
};
export const PEE_THANKS = ['Dziękuję! Ratuje mi pan życie!', 'Uff! Pan to jest człowiek!', 'Już lecę, dziękuję!'];
export const PEE_ACCIDENT = ['Oj… za późno.', 'No i proszę. No i mamy kałużę.', 'Nic pan nie widział.'];
export const SHOP_THANKS = ['Dziękuję, miłego dnia!', 'Do widzenia!', 'Reszty nie trzeba!', 'Pięknie dziękuję!'];
export const SHOP_REFUSED = ['Jak to pan nie sprzeda?! To jest SKLEP!', 'Skandal! Idę do konkurencji!'];
export const REFUSALS = [
  'Najmocniej przepraszam, ale toaleta jest tylko dla personelu.',
  'Bardzo mi przykro, spłuczka ma dziś urlop.',
  'Z całym szacunkiem i serdecznością: nie.',
  'Ogromnie żałuję, ale nie. Życzę cudownego dnia!',
  'Proszę wybaczyć, klucz zjadł nam chomik.',
  'Uprzejmie odmawiam, ale bardzo ładne buty!',
  'Niestety nie mogę. Może donuta na pocieszenie?',
];
export const ASK_SURE = 'Na pewno tylko siku?';
