import type { Story } from './story';

export const plStory: Story = {
  // bez zdradzania przebrań; numer dnia tylko zapowiedziany
  DAYS: [
    { title: 'Dzień 1: Pierwsza zmiana', memo: 'Witamy w pracy! Sprzedawaj towary, a do toalety puszczaj TYLKO na siku. Kręci się tu jeden ancymon, który zawsze kłamie. Patrz na ubiór i zachowanie. Nazi nie może zrobić dwójki!' },
    { title: 'Dzień 2: Lepkie ręce', memo: 'Ginie nam papier. Hurtowo. Miej oko na każdego, komu nagle rośnie brzuch. I nie wierz ciszy: niektórzy tylko wstrzymują.' },
    { title: 'Dzień 3: Nerwy', memo: 'Ktoś tu źle znosi odmowę. Trzymaj ręce blisko słoików. I zerkaj w głąb sklepu, bo podobno ktoś chodzi bokiem.' },
    { title: 'Dzień 4: Przesyłka', memo: 'Nie zamawialiśmy żadnej paczki. Powtarzam: ŻADNEJ. Jeśli coś tyka, to nie jest kurczak.' },
    { title: 'Dzień 5: Świeża ryba', memo: 'Dorsz w promocji. Proszę dopilnować, żeby klienci używali go zgodnie z przeznaczeniem.' },
    { title: 'Dzień 6: Rachunek za prąd', memo: 'Zapłaciłem. Prawie na pewno zapłaciłem. Na wszelki wypadek pod ladą leży latarka.' },
    { title: 'Dzień 7: Grubsza sprawa', memo: 'Od rana trzęsą się szyby. To pewnie tramwaj. Nie mamy tu tramwajów. Powodzenia, ja dziś pracuję zdalnie.' },
  ],
  MORE: {
    uniform: {
      ask: ['Ja składam oficjalny wniosek o siku! W trzech kopiach! Szybko, bo trzecia przecieka!', 'Bitte, ja tylko na sekunde. Mam własny papier. To znaczy… chusteczkę!'],
      sure: ['Siku! Ein, zwei… NEIN, tylko ein! Tylko EIN!', 'Moje jelita milczą! To znaczy… nie są przedmiotem tej rozmowy!'],
      haggle: ['Ja mam medal za siku! Gdzie? W praniu!', 'Pan nie wie, kim ja jestem! Ja też już ledwo wiem! Ciśnienie na mózg!'],
    },
    babcia: {
      ask: ['Wnusiu, babci się chce. Po grochówce… po HERBATCE babci się chce!', 'Kochaneczku, wpuść, bo mi sztuczna szczęka szczęka. I nie tylko szczęka.'],
      sure: ['Siku, słoneczko! Babcia by cię okłamała? Babcia ma różaniec! Z granatów… granatowy!', 'Jedyneczka, na mój nieboszczyk wąs!'],
      haggle: ['Zrobię ci na drutach sweter! Feldgrau! Bardzo twarzowy!', 'Babcia zaraz zemdleje! Prosto na sedes, jak Bóg da!'],
    },
    hydraulik: {
      ask: ['Ja z administracji. Zgłoszono, że toaleta jest za mało używana.', 'Szefie, trzeba odpowietrzyć. Rurę. Albo mnie. Jedno z dwojga.'],
      sure: ['Siku, ale fachowe! Z kolankiem i uszczelką!', 'Panie, ja dwójki to nie widziałem od… od śniadania.'],
      haggle: ['Dam fakturę! Dam dwie! Słyszy pan, jak ja ciągle o tym dwa?!', 'Bez toalety nie ręczę za ciśnienie w instalacji! MOJEJ instalacji!'],
    },
    sanepid: {
      ask: ['Pobieram wymazy z deski. Własnym… sprzętem. Proszę się odsunąć.', 'Rutynowe badanie akustyki muszli. Potrwa ze trzy gazety.'],
      sure: ['Próbka płynna, punkt pierwszy! Punkt drugi utajniono!', 'Siku urzędowe! Z pieczątką! Proszę nie pytać, gdzie ta pieczątka!'],
      haggle: ['Mam nakaz! Na papierze! Toaletowym, ale podpisany!', 'Odmowa to utrudnianie kontroli! Zwieraczy!'],
    },
    dama: {
      ask: ['Mon chéri, mój nosek błaga o puder. Jęczy wręcz. Słyszysz? To nosek.', 'Dama ma swoje potrzeby. Jedną. Ogromną. Pudrową.'],
      sure: ['Sam puder! Dwie warstwy! JEDNĄ warstwę!', 'Ten zapach to „Eau de Kapusta”, Paryż, limitowana edycja!'],
      haggle: ['Rzucę ci chusteczkę! Rzucę ci pończochę! Rzucę tę robotę!', 'Kapelusz mi się trzęsie z rozpaczy! I nie tylko kapelusz!'],
    },
    dziecko: {
      ask: ['Plose pana, mój miś chce siusiu. Miś waży sto kilo i ma wąsik.', 'Ja się zgubiłem w drodze do łazienki. Między musztardą a… musztrą! Musztardą!'],
      sure: ['Siusiu! Pani w przedszkolu mówi, że mam pęcherz jak generał!', 'Tylko siusiu! Dwójkę to miałem z matematyki! Ze wszystkiego!'],
      haggle: ['Powiem mamie! Mama ma dywizję… telewizję!', 'Pokażę panu sztuczkę! Znikam! Drzwi, klapa i mnie nie ma!'],
    },
    kierownik: {
      ask: ['Inwentaryzacja kibla. Liczę: jeden. Muszę go policzyć od środka.', 'Pracowniku miesiąca! Nagroda czeka w toalecie. Pójdę sprawdzić pierwszy.'],
      sure: ['Siku służbowe! W godzinach! Odliczę sobie od pensji!', 'Kierownik nie kłamie, kierownik zarządza prawdą!'],
      haggle: ['Dam ci urlop! Dam ci DWA! Znowu to dwa, no co ja mam z tym dwa!', 'Oddam ci swoje biurko! Pod biurkiem też już próbowałem!'],
    },
  },
  MORE_SHOP: [
    'Czy te jajka są od szczęśliwych kur? A od w miarę zadowolonych?', 'W planie był tylko chleb. Nie ma chleba. Jest wszystko inne.',
    'To na dietę. Od jutra. Dziś jest pożegnanie.', 'Ten lizak to nasza tajemnica.', 'Skasuje pan szybko? Hulajnoga stoi na jeżu. Dmuchanym.',
    'Ogórki dla kota. Kot jest dziwny.', 'Mój horoskop kazał kupić nabiał.', 'U was taniej niż w dyskoncie i mniej płaczą przy kasie.',
  ],
  MORE_PEE: [
    'Herbata, kawa i kompot. W tej kolejności. Mogę siku?', 'Błagam o toaletę. Autokar odjechał, pęcherz został.',
    'Tylko siku, a za to powiem panu komplement.', 'Czy tu się sika za darmo, czy trzeba coś kupić? Kupię gumę!',
    'Kot w internecie był zbyt śmieszny i teraz to pilne.', 'Szybkie siku i znikam, nawet pan nie zauważy!',
  ],
  MORE_REFUSALS: [
    'Toaleta medytuje. Proszę jej nie przeszkadzać.', 'Z radością odmawiam. To znaczy: z żalem. Z żalem!',
    'Chętnie, ale nie. I to „nie” jest z całego serca.', 'Mamy tam teraz wystawę minerałów.',
    'Deska jest w delegacji w Radomiu.', 'Regulamin, paragraf drugi: żadnych drugich.',
    'Doceniam pańską szczerość, której nie było.', 'Nie, ale proszę przyjąć ten uśmiech.',
  ],
  MORE_LEAVE: [
    'Zapamiętam to! Zapiszę! Ma pan może papier?!', 'Idę! Ale moja dwójka zostaje tu duchem!',
    'To nie jest odwrót! To taktyczne zaciśnięcie!', 'Historia mnie rozgrzeszy! Może nie. Raczej nie.',
  ],
  pressure: 'Ciśnienie',
  speaker: 'Kierownik przez głośnik',
  next: 'Dalej',
  whatNext: 'A co z resztą?',
  eraseAsk: 'Masz zapisaną grę. Zacząć od nowa? Gadżety i utarg przepadną jak papier w WC.',
  eraseYes: 'Tak, od nowa',
  eraseNo: 'Wróć',
  resume: (d) => `Kontynuuj: dzień ${d}`,
  newGame: 'Nowa gra',
  endless: (b) => (b ? `Bez końca (rekord: ${b})` : 'Tryb bez końca'),
  toMenu: 'Do menu',
  endlessOver: 'KONIEC BEZ KOŃCA',
  endlessText: (n, b, m) => `Powstrzymane dwójki: ${n}\nRekord: ${b}\nUtarg: ${m}\nNic nie trwa wiecznie. Oprócz jego potrzeby.`,
  stoppedCount: (n) => `Odmowy: ${n}`,
  toShop: 'Na zakupy',
  shopTitle: 'Sklep dla sklepu',
  shopText: (m) => `Masz ${m}. Weź jedną rzecz. Reklamacji nie przyjmujemy, bo sami tu pracujemy.`,
  skipShop: 'Nic nie biorę',
  GADGETS: {
    gasmeter: ['Bąkometr', 'Miga, gdy ktoś ma gazy. Bywa zawodny jak nos teścia.'],
    mirror: ['Lustro', 'Złodziej i skradacz są wolniejsi. Zatrzymują się poprawić grzywkę.'],
    lock: ['Zamek do WC', 'Raz dziennie ratuje przed Twoją pomyłką.'],
    dog: ['Jamnik Helmut', 'Warczy na ancymona. Na listonosza też, z zasady.'],
    tea: ['Meliska', 'Klienci czekają dłużej. Niektórzy przysypiają.'],
    cactus: ['Kaktus Zbyszek', 'Raz dziennie ratuje gwiazdkę. Nikt nie wie jak.'],
  },
  barks: ['HAU!', 'WRRR!', 'HAU HAU!'],
  lockClick: 'KLIK! ZAMKNIĘTE',
  LOCKED: ['ZAMKNIĘTE?! Co za podłość! Co za solidny zamek!', 'Klamka nie idzie! JA zaraz pójdę! W SPODNIE!', 'Oszustwo! Ja tu przyszedłem oszukiwać, nie pan!'],
  cactusSaves: 'KAKTUS RATUJE GWIAZDKĘ',
  STOPPED: ['DWÓJKA POWSTRZYMANA!', 'NEIN DLA DWÓJKI!', 'KIBEL OCALONY!', 'KLOC W ODWROCIE!', 'DESKA BEZPIECZNA!'],
  DESPERATE: [
    [
      'Wczoraj próbowałem w lesie! Dzik powiedział, że zajęte!', 'Ja już trzy dni śpię na stojąco! Ze skrzyżowanymi nogami!',
      'Proszę! Mój brzuch zaczął mówić po czesku!', 'Dam panu zegarek! Stoi! Jak ja! Też nie może ruszyć!',
      'W bibliotece mi odmówili! W zoo mi odmówili! PINGWIN mi odmówił!',
    ],
    [
      'Lekarz powiedział, że jestem medycznie workiem kartofli!', 'Jak kichnę, to stracimy obaj! Pan sklep, ja godność!',
      'Ja widzę tunel! Na końcu jest światło! I PAPIER!', 'Napisałem do niej wiersz! Do toalety! „O biała, o zimna, o ty…”',
      'Oddam wąsik! Ten prawdziwy! Rośnie od czterdziestego… czwartku!',
    ],
    [
      'Ja już nie chodzę, ja jestem TRANSPORTOWANY przez ciśnienie!', 'Sejsmolodzy dzwonili! Pytają, czy to ja!',
      'Podpiszę kapitulację! Bezwarunkową! Znowu!', 'Mam imię dla niej! Dla dwójki! GERTRUDA! Pan rozdziela RODZINĘ!',
      'Mój guzik w spodniach poddał się pierwszy! Zuch chłopak!',
    ],
  ],
  HOLD_FAIL: [
    'To… krzesło. Tu nie ma krzesła? To był duch krzesła.', 'NIE TRZEBA BYŁO PYTAĆ! Trzymałem to od Wrocławia!',
    'To aplauz! Moje spodnie biją brawo pańskiej czujności!', 'Trąbka! Gram na trąbce! Bez trąbki!', 'Słyszał pan? Kaczka. Duża kaczka. Bardzo chora kaczka.',
  ],
  PAINT: {
    alien: ['Tak, jestem kosmitą. U nas wszyscy mają zieloną twarz i różowe ręce. Gatunek taki. Rękawiczkowy.', 'Bip blop! Przybywam w pokoju! Najlepiej w pokoju z sedesem!'],
    robot: ['JESTEM. ROBOT. MUSZĘ. SPUŚCIĆ. OLEJ. Tylko olej, ja?', 'Błąd systemu. Twarz srebrna, uszy z promocji. Proszę nie drapać, bo schodzi.'],
    carrot: ['Jestem marchewką. Eko. Marchewki robią tylko siku, to się nazywa sok.', 'To karoten! Za dużo karotenu! Na uszy nie starczyło!'],
  },
  actStop: 'STÓJ!', actPush: 'PCHAJ!', actSplit: 'ROZDZIEL!', actPlug: 'ZATKAJ!', missed: 'PUDŁO!',
  THEFT_START: ['Ja tylko oglądam. Rękami. Do kieszeni.', 'Nie widzi mnie pan. Jestem regałem.', 'Ten papier sam mi wskoczył! Zaraz… jeszcze jeden wskakuje!'],
  theftAlarm: 'ZŁODZIEJ!',
  theftHint: 'Klikaj złodzieja, zanim ucieknie!',
  THEFT_CAUGHT: ['To nie kradzież! To pożyczka! Oddam ZUŻYTE!', 'Ja jestem w ciąży! Z papierem! Trzywarstwowe trojaczki!', 'Rekwiruję w imieniu mojego tyłka! …Dobrze, oddaję.'],
  THEFT_LOST: ['Uciekł z papierem. Policja pyta o rysopis. Powiedziałem: zdesperowany.', 'I poszedł. Zostawił ślad z rolki aż do rynku.'],
  RAGE_START: ['NEIN?! To ja panu POKAŻĘ promocję! WSZYSTKO W DÓŁ!', 'Skoro nie mogę zrobić bałaganu TAM, zrobię go TU!', 'Moja cierpliwość pękła! Jedyne, co mogło dziś pęknąć!'],
  rageHint: 'Łap towar, zanim się rozbije!',
  smash: 'BRZDĘK!',
  rageGood: (n, all) => `Uratowane ${n} z ${all}! Zatrudnię pana jako siatkę.`,
  rageBad: (n, all) => `Uratowane ${n} z ${all}. Reszta to teraz sałatka. Z nutą szkła.`,
  PARCEL_START: ['Prezent. Od… wielbiciela. Nie tyka! To znaczy: nie tykać!', 'Przesyłka dla toalety. Osobista. Ja już lecę, bitte nie otwierać przy ogniu!'],
  PARCEL_NOBODY: ['Ktoś zostawił paczkę. Paczka sapie. Proszę coś z nią zrobić.', 'Czy ta paczka właśnie burknęła? Proszę wypchnąć ją z lady.'],
  parcelHint: 'Zepchnij paczkę z lady!',
  parcelClock: 'To był budzik. Ustawiony na „dwójkę”. Subtelny to on nie jest.',
  parcelStew: 'Bigos. Dojrzewał od wojny. Nie powiem, której. Proszę nie wąchać ściany.',
  PARCEL_SELF: ['Niespodzianka! To ja! Paczka była pocztą, a ja jestem PILNY! Siku?', 'Oddychałem przez dziurkę! Leżałem w pozycji priorytetowej! Mogę do WC?!'],
  FIGHT_VICTIM: ['Dzień dobry, ja tylko po dorsza. Spokojny dzień, prawda?', 'Podobno macie świeżą rybę. Uwielbiam ryby. Nigdy mnie nie skrzywdziły.'],
  FIGHT_START: ['TY! Ty byłeś w toalecie! WIDZIAŁEM, jaki wyszedłeś SZCZĘŚLIWY!', 'Zająłeś mi kolejkę do kolejki! Poznaj mojego DORSZA!', 'Uśmiechasz się jak ktoś PO! Broń się, płaszczko!'],
  fightHint: 'Rozdziel ich, szybko!',
  slaps: ['PLASK!', 'CHLAST!', 'FLĄDRA!', 'DORSZ!'],
  FIGHT_CAUGHT: ['On zaczął! Miał RUCH! Rano! REGULARNY!', 'Dobrze, puszczam rybę! Nic innego nie pozwalają mi tu puścić!'],
  FIGHT_THANKS: ['Dziękuję! Ryba była mrożona, honor mam świeży.', 'Nic mi nie jest. Tylko wszystko smakuje mi Bałtykiem.'],
  FIGHT_LOST: ['Mam na głowie dorsza. Zostawię go, chyba mi pasuje.', 'Napiszę opinię. Jedna gwiazdka. Za świeżość ryby.'],
  tiptoe: ['tup…', 'cichutko…', 'tup… tup…', 'jestem cieniem…', 'szur…'],
  sneakLabel: 'Podejrzany ruch w głębi sklepu',
  SNEAK_CAUGHT: ['Ja tu tylko… tańczę!', 'To ruchome schody!', 'Lunatykuję! Chrrr!', 'Pomyliłem z domem!', 'Jestem przeciągiem!'],
  BLACKOUT_START: ['Oho, prąd siadł. Ktoś przeciął kabel. Zębami. Latarka jest pod ladą!', 'Ciemno! I ktoś tu chichocze po niemiecku. Świeć!'],
  blackoutHint: 'Oświetl go i kliknij, zanim dojdzie do WC!',
  BLACKOUT_CAUGHT: ['Zgaś to! Ja jestem nocnym… nocnikiem! Nocnym markiem!', 'Oślepiasz moje plany! Prawie czułem deskę!', 'To nie ja! To mój cień! On też już nie może!'],
  tankRumble: 'Coś się trzęsie. Jeśli to on, to albo czołg, albo już nie wytrzymał.',
  tankIntro: 'SIEDEM DNI! SIEDEM! Skoro ja nie mogę do toalety, to toaleta będzie moja! PANZER, VOR! …Kto zaparkował tu regał?!',
  tankPhase1: 'Odbijaj rolki papieru!',
  tankMid: 'Dość papieru! Zostały mi tylko trzy rolki, a te są OSOBISTE! Ładować coś grubszego!',
  tankPlugged: 'Halo? Czemu lufa robi „glup”? CZEMU ONA ROBI „GLUP”?!',
  TANK_PLEAS: [
    'Dobrze. Bez przebrania. Bez wąsa. Dobra, z wąsem. Bitte. Jedna dwójka. Mała. Ma na imię Gertruda.',
    'Oddam czołg! Oddam mundur! Oddam Gertrudę do żłobka! Tylko WPUŚĆ!',
    'Ja już nie kłamię! TAK! TO DWÓJKA! ZAWSZE BYŁA DWÓJKA! Jestem wolny! To jak, mogę?',
  ],
  tankLost: 'CZOŁG GÓRĄ',
  tankLostText: 'Papier wszędzie, regały w gruzach, a on szuka klapy. Na szczęście kierownik ma ubezpieczenie od czołgów.',
  tankRetry: 'Jeszcze raz na czołg',
  endAsk: 'Czyli to koniec. Odchodzę. Czołg biorę na hol… Czemu się pan tak patrzy na mój czołg?',
  endReveal: 'Proszę pana. W tym czołgu jest toaleta. Model „Komfort”. Z podgrzewaną deską.',
  endPickles: '…Tam trzymałem ogórki. SIEDEM DNI. TRZYMAŁEM TAM. OGÓRKI.',
  naziEpilogue: 'Szuka do dziś. Widziano go w lesie, na dworcu i w kolejce do latarni morskiej. Wszędzie grzecznie odmówiono. Gertruda ma się dobrze.',
  REGULARS: {
    zenek: {
      name: 'Pan Zenek',
      scenes: [
        { line: 'Chcę zwrócić tego śledzia. Dziwnie na mnie patrzył.', items: ['ryba'], options: [
          { label: 'Przyjmij zwrot', reply: 'Dziękuję. Proszę mu powiedzieć, że to nie jego wina.', money: -5 },
          { label: 'Zwrotów brak', reply: 'Trudno. Idziemy, Marek.', money: 0 }] },
        { line: 'To znowu śledź. Ten sam. Wrócił do mnie w nocy.', items: ['ryba'], options: [
          { label: 'Daj mu czapkę', reply: 'Widzisz, Marek? Pan cię szanuje. Reszty nie trzeba.', money: 8 },
          { label: 'Niech pan go zje', reply: 'ZJEŚĆ?! Po tym, co mi wyznał?!', money: 0 }] },
        { line: 'Marek nauczył się aportować. Potrzebuję piłeczki. Albo jajka.', items: ['jajka'], options: [
          { label: 'Sprzedaj jajka', reply: 'Marek! Zobacz! Dziesięć piłeczek!', money: 11 },
          { label: 'Śledzie nie aportują', reply: 'Tak samo mówili o rowerze.', money: 0 }] },
        { line: 'Marek startuje na radnego. Zbieram podpisy i ogórki.', items: ['ogorki'], options: [
          { label: 'Podpisz się', reply: 'Marek nie zapomni. Ma pamięć złotej rybki, ale nie zapomni.', money: 7 },
          { label: 'A jaki ma program?', reply: 'Woda dla wszystkich. Dużo wody.', money: 7 }] },
      ],
      epilogue: 'Śledź Marek został radnym z wynikiem 61%. Pan Zenek jest jego rzecznikiem. Obaj odmawiają komentarza, Marek skuteczniej.',
    },
    halinka: {
      name: 'Pani Halinka',
      scenes: [
        { line: 'Widział pan tego w mundurze? Jaki on spięty. Lubię mężczyzn, którzy coś w sobie trzymają.', items: ['ciastko'], options: [
          { label: 'Niech pani uważa', reply: 'Ja zawsze uważam. Przez trzy rozwody uważałam.', money: 5 },
          { label: 'On trzyma dwójkę', reply: 'Każdy ma jakiś bagaż, kochany.', money: 5 }] },
        { line: 'Napisałam do niego list. Pachnący. Czy on lubi lawendę?', items: ['odswiezacz'], options: [
          { label: 'Na pewno', reply: 'Tak czułam. A czułam sporo, bo stałam obok.', money: 9 },
          { label: 'Raczej papier', reply: 'Papeteria! Romantyk! Wezmę trzywarstwową.', money: 9 }] },
        { line: 'Byliśmy na randce. Trzy godziny stał, bo mówił, że jak usiądzie, to dopiero USIĄDZIE.', items: ['lizak'], options: [
          { label: 'I jak było?', reply: 'Zatańczył. Przynajmniej tak to wyglądało.', money: 2 },
          { label: 'Proszę uciekać', reply: 'On pierwszy uciekł. W krzaki. Wrócił smutny.', money: 2 }] },
        { line: 'Zerwałam z nim. On kocha inną. Białą, zimną, porcelanową.', items: ['ciastko', 'lizak'], options: [
          { label: 'Donut gratis', reply: 'Pan to by był partia. Ma pan toaletę i serce.', money: 0 },
          { label: 'Lepiej dla pani', reply: 'Wiem. Listonosz ma ładne łydki. Tak tylko mówię.', money: 7 }] },
      ],
      epilogue: 'Wyszła za listonosza Ryśka. Na weselu była polka, śledź na honorowym miejscu i aż cztery toalety. Wszystkie wolne.',
    },
    kinga: {
      name: 'Kinga, doktorantka',
      scenes: [
        { line: 'Piszę doktorat o kolejkach do toalet. Mogę tu postać i popatrzeć?', items: ['jablko'], options: [
          { label: 'Proszę bardzo', reply: 'Super. Proszę zachowywać się naturalnie. Bardziej naturalnie.', money: 2 },
          { label: 'To dziwne', reply: '„Obiekt nieufny”. Zapisałam.', money: 2 }] },
        { line: 'Mam wykres! Ten jeden facet odpowiada za 94% desperacji w powiecie.', items: ['cola', 'marchew'], options: [
          { label: 'A reszta?', reply: 'Reszta to pan Zenek. On stoi z rybą.', money: 7 },
          { label: 'Tylko 94%?', reply: 'Margines błędu. I margines spodni.', money: 7 }] },
        { line: 'Policzyłam. Jeśli on jutro nie pójdzie, zakrzywi czasoprzestrzeń. Albo przyjedzie czymś dużym.', items: ['mleko', 'chleb'], options: [
          { label: 'Jak dużym?', reply: 'Gąsienice. We wzorze wyszły mi gąsienice.', money: 9 },
          { label: 'I tak nie wpuszczę', reply: 'Dedykuję panu rozdział czwarty: „Nie”.', money: 9 }] },
      ],
      epilogue: 'Obroniła doktorat „Nein: studium przypadku”. Komisja płakała. Częściowo ze wzruszenia, bo przerwy na toaletę nie było.',
    },
    rysiek: {
      name: 'Listonosz Rysiek',
      scenes: [
        { line: 'Mam list do „Pana Toalety”. Pachnie bigosem i rozpaczą. Podpisze pan?', options: [
          { label: 'Podpisz', reply: 'W środku tylko: „Myślę o Tobie. O.v.K.” Głębokie.', money: 3 },
          { label: 'Zwrot do nadawcy', reply: 'Nadawca siedzi w krzakach naprzeciwko. Podrzucę.', money: 0 }] },
        { line: 'Ktoś próbował nadać SIEBIE. Znaczek przykleił na czole. Adres: „kibel, pilne”.', items: ['jablko'], options: [
          { label: 'I co pan zrobił?', reply: 'Nadwaga. Dopłata. Zapłakał i poszedł.', money: 2 },
          { label: 'Priorytetem?', reply: 'Mówił, że bardziej priorytetowo się nie da.', money: 2 }] },
        { line: 'Przesyłka za pobraniem: instrukcja obsługi czołgu. Po niemiecku. Brakuje strony „hamowanie”.', options: [
          { label: 'Nie odbieram', reply: 'I słusznie. Bo mam złe przeczucie co do tej ściany.', money: 0 },
          { label: 'Oddać pani Halince', reply: 'Halince? A… mówiła coś o mnie? O łydkach?', money: 3 }] },
      ],
      epilogue: 'Doręczył pani Halince siebie, za potwierdzeniem odbioru. Psy nadal go nie lubią. To już sprawa między nimi.',
    },
  },
  regularIgnored: 'Halo? Zawiesił się pan. To ja przyjdę jutro.',
};
