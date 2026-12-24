import type { Story } from './story';

export const enStory: Story = {
  DAYS: [
    { title: 'Day 1: First Shift', memo: 'Welcome aboard! Sell groceries, and let customers use the loo for a WEE ONLY. One scoundrel lurks about, and he always lies. Watch the clothes and the behaviour. No Nazi can poo!' },
    { title: 'Day 2: Sticky Fingers', memo: 'Our toilet paper keeps vanishing. Wholesale. Keep an eye on anyone whose belly suddenly grows. And do not trust silence: some people are merely holding it.' },
    { title: 'Day 3: Temper, Temper', memo: 'Somebody here handles rejection poorly. Stay close to the jars. And glance towards the back, I hear someone is walking sideways.' },
    { title: 'Day 4: Special Delivery', memo: 'We have not ordered a parcel. I repeat: NO PARCEL. If something is ticking, it is not a chicken.' },
    { title: 'Day 5: Catch of the Day', memo: 'Cod is on offer. Kindly ensure that customers use it as intended.' },
    { title: 'Day 6: The Electricity Bill', memo: 'I paid it. I am almost certain I paid it. There is a torch under the counter, just in case.' },
    { title: 'Day 7: A Weighty Matter', memo: 'The windows have been rattling since dawn. Probably the tram. We have no trams. Good luck, I am working from home today.' },
  ],
  MORE: {
    uniform: {
      ask: ['I submit a formal request for vee! In three copies! Quickly, ze third is leaking!', 'Bitte, only one second. I brought my own paper. I mean… a hankie!'],
      sure: ['A vee! Ein, zwei… NEIN, only ein! Only EIN!', 'My bowels are silent! I mean… zey are not ze subject of zis conversation!'],
      haggle: ['I have a medal for veeing! Vere? In ze laundry!', 'You do not know who I am! I barely know myself! Ze pressure is in my brain!'],
    },
    babcia: {
      ask: ['Poppet, Granny needs to go. It was the pea soup… the TEA! It was the tea!', 'Let me in, dearie, mein dentures are rattling. And zat is not all zat is rattling.'],
      sure: ['A wee, sunshine! Vould Granny lie? Granny knits! Mostly camouflage!', 'Number one, I swear on my late moustache!'],
      haggle: ['I vill knit you a jumper! Field grey! Very slimming!', 'Granny is about to faint! Straight onto ze seat, God villing!'],
    },
    hydraulik: {
      ask: ['I am from ze council. Ve had reports zis toilet is underused.', 'Boss, something needs venting. Ze pipe, or me. One of ze two.'],
      sure: ['A wee, but a professional one! Viz an elbow joint and a washer!', 'Mate, I have not seen a number two since… since breakfast.'],
      haggle: ['I vill give you an invoice! I vill give you TWO! Do you hear how I keep saying two?!', 'Vizout ze loo I cannot guarantee ze pressure in ze system! MY system!'],
    },
    sanepid: {
      ask: ['I am swabbing ze seat. Viz my own… equipment. Stand back.', 'Routine test of ze bowl acoustics. It takes about three newspapers.'],
      sure: ['Liquid sample, item one! Item two is classified!', 'An official wee! Stamped! Do not ask vere ze stamp is!'],
      haggle: ['I have a warrant! On paper! Toilet paper, but signed!', 'Zis is obstruction! Of an inspector! Mostly of his exit!'],
    },
    dama: {
      ask: ['Mon chéri, my nose begs for powder. It is moaning. Hear zat? Zat is ze nose.', 'A lady has needs. One need. An enormous one. Powder-related.'],
      sure: ['Only powder! Two coats! ONE coat!', 'Zat scent is “Eau de Cabbage”, Paris, limited edition!'],
      haggle: ['I vill drop you my hankie! I vill drop a stocking! I vill drop… no, not zat!', 'My hat is trembling viz despair! And not only my hat!'],
    },
    dziecko: {
      ask: ['Pwease mister, my teddy needs a wee-wee. Teddy veighs a hundred kilos and has a moustache.', 'I got lost on ze way to ze potty. Somevere between ze mustard and ze… muster! MUSTARD!'],
      sure: ['Wee-wee! My teacher says I have ze bladder of a general!', 'Just a tinkle! Ze only number two I know is my best mark in maths!'],
      haggle: ['I am telling Mummy! Mummy has a division… a TELEVISION!', 'Vant to see a trick? I disappear! Door, lid, and I am gone!'],
    },
    kierownik: {
      ask: ['Stocktaking ze toilet. I count one. I must count it from ze inside.', 'Employee of ze month! Your prize is in ze loo. I go first, to check.'],
      sure: ['A business wee! On ze clock! I vill deduct it from myself!', 'A manager does not lie, a manager MANAGES ze truth!'],
      haggle: ['I give you a holiday! I give you TWO! Again viz ze two, vat is wrong viz me!', 'You can have my desk! I already tried under ze desk!'],
    },
  },
  MORE_SHOP: [
    'Are these eggs from happy hens? Reasonably content ones?', 'I only came for bread. I forgot the bread. I got everything else.',
    'It is for my diet. Which starts tomorrow. This is the farewell.', 'The lollipop stays between us.', 'Quick, please? I parked on a hedgehog. An inflatable one.',
    'The pickles are for my cat. He is an odd cat.', 'My horoscope told me to buy dairy.', 'Cheaper than the discount store, and far less crying at the till.',
  ],
  MORE_PEE: [
    'I had tea, coffee and juice. In that order. May I wee?', 'I beg you, the loo. The coach left, my bladder did not.',
    'Just a wee, and I will pay you a compliment for it.', 'Is it free, or must I buy something? I will buy gum!',
    'I laughed at a cat video and now it is urgent.', 'Quick wee and I am gone, you will hardly notice!',
  ],
  MORE_REFUSALS: [
    'The toilet is meditating. Please do not disturb it.', 'I refuse with joy. I mean: with sorrow. Sorrow!',
    'Gladly, but no. And I mean that no from the heart.', 'We are hosting a mineral exhibition in there.',
    'The seat is away on business.', 'House rules, section two: no number twos.',
    'I appreciate the honesty you did not show.', 'No, but please accept this smile.',
  ],
  MORE_LEAVE: [
    'I vill remember zis! I vill write it down! Do you have paper?!', 'I go! But my number two stays here in spirit!',
    'Zis is not a retreat! It is a tactical clench!', 'History vill absolve me! Maybe not. Probably not.',
  ],
  pressure: 'Pressure',
  speaker: 'Manager on the tannoy',
  next: 'Next',
  whatNext: 'And the others?',
  eraseAsk: 'You have a saved game. Start over? Your gadgets and takings will be flushed.',
  eraseYes: 'Yes, start over',
  eraseNo: 'Go back',
  resume: (d) => `Continue: day ${d}`,
  newGame: 'New game',
  endless: (b) => (b ? `Endless (best: ${b})` : 'Endless mode'),
  toMenu: 'Back to menu',
  endlessOver: 'THE END OF ENDLESS',
  endlessText: (n, b, m) => `Poos prevented: ${n}\nBest: ${b}\nTill: ${m}\nNothing lasts forever. Except his urge.`,
  stoppedCount: (n) => `Stopped: ${n}`,
  toShop: 'Go shopping',
  shopTitle: 'The Shop Shop',
  shopText: (m) => `You have ${m}. Pick one thing. No complaints, we work here ourselves.`,
  skipShop: 'Nothing, thanks',
  GADGETS: {
    gasmeter: ['Fartometer', 'Blinks when someone is gassy. About as reliable as an uncle.'],
    mirror: ['Mirror', 'Thieves and sneaks slow down. They stop to fix their fringe.'],
    lock: ['Loo lock', 'Saves you from your own mistake once a day.'],
    dog: ['Helmut the dachshund', 'Growls at the scoundrel. Also at the postman, on principle.'],
    tea: ['Calming tea', 'Customers wait longer. Some nod off.'],
    cactus: ['Steve the cactus', 'Saves one star a day. Nobody knows how.'],
  },
  barks: ['WOOF!', 'GRRR!', 'WOOF WOOF!'],
  lockClick: 'CLICK! LOCKED',
  LOCKED: ['LOCKED?! How vile! Vat a sturdy lock!', 'Ze handle von’t go! But I vill! IN MY TROUSERS!', 'Trickery! I am ze one who does trickery here!'],
  cactusSaves: 'CACTUS SAVES THE STAR',
  STOPPED: ['POO PREVENTED!', 'NEIN TO NUMBER TWO!', 'THE LOO IS SAFE!', 'PLOPP IN RETREAT!', 'SEAT SECURED!'],
  DESPERATE: [
    [
      'Yesterday I tried ze forest! A boar said it was occupied!', 'Three days I sleep standing up! Viz crossed legs!',
      'Please! My belly has started speaking Czech!', 'Take my watch! It stopped! Like me! It also cannot go!',
      'Ze library refused me! Ze zoo refused me! A PENGUIN refused me!',
    ],
    [
      'Ze doctor says I am medically a sack of potatoes!', 'If I sneeze, ve both lose! You ze shop, me ze dignity!',
      'I see a tunnel! Zere is a light! And PAPER!', 'I wrote her a poem! Ze toilet! “O white, o cold, o thou…”',
      'Take ze moustache! Ze real one! I have grown it since Vednesday!',
    ],
    [
      'I no longer valk, I am PROPELLED by ze pressure!', 'Seismologists called! Zey asked if it vas me!',
      'I vill sign ze surrender! Unconditional! Again!', 'She has a name! My number two! GERTRUDE! You are splitting up a FAMILY!',
      'My trouser button surrendered first! Brave little fellow!',
    ],
  ],
  HOLD_FAIL: [
    'Zat vas… a chair. Zere is no chair? Ze ghost of a chair.', 'YOU SHOULD NOT HAVE ASKED! I held zat since Düsseldorf!',
    'Applause! My trousers applaud your vigilance!', 'A trumpet! I play ze trumpet! Vizout a trumpet!', 'You heard? A duck. A big duck. A very unvell duck.',
  ],
  PAINT: {
    alien: ['Yes, I am an alien. Ve all have green faces and pink hands. It is a glove-based species.', 'Beep blop! I come in peace! I vould like to leave in pieces!'],
    robot: ['I. AM. ROBOT. I. MUST. DRAIN. OIL. Only oil, ja?', 'System error. Silver face, budget ears. Please do not scratch, it comes off.'],
    carrot: ['I am a carrot. Organic. Carrots only do vees, it is called juice.', 'It is carotene! Too much carotene! Not enough left for ze ears!'],
  },
  actStop: 'STOP!', actPush: 'PUSH!', actSplit: 'BREAK IT UP!', actPlug: 'PLUG IT!', missed: 'MISSED!',
  THEFT_START: ['I am only looking. Viz my hands. Into my pockets.', 'You cannot see me. I am a shelf.', 'Zis paper jumped in by itself! Oh… here jumps another!'],
  theftAlarm: 'THIEF!',
  theftHint: 'Hit the thief before he gets away!',
  THEFT_CAUGHT: ['Not stealing! Borrowing! I vill return it USED!', 'I am pregnant! Viz paper! Three-ply triplets!', 'I requisition zis in ze name of my bottom! …Fine, take it.'],
  THEFT_LOST: ['He got away with the paper. The police want a description. I said: desperate.', 'And off he went. He left a trail of loo roll to the town square.'],
  RAGE_START: ['NEIN?! I show you a sale! EVERYSING MUST GO… DOWN!', 'If I cannot make a mess IN ZERE, I make it OUT HERE!', 'My patience has burst! It vas zat or somesing vorse!'],
  rageHint: 'Catch the goods before they smash!',
  smash: 'CRASH!',
  rageGood: (n, all) => `Saved ${n} of ${all}! I shall hire you as a net.`,
  rageBad: (n, all) => `Saved ${n} of ${all}. The rest is now a salad. With a hint of glass.`,
  PARCEL_START: ['A gift. From… an admirer. It does not tick! I mean: do not touch!', 'Delivery for ze toilet. Personal. I must dash, bitte keep avay from fire!'],
  PARCEL_NOBODY: ['Someone left a parcel. The parcel is panting. Please deal with it.', 'Did that parcel just rumble? Kindly push it off the counter.'],
  parcelHint: 'Shove the parcel off the counter!',
  parcelClock: 'It was an alarm clock. Set to “number two”. He is not a subtle man.',
  parcelStew: 'Cabbage stew. Maturing since the war. I shan’t say which. Do not sniff the wall.',
  PARCEL_SELF: ['Surprise! It is me! I am URGENT mail! Vee?', 'I breathed through a little hole! I travelled first class! Toilet, NOW?!'],
  FIGHT_VICTIM: ['Hello, just here for the cod. Quiet day, isn’t it?', 'I hear you have fresh fish. I love fish. Fish never hurt me.'],
  FIGHT_START: ['YOU! You used ze toilet! I SAW how HAPPY you came out!', 'You jumped ze queue for ze queue! Meet my COD!', 'You smile like a man who has BEEN! Defend yourself, you flounder!'],
  fightHint: 'Break them up, quick!',
  slaps: ['SLAP!', 'THWACK!', 'FLOUNDER!', 'COD!'],
  FIGHT_CAUGHT: ['He started it! He is REGULAR! Every MORNING!', 'Fine, I let go of ze fish! It is ze only sing I am allowed to let go!'],
  FIGHT_THANKS: ['Thank you! The fish was frozen, but my honour is fresh.', 'I am fine. Everything just tastes of the North Sea.'],
  FIGHT_LOST: ['There is a cod on my head. I shall keep it, I think it suits me.', 'I will leave a review. One star. For the freshness of the fish.'],
  tiptoe: ['tip…', 'ever so quiet…', 'tip… toe…', 'I am a shadow…', 'shuffle…'],
  sneakLabel: 'Suspicious movement at the back of the shop',
  SNEAK_CAUGHT: ['I am only… dancing!', 'It is an escalator!', 'I sleepvalk! Zzz!', 'I thought zis vas home!', 'I am a draught!'],
  BLACKOUT_START: ['Oh dear, the power is out. Someone cut the cable. With his teeth. The torch is under the counter!', 'Darkness! And someone is giggling in German. Light him up!'],
  blackoutHint: 'Light him up and hit him before he reaches the loo!',
  BLACKOUT_CAUGHT: ['Turn zat off! I am a creature of ze night… stool!', 'You blind my plans! I could almost feel ze seat!', 'It is not me! It is my shadow! He cannot hold it either!'],
  tankRumble: 'Something is shaking. If it is him, it is either a tank, or he could not hold it.',
  tankIntro: 'SEVEN DAYS! SEVEN! If I cannot go to ze toilet, ze toilet vill be MINE! PANZER, VOR! …Who parked a shelf here?!',
  tankPhase1: 'Bat away the loo rolls!',
  tankMid: 'Enough paper! I have three rolls left, and zose are PERSONAL! Load somesing chunkier!',
  tankPlugged: 'Hello? Vy does ze barrel go “glup”? VY DOES IT GO “GLUP”?!',
  TANK_PLEAS: [
    'Fine. No disguise. No moustache. Fine, viz moustache. Bitte. One number two. A small one. Her name is Gertrude.',
    'Take ze tank! Take ze uniform! I vill put Gertrude in day care! Just LET ME IN!',
    'No more lies! YES! IT IS A NUMBER TWO! IT VAS ALVAYS A NUMBER TWO! I am free! So… may I?',
  ],
  tankLost: 'THE TANK WINS',
  tankLostText: 'Paper everywhere, shelves in ruins, and he is looking for the lid. Luckily the manager has tank insurance.',
  tankRetry: 'Have another go',
  endAsk: 'So zis is ze end. I leave. I vill tow ze tank… Vy do you look at my tank like zat?',
  endReveal: 'Sir. There is a toilet in that tank. The “Comfort” model. With a heated seat.',
  endPickles: '…I kept pickles in zere. SEVEN DAYS. I KEPT. PICKLES. IN ZERE.',
  naziEpilogue: 'Still searching. He has been seen in the woods, at the station and queueing for a lighthouse. Everyone politely refused. Gertrude is doing well.',
  REGULARS: {
    zenek: {
      name: 'Old Stanley',
      scenes: [
        { line: 'I want to return this herring. He looked at me funny.', items: ['ryba'], options: [
          { label: 'Accept the return', reply: 'Thank you. Tell him it is not his fault.', money: -5 },
          { label: 'No returns', reply: 'Pity. Come along, Kevin.', money: 0 }] },
        { line: 'It is the herring again. Same one. He came back to me at night.', items: ['ryba'], options: [
          { label: 'Give him a hat', reply: 'See, Kevin? This one respects you. Keep the change.', money: 8 },
          { label: 'Just eat him', reply: 'EAT him?! After what he confided in me?!', money: 0 }] },
        { line: 'Kevin has learned to fetch. I need a ball. Or an egg.', items: ['jajka'], options: [
          { label: 'Sell the eggs', reply: 'Kevin! Look! Ten balls!', money: 11 },
          { label: 'Herrings can’t fetch', reply: 'That is what they said about the bicycle.', money: 0 }] },
        { line: 'Kevin is running for council. I am collecting signatures and pickles.', items: ['ogorki'], options: [
          { label: 'Sign', reply: 'Kevin will not forget. He has the memory of a goldfish, but he will not.', money: 7 },
          { label: 'What’s his policy?', reply: 'Water for all. A great deal of water.', money: 7 }] },
      ],
      epilogue: 'Kevin the herring was elected to the council with 61%. Stanley is his spokesman. Both decline to comment, Kevin more effectively.',
    },
    halinka: {
      name: 'Mrs Primrose',
      scenes: [
        { line: 'Did you see the one in uniform? So tense. I like a man who holds something back.', items: ['ciastko'], options: [
          { label: 'Do be careful', reply: 'I am always careful. I was careful through three divorces.', money: 5 },
          { label: 'He’s holding a poo', reply: 'We all carry baggage, darling.', money: 5 }] },
        { line: 'I wrote him a letter. A scented one. Does he like lavender?', items: ['odswiezacz'], options: [
          { label: 'Surely', reply: 'I could sense it. I could sense a lot, standing next to him.', money: 9 },
          { label: 'He prefers paper', reply: 'Stationery! A romantic! I will take the three-ply.', money: 9 }] },
        { line: 'We had a date. He stood for three hours. Said that if he sat down, he would really SIT DOWN.', items: ['lizak'], options: [
          { label: 'How was it?', reply: 'He danced. At least, it looked like dancing.', money: 2 },
          { label: 'Run away', reply: 'He ran first. Into the bushes. He came back sad.', money: 2 }] },
        { line: 'I left him. He loves another. White, cold, porcelain.', items: ['ciastko', 'lizak'], options: [
          { label: 'Free donut', reply: 'You would be quite a catch. A loo AND a heart.', money: 0 },
          { label: 'You’re better off', reply: 'I know. The postman has nice calves. Just saying.', money: 7 }] },
      ],
      epilogue: 'She married Rick the postman. There was a polka, a herring at the top table and four toilets. All of them vacant.',
    },
    kinga: {
      name: 'Kim, PhD student',
      scenes: [
        { line: 'My thesis is about toilet queues. May I stand here and watch?', items: ['jablko'], options: [
          { label: 'Be my guest', reply: 'Great. Act natural. More natural than that.', money: 2 },
          { label: 'That’s odd', reply: '“Subject is suspicious.” Noted.', money: 2 }] },
        { line: 'I made a chart! One man causes 94% of all desperation in the county.', items: ['cola', 'marchew'], options: [
          { label: 'And the rest?', reply: 'The rest is Stanley. He just stands there with a fish.', money: 7 },
          { label: 'Only 94%?', reply: 'There is a margin of error. And a margin of trouser.', money: 7 }] },
        { line: 'I did the maths. If he does not go tomorrow, he will bend space-time. Or arrive in something large.', items: ['mleko', 'chleb'], options: [
          { label: 'How large?', reply: 'Caterpillar tracks. The equation has caterpillar tracks.', money: 9 },
          { label: 'Still not letting him', reply: 'I dedicate chapter four to you. It is called “No”.', money: 9 }] },
      ],
      epilogue: 'She defended her thesis, “Nein: A Case Study”. The panel wept. Partly with emotion, partly because there was no toilet break.',
    },
    rysiek: {
      name: 'Rick the postman',
      scenes: [
        { line: 'A letter for “Mr Toilet”. Smells of cabbage and despair. Sign here?', options: [
          { label: 'Sign', reply: 'It just says: “Thinking of you. O.v.P.” Deep.', money: 3 },
          { label: 'Return to sender', reply: 'The sender is in the bush across the road. I’ll drop it off.', money: 0 }] },
        { line: 'Someone tried to post HIMSELF. Stamp on his forehead. Address: “loo, urgent”.', items: ['jablko'], options: [
          { label: 'What did you do?', reply: 'Overweight. Surcharge. He cried and left.', money: 2 },
          { label: 'Express delivery?', reply: 'He said it does not get any more express than that.', money: 2 }] },
        { line: 'Cash on delivery: a tank manual. In German. The page on “braking” is missing.', options: [
          { label: 'Refuse it', reply: 'Wise. I have a bad feeling about that wall.', money: 0 },
          { label: 'Give it to Primrose', reply: 'Primrose? Oh… did she mention me? My calves?', money: 3 }] },
      ],
      epilogue: 'He delivered himself to Mrs Primrose, signature required. Dogs still dislike him. That is between him and the dogs.',
    },
  },
  regularIgnored: 'Hello? You froze. I shall come back tomorrow.',
};
