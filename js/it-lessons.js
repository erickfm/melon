/**
 * Italian mode content: the same everyday moments as es-lessons.js, told the
 * Italian way. Mornings, coffee, meals, cooking, the garden, walks, errands,
 * plans, feelings, family. The learner's lines use feminine forms (stanca,
 * pronta); the glossary gives the masculine.
 *
 * One dialogue per finished run, in order. Every word form needs an entry in
 * GLOSS. Elided words split after the apostrophe: "l’insalata" → l' + insalata.
 */

export const ME = 'Tu';
const HIM = 'Luca';
const ZIA = 'Zia';

// [icon, scene (it), scene (en)], lines: [speaker, it, en], phrase: [it, en]
const d = (icon, it, en, lines, phrase) => ({ icon, scene: [it, en], lines, phrase });

export const DIALOGUES = [
  d('☕', 'la mattina', 'in the morning', [
    [HIM, 'Buongiorno! Hai dormito bene?', 'Good morning! Did you sleep well?'],
    [ME, 'Benissimo, grazie. E tu?', 'Very well, thanks. And you?'],
    [HIM, 'Anch’io, grazie.', 'Me too, thanks.'],
  ], ['Hai dormito bene?', 'Did you sleep well?']),
  d('☕', 'il caffè', 'coffee', [
    [ME, 'Vuoi un caffè?', 'Do you want a coffee?'],
    [HIM, 'Sì, grazie.', 'Yes, please.'],
    [ME, 'Con il latte?', 'With milk?'],
    [HIM, 'Sì, un po’ di latte.', 'Yes, a little milk.'],
  ], ['Vuoi un caffè?', 'Do you want a coffee?']),
  d('🍞', 'la colazione', 'breakfast', [
    [HIM, 'Cosa vuoi per colazione?', 'What do you want for breakfast?'],
    [ME, 'Pane e marmellata, per favore.', 'Bread and jam, please.'],
    [HIM, 'Arrivano subito!', 'Coming right up!'],
  ], ['Cosa vuoi per colazione?', 'What do you want for breakfast?']),
  d('😋', 'a tavola', 'at the table', [
    [HIM, 'Com’è?', 'How is it?'],
    [ME, 'È buonissimo!', "It's delicious!"],
    [HIM, 'Mi fa piacere.', "I'm glad."],
  ], ['È buonissimo!', "It's delicious!"]),
  d('🧂', 'a tavola', 'at the table', [
    [ME, 'Mi passi il sale, per favore?', 'Can you pass me the salt, please?'],
    [HIM, 'Certo, ecco.', 'Sure, here you go.'],
    [ME, 'Grazie.', 'Thanks.'],
  ], ['Mi passi il sale?', 'Can you pass me the salt?']),
  d('🙏', 'dopo pranzo', 'after lunch', [
    [ME, 'Grazie, era tutto buono.', 'Thank you, everything was good.'],
    [HIM, 'Prego, amore.', "You're welcome, my love."],
  ], ['Era tutto buono.', 'Everything was good.']),
  d('🍽️', 'prima di pranzo', 'before lunch', [
    [ME, 'Ho fame.', "I'm hungry."],
    [HIM, 'Anch’io. Facciamo qualcosa da mangiare?', 'Me too. Should we make something to eat?'],
    [ME, 'Sì, buona idea!', 'Yes, good idea!'],
  ], ['Ho fame.', "I'm hungry."]),
  d('❤️', 'in cucina', 'in the kitchen', [
    [ME, 'Ti amo.', 'I love you.'],
    [HIM, 'Ti amo anch’io.', 'I love you too.'],
  ], ['Ti amo.', 'I love you.']),
  d('🚶', 'la passeggiata', 'the walk', [
    [HIM, 'Facciamo una passeggiata?', 'Shall we go for a walk?'],
    [ME, 'Sì, andiamo! Mi metto le scarpe.', "Yes, let's go! I'll put on my shoes."],
  ], ['Facciamo una passeggiata?', 'Shall we go for a walk?']),
  d('☀️', 'il caldo', 'the heat', [
    [ME, 'Oggi fa molto caldo.', "It's really hot today."],
    [HIM, 'Sì. È meglio uscire stasera.', "Yes. It's better to go out this evening."],
    [ME, 'Va bene.', 'Okay.'],
  ], ['Fa molto caldo.', "It's really hot."]),
  d('🧥', 'il freddo', 'the cold', [
    [ME, 'Ho freddo.', "I'm cold."],
    [HIM, 'Vuoi la mia felpa?', 'Do you want my sweatshirt?'],
    [ME, 'Sì, grazie.', 'Yes, please.'],
  ], ['Ho freddo.', "I'm cold."]),
  d('😴', 'sul divano', 'on the couch', [
    [HIM, 'Tutto bene?', 'Everything okay?'],
    [ME, 'Sì, sono solo stanca.', "Yes, I'm just tired."],
    [HIM, 'Riposati un po’.', 'Rest a little.'],
  ], ['Sono stanca.', "I'm tired."]),
  d('🌱', 'in giardino', 'in the garden', [
    [HIM, 'Hai già annaffiato le piante?', 'Did you water the plants yet?'],
    [ME, 'Non ancora. Vado subito.', "Not yet. I'm going right now."],
  ], ['Non ancora.', 'Not yet.']),
  d('🍅', 'in giardino', 'in the garden', [
    [ME, 'Guarda! Sono spuntati i pomodori.', 'Look! The tomatoes came out.'],
    [HIM, 'Che belli! Ne raccogliamo un po’ per l’insalata?', 'So pretty! Should we pick a few for the salad?'],
    [ME, 'Sì, andiamo.', "Yes, let's go."],
  ], ['Guarda!', 'Look!']),
  d('🥄', 'in cucina', 'in the kitchen', [
    [ME, 'Come si dice “spoon” in italiano?', 'How do you say "spoon" in Italian?'],
    [HIM, 'Cucchiaio.', 'Cucchiaio.'],
    [ME, 'Cucchiaio. Grazie!', 'Cucchiaio. Thanks!'],
  ], ['Come si dice…?', 'How do you say…?']),
  d('🐢', 'più piano', 'slower', [
    [HIM, 'Vuoi venire al mercato domenica con i miei genitori?', 'Do you want to come to the market on Sunday with my parents?'],
    [ME, 'Scusa, non ho capito. Più piano, per favore.', "Sorry, I didn't understand. Slower, please."],
    [HIM, 'Vuoi venire… al mercato… domenica… con i miei genitori?', 'Do you want to come… to the market… on Sunday… with my parents?'],
    [ME, 'Ah! Sì, certo.', 'Oh! Yes, of course.'],
  ], ['Più piano, per favore.', 'Slower, please.']),
  d('⏰', 'l’ora', 'the time', [
    [ME, 'Che ore sono?', 'What time is it?'],
    [HIM, 'Sono le sei.', "It's six o'clock."],
    [ME, 'È già tardi!', "It's late already!"],
  ], ['Che ore sono?', 'What time is it?']),
  d('👟', 'prima di uscire', 'before going out', [
    [HIM, 'Sei pronta?', 'Are you ready?'],
    [ME, 'Quasi. Dammi cinque minuti.', 'Almost. Give me five minutes.'],
  ], ['Dammi cinque minuti.', 'Give me five minutes.']),
  d('🚗', 'alla porta', 'at the door', [
    [HIM, 'Andiamo?', 'Shall we go?'],
    [ME, 'Sì. Guidi tu?', 'Yes. Are you driving?'],
    [HIM, 'Sì, guido io.', "Yes, I'll drive."],
  ], ['Guidi tu?', 'Are you driving?']),
  d('🛒', 'la spesa', 'grocery shopping', [
    [HIM, 'Vado a fare la spesa. Ti serve qualcosa?', "I'm going grocery shopping. Do you need anything?"],
    [ME, 'Sì, latte e pane, per favore.', 'Yes, milk and bread, please.'],
  ], ['Ti serve qualcosa?', 'Do you need anything?']),
  d('🔑', 'le chiavi', 'the keys', [
    [ME, 'Dove sono le chiavi?', 'Where are the keys?'],
    [HIM, 'Forse sono sul tavolo.', "Maybe they're on the table."],
    [ME, 'Ah, sì! Eccole.', 'Oh, yes! Here they are.'],
  ], ['Dove sono…?', 'Where are…?']),
  d('👋', 'con la famiglia', 'with the family', [
    [ME, 'Buongiorno! Piacere.', 'Hello! Nice to meet you.'],
    [ZIA, 'Piacere mio, cara! Entra, entra.', 'My pleasure, dear! Come in, come in.'],
    [ME, 'Grazie.', 'Thank you.'],
  ], ['Piacere.', 'Nice to meet you.']),
  d('📞', 'al telefono', 'on the phone', [
    [HIM, 'Mia mamma ti saluta.', 'My mom says hi.'],
    [ME, 'Che carina! Salutala da parte mia.', 'How sweet! Say hi to her for me.'],
  ], ['Salutala da parte mia.', 'Say hi to her for me.']),
  d('🌤️', 'il programma', 'the plan', [
    [HIM, 'Mangiamo in giardino oggi?', 'Should we eat in the garden today?'],
    [ME, 'Per me va bene.', 'Sounds good to me.'],
  ], ['Per me va bene.', 'Sounds good to me.']),
  d('🔪', 'in cucina', 'in the kitchen', [
    [HIM, 'Mi aiuti a tagliare la cipolla?', 'Can you help me chop the onion?'],
    [ME, 'Certo. Dov’è il coltello?', 'Sure. Where is the knife?'],
    [HIM, 'Nel cassetto.', 'In the drawer.'],
  ], ['Mi aiuti?', 'Can you help me?']),
  d('🍝', 'la cena', 'dinner', [
    [ME, 'Cosa facciamo per cena?', 'What should we make for dinner?'],
    [HIM, 'Non lo so. Di cosa hai voglia?', "I don't know. What are you in the mood for?"],
    [ME, 'Ho voglia di pasta al pomodoro.', "I'm in the mood for pasta with tomato sauce."],
  ], ['Ho voglia di…', "I'm in the mood for…"]),
  d('⏳', 'la cena', 'dinner', [
    [ME, 'È pronta la cena?', 'Is dinner ready?'],
    [HIM, 'Quasi. Dieci minuti.', 'Almost. Ten minutes.'],
  ], ['È pronta la cena?', 'Is dinner ready?']),
  d('🧽', 'dopo cena', 'after dinner', [
    [HIM, 'Io lavo i piatti.', "I'll wash the dishes."],
    [ME, 'Grazie. Io li asciugo.', "Thanks. I'll dry them."],
  ], ['Io lavo i piatti.', "I'll wash the dishes."]),
  d('🌅', 'il tramonto', 'the sunset', [
    [ME, 'Guarda il tramonto!', 'Look at the sunset!'],
    [HIM, 'Che bello! Le montagne sono rosa.', 'So beautiful! The mountains are pink.'],
  ], ['Che bello!', 'So beautiful!']),
  d('🌿', 'in giardino', 'in the garden', [
    [HIM, 'Bisogna togliere le erbacce.', 'We have to pull the weeds.'],
    [ME, 'Di nuovo? Va bene, ti aiuto io.', "Again? Okay, I'll help you."],
  ], ['Bisogna…', 'We have to…']),
  d('🍋', 'in giardino', 'in the garden', [
    [ME, 'Raccogliamo due limoni per l’acqua?', 'Should we pick a couple of lemons for the water?'],
    [HIM, 'Sì, quelli in fondo sono maturi.', 'Yes, the ones at the back are ripe.'],
  ], ['Raccogliamo…?', 'Should we pick…?']),
  d('🍓', 'il mercato', 'the market', [
    [HIM, 'Domani c’è il mercato. Ci andiamo?', "Tomorrow there's the market. Shall we go?"],
    [ME, 'Sì! Vorrei comprare fragole e zucchine.', "Yes! I'd like to buy strawberries and zucchini."],
  ], ['Vorrei comprare…', "I'd like to buy…"]),
  d('🎬', 'la sera', 'in the evening', [
    [HIM, 'Guardiamo un film?', 'Should we watch a movie?'],
    [ME, 'Sì, ma scegli tu.', 'Yes, but you choose.'],
  ], ['Scegli tu.', 'You choose.']),
  d('🌙', 'a letto', 'bedtime', [
    [ME, 'Vado a dormire.', "I'm going to bed."],
    [HIM, 'Buonanotte. Dormi bene.', 'Good night. Sleep well.'],
    [ME, 'Anche tu.', 'You too.'],
  ], ['Dormi bene.', 'Sleep well.']),
  d('🤒', 'a casa', 'at home', [
    [ME, 'Non mi sento bene. Ho mal di testa.', "I don't feel well. I have a headache."],
    [HIM, 'Vuoi una tisana?', 'Do you want an herbal tea?'],
    [ME, 'Sì, grazie.', 'Yes, please.'],
  ], ['Ho mal di testa.', 'I have a headache.']),
  d('😅', 'a casa', 'at home', [
    [HIM, 'Hai sentito?', 'Did you hear?'],
    [ME, 'Scusa, non ho sentito. Cosa hai detto?', "Sorry, I didn't hear. What did you say?"],
  ], ['Cosa hai detto?', 'What did you say?']),
  d('📦', 'a casa', 'at home', [
    [ME, 'Dove metto questo?', 'Where do I put this?'],
    [HIM, 'Lì, sul tavolo.', 'There, on the table.'],
  ], ['Dove metto questo?', 'Where do I put this?']),
  d('📝', 'la lista', 'the list', [
    [HIM, 'Cosa ci manca?', 'What are we missing?'],
    [ME, 'Ci mancano le uova e il caffè.', "We're out of eggs and coffee."],
  ], ['Ci manca…', "We're out of…"]),
  d('🌸', 'in giardino', 'in the garden', [
    [HIM, 'Guarda, ho piantato dei fiori. Ti piacciono?', 'Look, I planted some flowers. Do you like them?'],
    [ME, 'Li adoro!', 'I love them!'],
  ], ['Li adoro!', 'I love them!']),
  d('😂', 'in macchina', 'in the car', [
    [HIM, 'Ho dimenticato il caffè a casa.', 'I forgot the coffee at home.'],
    [ME, 'Ma dai! Di nuovo?', 'No way! Again?'],
  ], ['Ma dai!', 'No way! (casual)']),
];

// Word form → meaning as used in these dialogues (lowercase, accents kept).
export const GLOSS = {
  // people
  io: 'I', tu: 'you', mi: 'me, to me, myself', ti: 'you, to you', me: 'me (per me: for me)',
  ci: 'us, to us; there (ci andiamo?: shall we go there?)', "c'": 'there (c’è: there is)', ne: 'of them',
  li: 'them', lo: 'it (non lo so: I don’t know)', si: 'one, people (come si dice?: how do you say?)',
  mia: 'my; mine (da parte mia: from me)', mio: 'my; mine (piacere mio: my pleasure)', miei: 'my (plural)',
  mamma: 'mom', genitori: 'parents', amore: 'love', cara: 'dear (to a woman)',
  // little words
  e: 'and', ma: 'but; ma dai!: no way!', con: 'with', di: 'of; some', da: 'from; to (da mangiare: to eat)',
  dei: 'some', a: 'to, at', al: 'to the, at the; with (al pomodoro: with tomato sauce)', in: 'in', nel: 'in the', sul: 'on the', per: 'for',
  il: 'the', i: 'the (plural)', la: 'the', le: 'the (plural); le sei: six o’clock', "l'": 'the (before a vowel)', un: 'a, an', una: 'a, an',
  che: 'what; how (che bello!: how beautiful!)', cosa: 'what', come: 'how', "com'": 'how (com’è?: how is it?)',
  dove: 'where', "dov'": 'where (dov’è?: where is?)', questo: 'this', quelli: 'the ones, those', qualcosa: 'something, anything', tutto: 'everything, all',
  sì: 'yes', non: 'not', anche: 'also, too', "anch'": 'also, too (anch’io: me too)', molto: 'very, a lot', più: 'more',
  piano: 'slowly, softly (più piano: slower)', "po'": 'a bit (un po’: a little)', solo: 'only, just', quasi: 'almost', già: 'already',
  ancora: 'still, yet (non ancora: not yet)', nuovo: 'new (di nuovo: again)', subito: 'right away', forse: 'maybe', meglio: 'better',
  bene: 'well, fine (va bene: okay)', benissimo: 'very well', oggi: 'today', domani: 'tomorrow', stasera: 'this evening', tardi: 'late',
  lì: 'there', fondo: 'bottom, end (in fondo: at the back)', ecco: 'here you go, here it is', eccole: 'here they are',
  certo: 'of course, sure', grazie: 'thank you', prego: 'you’re welcome', favore: 'favor (per favore: please)', scusa: 'sorry, excuse me',
  piacere: 'pleasure; nice to meet you (mi fa piacere: I’m glad)', parte: 'part (da parte mia: from me)', ah: 'oh',
  buongiorno: 'good morning, hello', buonanotte: 'good night', dai: 'come on (ma dai!: no way!)', mal: 'ache (mal di testa: headache)',
  voglia: 'desire (ho voglia di: I’m in the mood for)',
  // verbs
  è: 'is, it is', sono: 'I am; they are', sei: 'you are; six (le sei: six o’clock)', era: 'was', ho: 'I have (ho fame: I’m hungry)', hai: 'you have',
  dormito: 'slept', dormire: 'to sleep', dormi: 'sleep', vuoi: 'you want', vorrei: 'I would like', arrivano: 'they arrive (arrivano subito!: coming right up!)',
  fa: 'makes, does (fa caldo: it’s hot)', fare: 'to do, to make (fare la spesa: to go grocery shopping)', facciamo: 'we make, let’s make (facciamo una passeggiata?: shall we go for a walk?)',
  passi: 'you pass (mi passi…?: can you pass me…?)', mangiare: 'to eat', mangiamo: 'we eat', amo: 'I love', andiamo: 'let’s go; we go',
  metto: 'I put (mi metto: I put on)', uscire: 'to go out', va: 'goes (va bene: okay)', vado: 'I go, I’m going', riposati: 'rest (to one person)',
  annaffiato: 'watered', guarda: 'look', guardiamo: 'we watch, we look', spuntati: 'come out, sprouted', raccogliamo: 'we pick (raccogliamo…?: should we pick…?)',
  dice: 'says (come si dice?: how do you say?)', venire: 'to come', capito: 'understood (non ho capito: I didn’t understand)', dammi: 'give me',
  guidi: 'you drive', guido: 'I drive', serve: 'is needed (ti serve…?: do you need…?)', entra: 'come in', saluta: 'greets (ti saluta: says hi to you)',
  salutala: 'say hi to her', aiuti: 'you help (mi aiuti?: can you help me?)', aiuto: 'I help', tagliare: 'to cut, to chop', so: 'I know (non lo so: I don’t know)',
  lavo: 'I wash', asciugo: 'I dry', bisogna: 'it’s necessary, we have to', togliere: 'to remove, to pull', comprare: 'to buy', scegli: 'you choose',
  sento: 'I feel (non mi sento bene: I don’t feel well)', sentito: 'heard', detto: 'said', manca: 'is missing (ci manca: we’re out of)',
  mancano: 'are missing (ci mancano: we’re out of)', piantato: 'planted', piacciono: 'please (ti piacciono?: do you like them?)', adoro: 'I love, I adore', dimenticato: 'forgotten',
  // food and home
  caffè: 'coffee', latte: 'milk', colazione: 'breakfast', cena: 'dinner', pane: 'bread', marmellata: 'jam', sale: 'salt', fame: 'hunger (ho fame: I’m hungry)',
  insalata: 'salad', pasta: 'pasta', pomodoro: 'tomato', pomodori: 'tomatoes', cipolla: 'onion', limoni: 'lemons', acqua: 'water', fragole: 'strawberries',
  zucchine: 'zucchini', uova: 'eggs', tisana: 'herbal tea', cucchiaio: 'spoon', coltello: 'knife', cassetto: 'drawer', piatti: 'dishes, plates', tavolo: 'table',
  spesa: 'grocery shopping', mercato: 'market', chiavi: 'keys', scarpe: 'shoes', felpa: 'sweatshirt, hoodie', film: 'movie', casa: 'house, home (a casa: at home)',
  idea: 'idea', testa: 'head',
  // garden and outside
  giardino: 'garden', piante: 'plants', fiori: 'flowers', erbacce: 'weeds', montagne: 'mountains', tramonto: 'sunset', passeggiata: 'walk, stroll', caldo: 'heat, hot (fa caldo: it’s hot)',
  freddo: 'cold (ho freddo: I’m cold)', maturi: 'ripe', rosa: 'pink; rose',
  // describing and time
  buono: 'good (food)', buona: 'good', buonissimo: 'delicious', bello: 'beautiful', belli: 'beautiful (plural)', carina: 'sweet, cute (about a woman)',
  stanca: 'tired (a man says stanco)', pronta: 'ready (a man says pronto)', ore: 'hours (che ore sono?: what time is it?)', due: 'two, a couple of', cinque: 'five', dieci: 'ten',
  minuti: 'minutes', domenica: 'Sunday', italiano: 'Italian', spoon: '(English: spoon)',
};
