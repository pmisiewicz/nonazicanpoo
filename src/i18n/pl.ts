import type { BaseTexts } from './types';

export const pl: BaseTexts = {
  money: (n) => `${n} zł`,
  dayOf: (n) => `Dzień ${n}/7`,
  takings: (m) => `Utarg: ${m}`,
  soundOn: 'Dźwięk: tak',
  soundOff: 'Dźwięk: nie',
  mute: 'Wycisz dźwięk',
  unmute: 'Włącz dźwięk',
  viewLabel: 'Widok sklepu zza lady',
  you: 'Ty',
  help: 'Sprzedawaj towary. Wpuszczaj klientów do toalety, ale TYLKO na siku.\nAncymonowi zawsze chce się dwójkę i zawsze kłamie. Odmawiaj uprzejmie!\nWypatruj wąsika i monokla, słuchaj brzucha. Wąs bywa zasłonięty albo sztuczny!\nMilczenie to zgoda: nie każ klientom czekać.',
  controlsMouse: 'Mysz albo klawisze 1, 2, 3',
  controlsTouch: 'Stukaj w przyciski.\nPrzeciągnij palcem, żeby się rozejrzeć.',
  start: 'Zacznij grę',
  rights: '© 2026 roxton @ Szwagier. Wszelkie prawa zastrzeżone.',
  contact: 'Kontakt: roxton@poczta.fm',
  boss: '~ Kierownik',
  toWork: 'Do roboty!',
  shiftOver: 'Koniec zmiany!',
  summary: (m, n) => `Utarg: ${m}\nPowstrzymane dwójki: ${n}`,
  lost: 'PRZEGRANA!',
  lostText: 'Nazi zrobił dwójkę.\nHistoria tego nie wybaczy. Toaleta też nie.',
  fired: 'ZWOLNIENIE!',
  firedText: 'Zero gwiazdek. Klienci uciekli do dyskontu,\na podłoga się lepi.',
  retry: 'Powtórz dzień',
  won: 'ZWYCIĘSTWO!',
  wonText: (m, n) => `Przez siedem dni żaden nazi nie zrobił dwójki.\nPowstrzymane dwójki: ${n}. Utarg: ${m}.\nPodobno do dziś szuka toalety.`,
  again: 'Jeszcze raz',
  sell: (m) => `Sprzedaj (${m})`,
  refuseSale: 'Odmów sprzedaży',
  letIn: 'Wpuść',
  refuse: 'Odmów uprzejmie',
  minusStar: '-1 gwiazdka',
  hungry: 'O, burczy. Bez obiadu dziś jestem.',
  childRefused: 'Mamo! Pan nie puszcza!',
  farts: ['PRRRT!', 'pfffft…', 'BRAAP!', 'prrt?'],
  gurgles: ['BURRRK', 'blub blub', 'GRRRUUU'],
  signs: {
    donut: 'DONUT\n-5%', fish: 'RYBKI', eat: 'JEDZ', drink: 'SOKI', motto: 'KLIENT\nNASZ PAN',
    onlyPee: 'TYLKO SIKU!', noPoo: 'ZAKAZ\nDWÓJKI', open: 'OTWARTE',
  },

  NAMES: {
  uniform: 'Oberst von Kloc',
  pan: 'Klient',
  studentka: 'Klientka',
  babcia: 'Babcia',
  hydraulik: 'Hydraulik',
  sanepid: 'Inspektor sanepidu',
  dama: 'Elegancka dama',
  dziecko: 'Dziecko',
  kierownik: 'Kierownik',
},

  NAZI: {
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
},

  NAZI_BUY: [
  'Dzisiaj naprafde tylko zakupy. Mam swoją toaletę. W domu. Daleko.',
  'Akcesoria kiblowe poproszę. Do… kolekcji. Nic nie chcę, tylko kupić.',
  'Papier trzywarstwowy, bitte. Dziś bez podstępu, słowo!',
],
  NAZI_BUY_THANKS: ['Danke! Znaczy… dziękuję!', 'Wunderbar! Będzie jak znalazł. Kiedyś.', 'Uczciwy interes! Auf Wiedersehen!'],
  NAZI_TRICK_BUY: ['Poproszę to wszystko. Bez powodu. Szybko.', 'Tylko te drobiazgi. I nic więcej… na razie.'],
  NAZI_TRICK_ASK: [
  'O, skoro już mam papier… to może skoczę na siku? Papier tylko do rąk!',
  'Muszę WYPRÓBOWAĆ towar. Na miejscu. Na siku, ma się rozumieć!',
  'Klient, który kupił papier, ma prawo do siku! Prawo konsumenta!',
],
  NAZI_LEAVE: [
  'Ja tu jeszcze WRÓCĘ! Małymi kroczkami…',
  'Verdammt! Znaczy… do widzenia…',
  'Dobra! Wytrzymam! Jestem z żelaza! …Oj. Oj oj oj.',
],
  NAZI_WIN: ['HA! Naiwniak! ACHTUNG, IDZIE DWÓJKA!', 'Hehehe… to NIE BĘDZIE siku!'],

  SHOP_LINES: {
  any: ['Dzień dobry! Tylko to poproszę.', 'Poproszę skasować, spieszę się na tramwaj.', 'Karta czy gotówka? A, to pan tu pyta.', 'Donut to dla kogoś bliskiego. Bliżej się nie da.', 'Ładnie tu dziś pachnie. Chyba.', 'Siatkę mam swoją, z 1998.'],
  uniform: [],
  pan: ['Żona dała listę, ale zgubiłem. To biorę to.'],
  studentka: ['To mój obiad na cały tydzień. Proszę nie oceniać.'],
  babcia: ['Świeże to, kochany? Bo ostatnio nie było świeże.', 'Dla wnusia biorę, bo chudziutki.'],
  hydraulik: ['Fajrant! Kasuj pan, bo głodny jestem.'],
  sanepid: ['Dziś prywatnie. Ale data ważności ładna, gratuluję.'],
  dama: ['Proszę zapakować elegancko, skarbie.'],
  dziecko: ['Dzień dobry! Uzbierałem do skarbonki!'],
  kierownik: ['Pracownicza zniżka, prawda? Żartuję. A może nie.'],
},
  PEE_LINES: {
  any: ['Przepraszam, czy mogę do toalety? Tylko siku.', 'Można skorzystać z WC? Oranżada zrobiła swoje!', 'Strasznie mi się chce siku. Mogę?'],
  uniform: [],
  pan: ['Korek był na dwie godziny. Błagam, tylko siku.'],
  studentka: ['Duża kawa to był błąd. Mogę szybko siku?', 'Czy jest tu toaleta? Muszę tylko siku.'],
  babcia: ['Kochany, puść babcię na siku. Tabletki moczopędne biorę.', 'Synku, siusiu mi się chce, autobus dopiero za godzinę.'],
  hydraulik: ['Szefie, cały dzień przy cudzych kiblach, a sam siku nie mam gdzie.'],
  sanepid: ['Prywatnie pytam: można siku? Bez protokołu.'],
  dama: ['Czy mogłabym przypudrować nosek? Tylko momencik.', 'Skarbie, muszę tylko przypudrować nos.'],
  dziecko: ['Proszę pana, mogę siusiu? Mama czeka przed sklepem.'],
  kierownik: ['Cześć, to ja. Zaglądam na siku i zaraz mnie nie ma.'],
},
  PEE_SURE: {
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
},
  PEE_THANKS: ['Dziękuję! Ratuje mi pan życie!', 'Uff! Pan to jest człowiek!', 'Już lecę, dziękuję!'],
  PEE_ACCIDENT: ['Oj… za późno.', 'No i proszę. No i mamy kałużę.', 'Nic pan nie widział.'],
  SHOP_THANKS: ['Dziękuję, miłego dnia!', 'Do widzenia!', 'Reszty nie trzeba!', 'Pięknie dziękuję!'],
  SHOP_REFUSED: ['Jak to pan nie sprzeda?! To jest SKLEP!', 'Skandal! Idę do konkurencji!'],
  REFUSALS: [
  'Najmocniej przepraszam, ale toaleta jest tylko dla personelu.',
  'Bardzo mi przykro, spłuczka ma dziś urlop.',
  'Z całym szacunkiem i serdecznością: nie.',
  'Ogromnie żałuję, ale nie. Życzę cudownego dnia!',
  'Proszę wybaczyć, klucz zjadł nam chomik.',
  'Uprzejmie odmawiam, ale bardzo ładne buty!',
  'Niestety nie mogę. Może donuta na pocieszenie?',
],
  ASK_SURE: 'Na pewno tylko siku?',
};
