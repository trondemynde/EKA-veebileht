import { useLanguageStore } from '../lib/languageStore';

export type Locale = 'et' | 'en';

type Dictionary = Record<string, string>;

const et: Dictionary = {
  'app.name': 'Kuhu kadusid mummud?',
  'app.tagline': 'Eesti haruldaste putukate kleepsukogu',
  'app.short': 'MUMMUD',

  'nav.home': 'Avaleht',
  'nav.collection': 'Kogu',
  'nav.scan': 'Skaneeri',
  'nav.map': 'Kaart',
  'nav.profile': 'Profiil',

  'common.back': 'Tagasi',
  'common.close': 'Sulge',
  'common.continue': 'Jätka',
  'common.cancel': 'Tühista',
  'common.save': 'Salvesta',
  'common.loading': 'Laen…',
  'common.retry': 'Proovi uuesti',
  'common.all': 'Kõik',
  'common.seeAll': 'Vaata kõiki',
  'common.learnMore': 'Loe lähemalt',
  'common.species': 'liiki',
  'common.of': '/',
  'common.unknown': 'Teadmata',
  'common.settings': 'Seaded',
  'common.error': 'Midagi läks valesti.',

  'auth.kicker': 'Tere tulemast metsa',
  'auth.title': 'Kuhu kadusid mummud?',
  'auth.subtitle':
    'Skaneeri kleepse, avasta Eesti haruldasi putukaid ja pane kokku oma väike looduskogu.',
  'auth.login': 'Logi sisse',
  'auth.signup': 'Loo konto',
  'auth.email': 'E-post',
  'auth.password': 'Parool',
  'auth.name': 'Nimi',
  'auth.emailPlaceholder': 'sina@näide.ee',
  'auth.passwordPlaceholder': 'Vähemalt 6 tähemärki',
  'auth.namePlaceholder': 'Kuidas sind kutsuda?',
  'auth.loginAction': 'Sisene kogusse',
  'auth.signupAction': 'Alusta kogumist',
  'auth.demo': 'Proovi demokontoga',
  'auth.demoHint': 'Demokonto: demo@mummud.ee · mummud123',
  'auth.or': 'või',
  'auth.localNotice':
    'Demo salvestab konto ja kogu sellesse seadmesse. Päris tootes asendub see turvalise serveriga.',
  'auth.switchSignup': 'Pole kontot? Loo konto',
  'auth.switchLogin': 'On juba konto? Logi sisse',
  'auth.errorEmail': 'Sisesta korrektne e-posti aadress.',
  'auth.errorPassword': 'Parool peab olema vähemalt 6 tähemärki.',
  'auth.errorName': 'Sisesta oma nimi.',
  'auth.welcomeBack': 'Tere tulemast tagasi!',

  'home.greetingMorning': 'Tere hommikust',
  'home.greetingDay': 'Tere päevast',
  'home.greetingEvening': 'Tere õhtust',
  'home.progress': 'Sinu kogu',
  'home.collected': 'kogutud',
  'home.scanCta': 'Skaneeri kleeps',
  'home.scanHint': 'Leia järgmine mumm',
  'home.nextTarget': 'Järgmine siht',
  'home.latestFind': 'Viimane leid',
  'home.noFind': 'Sinu esimene leid ootab',
  'home.noFindBody': 'Skaneeri kleepsul olev QR-kood ja ava oma esimene liik.',
  'home.fact': 'Päeva fakt',
  'home.mapTeaser': 'Leiualad kaardil',
  'home.mapTeaserBody': 'Vaata, kus Eestis neid haruldasi putukaid veel kohtab.',
  'home.openMap': 'Ava kaart',
  'home.streak': 'avastust',
  'home.thisWeek': 'sel nädalal',

  'collection.title': 'Sinu kogu',
  'collection.subtitle': 'Iga kleeps avab ühe loo.',
  'collection.progress': 'Kogumise edenemine',
  'collection.filterAll': 'Kõik',
  'collection.filterCollected': 'Kogutud',
  'collection.filterMissing': 'Kogumata',
  'collection.habitat': 'Elupaik',
  'collection.sort': 'Järjesta',
  'collection.sortNumber': 'Numbri järgi',
  'collection.sortStatus': 'Staatuse järgi',
  'collection.sortName': 'Nime järgi',
  'collection.emptyTitle': 'Siin on veel tühi',
  'collection.emptyBody': 'Muuda filtrit või skaneeri uus kleeps, et kogu täita.',
  'collection.locked': 'Veel leidmata',
  'collection.caught': 'Kogus',
  'collection.searchPlaceholder': 'Otsi liiki…',

  'scanner.title': 'Skaneeri kleeps',
  'scanner.subtitle': 'Suuna kaamera kleepsul olevale QR-koodile.',
  'scanner.permissionTitle': 'Kaamera vajab luba',
  'scanner.permissionBody':
    'Luba kaamera kasutamine, et skaneerida kleepsul olevat QR-koodi. Koodi saad alati ka käsitsi sisestada.',
  'scanner.allow': 'Luba kaamera',
  'scanner.deniedTitle': 'Kaamera on välja lülitatud',
  'scanner.deniedBody':
    'Saad kaamera seadetes uuesti lubada või kasutada allpool käsitsi sisestamist.',
  'scanner.openSettings': 'Ava seaded',
  'scanner.manualTitle': 'Sisesta kood käsitsi',
  'scanner.manualBody': 'Kleepsu allservas on kood, näiteks MUMM-01.',
  'scanner.manualPlaceholder': 'MUMM-01',
  'scanner.manualAction': 'Kontrolli koodi',
  'scanner.demoTitle': 'Testkoodid',
  'scanner.demoBody': 'Proovi demokoodi ka siis, kui kaamerat käepärast pole.',
  'scanner.invalidTitle': 'Tundmatu kood',
  'scanner.invalidBody': 'See kood ei kuulu ühegi liigi juurde. Kontrolli tähti ja numbreid.',
  'scanner.duplicateTitle': 'See kleeps on juba kogus',
  'scanner.duplicateBody': 'Liik on sinu kogus olemas. Võid lugeda selle lugu uuesti.',
  'scanner.newTitle': 'Uus leid!',
  'scanner.newBody': 'Liik on lisatud sinu kogusse.',
  'scanner.viewSpecies': 'Vaata liiki',
  'scanner.scanAgain': 'Skaneeri veel',
  'scanner.processing': 'Kontrollin koodi…',
  'scanner.torch': 'Taskulamp',
  'scanner.upload': 'Laadi pilt',
  'scanner.cameraHint': 'Hoia kood raami sees',
  'scanner.sessionError': 'Skaneerimine ebaõnnestus. Proovi uuesti.',

  'species.about': 'Lugu',
  'species.why': 'Miks teda vähe on?',
  'species.help': 'Kuidas aidata',
  'species.fact': 'Kas teadsid?',
  'species.facts': 'Liigi faktid',
  'species.size': 'Suurus',
  'species.wingspan': 'Tiibade siruulatus',
  'species.active': 'Aktiivne',
  'species.food': 'Toit',
  'species.habitat': 'Elupaik',
  'species.location': 'Leiuala',
  'species.locationNote': 'Asukoht on üldistatud, et kaitsta liigi elupaika.',
  'species.onMap': 'Vaata kaardil',
  'species.listen': 'Loe ette',
  'species.stop': 'Peata lugemine',
  'species.lockedTitle': 'See liik on veel leidmata',
  'species.lockedBody':
    'Lugu ja abistamisjuhised avanevad pärast kleepsu skaneerimist. Seni võid uurida liigi põhiandmeid.',
  'species.caughtOn': 'Leitud',
  'species.status': 'Staatus',
  'species.backToCollection': 'Tagasi kogusse',
  'species.share': 'Jaga leidu',

  'map.title': 'Leiualad',
  'map.subtitle': 'Üldistatud alad, kus liiki on viimastel aastatel kohatud.',
  'map.findMe': 'Leia mind',
  'map.locating': 'Otsin asukohta…',
  'map.locationDenied': 'Asukoha luba puudub',
  'map.locationDeniedBody':
    'Saad asukoha seadetes lubada või kaarti niisama sirvida.',
  'map.you': 'Sina',
  'map.outside': 'Asud Eestist väljas',
  'map.outsideBody': 'Sinu asukoht jääb kaardil näidatud alast välja.',
  'map.filterAll': 'Kõik liigid',
  'map.legend': 'Vali punkt, et näha leiuala.',
  'map.viewSpecies': 'Ava liik',
  'map.area': 'Leiuala',
  'map.noSelection': 'Puuduta punkti',
  'map.noSelectionBody': 'Iga punkt tähistab üldistatud leiuala.',
  'map.protected': 'Täpseid leiukohti ei avalikustata.',

  'profile.title': 'Profiil',
  'profile.account': 'Konto',
  'profile.memberSince': 'Liitus',
  'profile.stats': 'Sinu metsikud numbrid',
  'profile.scans': 'Skaneerimist',
  'profile.species': 'Liiki kogus',
  'profile.progress': 'Kogu täidetud',
  'profile.stickers': 'Kleebised ja testkoodid',
  'profile.stickersBody': 'Prindi kleepsuleht või vaata demokoode.',
  'profile.openStickers': 'Ava kleepsuleht',
  'profile.about': 'Rakendusest',
  'profile.aboutBody':
    'Kuhu kadusid mummud? on Eesti haruldaste putukate kleepsukogu. Demo kasutab seadmes salvestatud andmeid ja üldistatud leiualasid.',
  'profile.privacy': 'Privaatsus',
  'profile.privacyBody':
    'Asukohta kasutatakse ainult sinu kaardivaate jaoks. Täpseid leiukohti ei salvestata ega näidata.',
  'profile.language': 'Keel',
  'profile.estonian': 'Eesti',
  'profile.signOut': 'Logi välja',
  'profile.signOutTitle': 'Logi välja?',
  'profile.signOutBody': 'Kogu jääb sellesse seadmesse alles ja on hiljem uuesti avatav.',
  'profile.reset': 'Lähtesta demoandmed',
  'profile.resetTitle': 'Lähtesta demoandmed?',
  'profile.resetBody': 'Kustutatakse kõik kohalikud kontod, kogud ja skaneerimised.',
  'profile.report': 'Teata veast',
  'profile.version': 'Versioon 1.0.0',

  'stickers.title': 'Kleebised',
  'stickers.subtitle': 'Sul on kõik, et demot päriselt proovida.',
  'stickers.print': 'Prindi kleepsuleht',
  'stickers.printHint':
    'Ava arvutis sticker-sheet.html ja prindi A4-le. Iga kleepsuga saab ühe liigi.',
  'stickers.testCodes': 'Testkoodid',
  'stickers.testHint': 'Skaneeri telefoniga või sisesta kood skanneris käsitsi.',
  'stickers.code': 'Kood',
  'stickers.copy': 'Kopeeri',
  'stickers.copied': 'Kopeeritud',
  'stickers.download': 'Laadi kleepsuleht',
  'stickers.allCollected': 'Kõik kaheksa on koos!',

  'toast.scanSuccess': 'Liik lisatud kogusse',
  'toast.scanDuplicate': 'See liik on juba kogus',
  'toast.invalid': 'Tundmatu kood',
  'toast.loggedOut': 'Oled välja loginud',
  'toast.reset': 'Demoandmed lähtestatud',
  'toast.locationOff': 'Asukoht ei ole saadaval',
  'toast.copied': 'Kopeeritud',
  'toast.noSpeech': 'Seadmes ei ole eestikeelset häält',
};

/**
 * Estonian source strings → English. Main-app screens use the Estonian copy as
 * the default source, while the keyed dictionary above remains supported for
 * navigation and existing callers.
 */
const enSource: Dictionary = {
  // MAIN_APP_EN

  // Shared chrome
  Avaleht: 'Home',
  Kogu: 'Collection',
  Skaneeri: 'Scan',
  Kaart: 'Map',
  Profiil: 'Profile',
  Tagasi: 'Back',
  Sulge: 'Close',
  'Sulge dialoog': 'Close dialog',
  Tühista: 'Cancel',
  Salvesta: 'Save',
  'Salvestan…': 'Saving…',
  Kustuta: 'Delete',
  'Kustuta liik': 'Delete species',
  'KLEEPSUKOGU · EESTI': 'STICKER COLLECTION · ESTONIA',
  'Kuhu kadusid mummud?': 'Where did the bugs go?',
  'Laen metsa ja kleepse…': 'Loading the forest and stickers…',
  'Kuhu kadusid': 'Where did the',
  'mummud?': 'bugs go?',
  'Eesti punane nimestik': 'Estonian Red List',
  'Asukohad on üldistatud.': 'Locations are generalised.',
  'Täpseid leiukohti ei avalikustata ega salvestata.':
    'Exact locations are neither published nor stored.',
  'Lokaalne demo': 'Local demo',
  Versioon: 'Version',

  // Species metadata
  Mardikalised: 'Beetles',
  Liblikad: 'Butterflies',
  Kiililised: 'Dragonflies',
  Kiletiivalised: 'Bees and relatives',
  Mets: 'Forest',
  Nõmm: 'Heath',
  Soo: 'Bog',
  Niit: 'Meadow',
  Vesi: 'Water',
  Park: 'Park',
  'Kriitilises seisundis': 'Critically endangered',
  Väljasuremisohus: 'Endangered',
  Ohualtid: 'Vulnerable',
  Elinvõimeline: 'Least concern',
  Läänemaa: 'Lääne County',
  Harjumaa: 'Harju County',
  Saaremaa: 'Saaremaa',
  Pärnumaa: 'Pärnu County',
  'Lääne-Virumaa': 'Lääne-Viru County',
  Jõgevamaa: 'Jõgeva County',
  Viljandimaa: 'Viljandi County',
  Võrumaa: 'Võru County',
  Tartumaa: 'Tartu County',
  Raplamaa: 'Rapla County',
  Põlvamaa: 'Põlva County',
  Valgamaa: 'Valga County',
  Hiiumaa: 'Hiiumaa',
  'Läänemaa rannaniidud': 'Lääne County coastal meadows',

  // Auth
  'EESTI PUTUKAD': 'ESTONIAN INSECTS',
  'Skaneeri kleepse, avasta {n} Eesti liiki ja pane kokku oma väike looduskogu.':
    'Scan stickers, discover {n} Estonian species and build your own little nature collection.',
  '{n} kleepsu': '{n} stickers',
  'TERE TAGASI': 'WELCOME BACK',
  'ALUSTA SIIT': 'START HERE',
  'Logi sisse': 'Log in',
  'Loo konto': 'Create account',
  Nimi: 'Name',
  'E-post': 'Email',
  Parool: 'Password',
  'Kuidas sind kutsuda?': 'What should we call you?',
  'sina@näide.ee': 'you@example.com',
  'Vähemalt 6 tähemärki': 'At least 6 characters',
  'Sisene kogusse': 'Enter collection',
  'Alusta kogumist': 'Start collecting',
  'või': 'or',
  'Proovi demokontoga': 'Try the demo account',
  'Pole kontot? ': 'No account yet? ',
  'On juba konto? ': 'Already have an account? ',
  'Demorežiim: konto ja kogu salvestatakse sellesse seadmesse.':
    'Demo mode: your account and collection are stored on this device.',
  'Tere tulemast metsa!': 'Welcome to the forest!',
  'Demokonto on avatud': 'Demo account opened',
  'E-post või parool ei klapi. Proovi uuesti.': 'Email or password is incorrect. Try again.',
  'Selle e-postiga konto on juba olemas. Logi sisse.':
    'An account with this email already exists. Log in.',
  'Sisesta korrektne e-posti aadress.': 'Enter a valid email address.',
  'Parool peab olema vähemalt 6 tähemärki.': 'The password must be at least 6 characters.',
  'Sisesta oma nimi.': 'Enter your name.',
  'Serveriga ei saanud ühendust. Proovi hetke pärast uuesti.':
    'Could not reach the server. Try again in a moment.',
  'Midagi läks valesti. Proovi uuesti.': 'Something went wrong. Try again.',

  // Home
  'Ava profiil': 'Open profile',
  'Sinu taskusuurune looduskogu. Iga kleeps avab ühe loo ja viib sind Eesti putukate jälile.':
    'A pocket-sized nature collection. Each sticker opens a story and leads you to Estonian insects.',
  kogutud: 'collected',
  'SINU KOGU': 'YOUR COLLECTION',
  'Esimene mumm ootab.': 'Your first bug is waiting.',
  'Kõik liigid koos!': 'All species together!',
  '{n} leitud, {m} ootel.': '{n} found, {m} waiting.',
  '{n} leidu': '{n} finds',
  'Ava kogu': 'Open collection',
  'Skaneeri kleeps': 'Scan sticker',
  'Ava Bug Snack Bar': 'Open Bug Snack Bar',
  'Kogutud mummud on näljased.': 'Your collected bugs are hungry.',
  'Serveeri oma leitud liikidele nende lemmiktoite. Iga kogutud liik tuleb baari VIP-kliendina, toob boonuspuru ja parandab müsteeriumikliendi võimalusi.':
    'Serve your collected species their favourite snacks. Each collected species visits the bar as a VIP customer, brings bonus crumbs and improves Mystery customer odds.',
  '{n}/7 VIP-klient ootab': '{n}/7 VIP customer waiting',
  '{n}/7 VIP-klienti ootavad': '{n}/7 VIP customers waiting',
  'Ava baar ja kohtu püsikliendiga': 'Open the bar and meet a regular',
  PURU: 'CRUMBS',
  'JÄRGMINE SIHT': 'NEXT GOAL',
  'Üks mumm on veel kadunud': 'One bug is still missing',
  'Ava {name}': 'Open {name}',
  'Leia kleeps koodiga {code}': 'Find the sticker with code {code}',
  'Kogu on täis!': 'Collection complete!',
  'Kõik {n} liiki on sinu kogus. Ava kaart ja vaata, kust neid otsida.':
    'All {n} species are in your collection. Open the map to see where to look for them.',
  'VIIMANE LEID': 'LATEST FIND',
  'Värskeim leid kogus': 'Newest find in your collection',
  'PÄEVA FAKT': 'FACT OF THE DAY',
  'Väike lugu loodusest': 'A little story from nature',
  LEIUALAD: 'SIGHTING AREAS',
  'Kus neid veel kohtab?': 'Where else can you find them?',
  'Ava leiualade kaart': 'Open sighting map',
  '{n} üldistatud leiuala üle Eesti.': '{n} generalised sighting areas across Estonia.',
  'Saared, puisniidud, sood ja jõed — vaata, kuhu iga liik kuulub.':
    'Islands, wooded meadows, bogs and rivers — see where each species belongs.',
  'Ava kaart': 'Open map',
  '{n} liiki · {m} kategooriat · Eesti punane nimestik':
    '{n} species · {m} categories · Estonian Red List',

  // Profile
  'Oled välja loginud': 'You are logged out',
  'Demoandmed lähtestatud': 'Demo data reset',
  'SINU KONTO': 'YOUR ACCOUNT',
  'Kogu, leiud ja sinu metsikud numbrid ühes kohas.':
    'Your collection, finds and wild numbers in one place.',
  'Mummude sõber': 'Bug friend',
  'Liitus {date}': 'Joined {date}',
  'Liiki kogus': 'Species collected',
  Leide: 'Finds',
  'Kogu täidetud': 'Collection complete',
  'KOGU JA KLEEBISED': 'COLLECTION AND STICKERS',
  'Sinu kogu': 'Your collection',
  'Kleebised ja kleepsuleht': 'Stickers and sticker sheet',
  'Kleebised ja testkoodid': 'Stickers and test codes',
  'Leiualade kaart': 'Sighting areas map',
  SISU: 'CONTENT',
  'Mummude haldus': 'Bug admin',
  'Lisa · muuda · QR': 'Add · edit · QR',
  RAKENDUS: 'APP',
  KEELED: 'LANGUAGES',
  'Vali keel kogu rakendusele ja Bug Snack Barile.':
    'Choose the language for the whole app and Bug Snack Bar.',
  Eesti: 'Estonian',
  Privaatsus: 'Privacy',
  Privaatsuspoliitika: 'Privacy Policy',
  Kasutustingimused: 'Terms of Use',
  PROJEKTIST: 'ABOUT THE PROJECT',
  'Väike kogu suurest loodusest.': 'A small collection from big nature.',
  '„Kuhu kadusid mummud?“ on Eesti putukate kleepsukogu. {n} liiki, {n} kleepsu ja {n} lugu sellest, mida saame nende hoidmiseks teha.':
    '“Where did the bugs go?” is an Estonian insect sticker collection. {n} species, {n} stickers and {n} stories about what we can do to protect them.',
  'Asukohad on üldistatud. Täpseid leiukohti ei avalikustata ega salvestata.':
    'Locations are generalised. Exact locations are neither published nor stored.',
  'Logi välja': 'Log out',
  'Lähtesta demoandmed': 'Reset demo data',
  'Kuhu kadusid mummud? · versioon 1.0.0': 'Where did the bugs go? · version 1.0.0',
  'Logi välja?': 'Log out?',
  'Kogu jääb sellesse seadmesse alles ja on hiljem uuesti avatav.':
    'Your collection stays on this device and can be opened again later.',
  'Lähtesta demoandmed?': 'Reset demo data?',
  'Kustutatakse kõik kohalikud kontod, kogud ja skaneerimised. Seda ei saa tagasi võtta.':
    'All local accounts, collections and scans will be deleted. This cannot be undone.',
  Lähtesta: 'Reset',

  // Collection
  'Numbri järgi': 'By number',
  'Staatuse järgi': 'By status',
  'Nime järgi': 'By name',
  Kõik: 'All',
  'Kõik elupaigad': 'All habitats',
  Sood: 'Bogs',
  Pargid: 'Parks',
  'POKÉDEX · {n} LIIKI': 'POKÉDEX · {n} SPECIES',
  'Iga kleeps avab ühe loo. Kogutud liigid on värvilised, leidmata veel varjus.':
    'Every sticker opens a story. Collected species are in colour; the missing ones remain in shadow.',
  'Järjesta: {s}': 'Sort: {s}',
  'KOGUMISE EDENEMINE': 'COLLECTION PROGRESS',
  'Alusta esimese kleepsu skaneerimisest.': 'Start by scanning your first sticker.',
  'Kõik liigid on koos. Tubli!': 'All species are together. Well done!',
  'Veel {n} liiki ootab avastamist.': '{n} species are still waiting to be discovered.',
  'Skaneeri uus kleeps': 'Scan a new sticker',
  'Otsi liiki nime või leiuala järgi…': 'Search by species name or sighting area…',
  'Otsi liiki': 'Search species',
  'Tühjenda otsing': 'Clear search',
  'Kogumata': 'Missing',
  '{n} liiki': '{n} species',
  'Järjesta kogu': 'Sort collection',
  'Siin on veel tühi': 'Nothing here yet',
  'Muuda filtrit või otsi teist liiki. Iga kleeps toob sind ühe loo võrra lähemale.':
    'Change the filter or search for another species. Every sticker brings you one story closer.',
  'Näita kõiki': 'Show all',

  // Species detail and cards
  'Liiki ei leitud.': 'Species not found.',
  'Seadmes ei ole eestikeelset häält': 'This device has no Estonian voice',
  Suurus: 'Size',
  'Tiibade siruulatus': 'Wingspan',
  Aktiivne: 'Active',
  Toit: 'Food',
  'Peata lugemine': 'Stop reading',
  'Loe liigi kirjeldus ette': 'Read the species description aloud',
  'Loe ette': 'Read aloud',
  'KLEEPS NO. {n}': 'STICKER NO. {n}',
  Kogus: 'Collected',
  'Veel leidmata': 'Not found yet',
  'See liik on veel leidmata': 'This species has not been found yet',
  'Skaneeri kleeps koodiga {code}, et liik oma kogusse lisada.':
    'Scan the sticker with code {code} to add this species to your collection.',
  'Ava skanner': 'Open scanner',
  'Vaata kaardil': 'View on map',
  'Leitud {date}': 'Found {date}',
  LUGU: 'STORY',
  'Kes see mumm on?': 'Who is this bug?',
  'MIKS TEDA VÄHE ON?': 'WHY IS IT RARE?',
  'AITA KAASA': 'HELP OUT',
  'Kuidas teda hoida?': 'How can we protect it?',
  'KAS TEADSID?': 'DID YOU KNOW?',
  LEIUALA: 'SIGHTING AREA',
  '{county} · {r} km ümbrus': '{county} · {r} km radius',
  'Asukoht on üldistatud, et kaitsta liigi täpseid elupaiku. Täpseid leiukohti ei avalikustata.':
    'The location is generalised to protect the species’ exact habitats. Exact sightings are not published.',
  'Tagasi kogusse': 'Back to collection',
  'Eesti punase nimestiku staatus: {n}/4': 'Estonian Red List rank: {n}/4',
  'Liik number {n}, veel leidmata. Ava kirjeldus.':
    'Species number {n}, not found yet. Open description.',
  '{name}, {latin}. Kogutud. Ava liik.': '{name}, {latin}. Collected. Open species.',

  // Scanner and reveal
  'QR-SKANNER': 'QR SCANNER',
  'Suuna kaamera kleepsul olevale QR-koodile. Uus liik lisatakse kohe sinu kogusse.':
    'Point the camera at the QR code on the sticker. A new species is added to your collection immediately.',
  'Kontrollin koodi…': 'Checking code…',
  'Koodiga läks midagi valesti': 'Something went wrong with the code',
  'Proovi uuesti': 'Try again',
  'Sisesta kood käsitsi': 'Enter the code manually',
  'Kleepsu allservas on kood, näiteks MUMM-01.':
    'The code is at the bottom of the sticker, for example MUMM-01.',
  'Kleebise kood': 'Sticker code',
  'Kontrolli koodi': 'Check code',
  TESTKLEEPSUD: 'TEST STICKERS',
  'Proovi demokoode': 'Try demo codes',
  'Iga kood vastab ühele kleepsule. Võid need ekraanilt skaneerida või käsitsi sisestada.':
    'Each code belongs to one sticker. You can scan them from the screen or enter them manually.',
  'Proovi koodi {code}, {name}': 'Try code {code}, {name}',
  'Ava prinditav kleepsuleht': 'Open printable sticker sheet',
  'Kaamera töötab ainult HTTPS-il või localhostil. Kui kaamera pole saadaval, kasuta käsitsi sisestamist.':
    'The camera only works on HTTPS or localhost. If no camera is available, use manual entry.',
  'Tundmatu kood. Kontrolli, kas skaneerisid õige kleepsu või sisesta kood allpool.':
    'Unknown code. Check that you scanned the right sticker or enter the code below.',
  'Tundmatu kood': 'Unknown code',
  'Skaneerimine ebaõnnestus. Proovi hetke pärast uuesti.':
    'Scanning failed. Try again in a moment.',
  'Skaneerimine ebaõnnestus': 'Scanning failed',
  'Sisesta kleepsu kood, näiteks MUMM-01.': 'Enter a sticker code, for example MUMM-01.',
  'JUBA KOGUS': 'ALREADY COLLECTED',
  'UUS LEID': 'NEW FIND',
  'See mumm on juba sinu kogus': 'This bug is already in your collection',
  'Üks mumm vähem kadunud': 'One bug fewer missing',
  'Juba kogus!': 'Already collected!',
  'Leidsid uue liigi!': 'You found a new species!',
  'Lugu on sinu kogus alles': 'The story is already in your collection',
  'Ava Bug Snack Bar ja vaata liiki {name}': 'Open Bug Snack Bar and view {name}',
  'See liik ootab sind baaris · Ava baar': 'This species is waiting for you at the bar · Open bar',
  'Vaata liiki': 'View species',
  'Skaneeri veel': 'Scan more',
  'Hoia kood raami sees': 'Keep the code inside the frame',
  'Selles brauseris ei ole kaamera kasutamine võimalik.':
    'The camera cannot be used in this browser.',
  'Kaamera luba puudub või kaamerat ei leitud. Lubage aadressiriba kaameraikooni kaudu juurdepääs või sisestage kood allpool.':
    'Camera permission is missing or no camera was found. Allow access via the camera icon in the address bar or enter the code below.',
  'Peata kaamera': 'Stop camera',
  'Avan kaamerat…': 'Opening camera…',
  'Kaamera on kinni': 'Camera is off',
  'Kaamera pole saadaval': 'Camera not available',
  'Kaamera valmis': 'Camera ready',
  'Luba kaamera kasutamine, et skaneerida kleepsul olevat QR-koodi. Koodi saab alati ka käsitsi sisestada.':
    'Allow camera access to scan the QR code on a sticker. You can always enter the code manually.',
  'Palun oota…': 'Please wait…',
  'Luba kaamera': 'Allow camera',
  'Kaamera töötab ainult HTTPS-il või localhostil.':
    'The camera only works on HTTPS or localhost.',
  'Kontrollin kaamera luba…': 'Checking camera permission…',
  'Kaamera vajab luba': 'Camera permission needed',
  'Kaamera on välja lülitatud': 'Camera is turned off',
  'Luba kaamera kasutamine, et skaneerida kleepsul olevat QR-koodi.':
    'Allow camera access to scan the QR code on a sticker.',
  'Saad kaamera seadetes uuesti lubada või kasutada käsitsi sisestamist.':
    'You can allow it again in settings or enter the code manually.',
  'Ava seaded': 'Open settings',
  'Lülita taskulamp välja': 'Turn flashlight off',
  'Lülita taskulamp sisse': 'Turn flashlight on',

  // Map
  'LEIUALADE KAART': 'SIGHTING AREA MAP',
  'Kus mummud elavad?': 'Where do the bugs live?',
  'Punktid tähistavad üldistatud leiualasid, mitte täpseid leiukohti. Vali punkt ja ava liigi lugu.':
    'The dots mark generalised sighting areas, not exact locations. Choose a dot and open the species story.',
  'Leia minu asukoht': 'Find my location',
  'Kõik liigid': 'All species',
  Kogutud: 'Collected',
  'Leia mind kaardil': 'Find me on the map',
  'Leia mind': 'Find me',
  'Asukoha luba puudub. Luba see brauseri aadressiribal ja proovi uuesti.':
    'Location permission is missing. Allow it from the browser address bar and try again.',
  'Asukoha luba puudub. Saad selle lubada seadme seadetes.':
    'Location permission is missing. You can allow it in your device settings.',
  'Asukoha luba puudub': 'Location permission is missing',
  'Asud Eestist väljas': 'You are outside Estonia',
  'Sinu asukoht on kaardil': 'Your location is on the map',
  'Asukohta ei õnnestunud leida. Proovi uuesti.': 'Could not find your location. Try again.',
  'Asukoht ei ole saadaval': 'Location is not available',
  'Brauseri aadressiriba kaudu saab asukoha loa uuesti lubada. Seejärel proovi uuesti.':
    'You can allow location access again from the browser address bar. Then try again.',
  'Asud Eestist väljas, seega sinu asukoht jääb kaardil näidatud alast välja.':
    'You are outside Estonia, so your location falls outside the area shown on the map.',
  'Sulge leiuala kaart': 'Close sighting area card',
  'Ava liik': 'Open species',
  'Puuduta punkti': 'Tap a dot',
  'Iga punkt tähistab üht liiki ja selle üldistatud leiuala. Valikust avaneb eelvaade.':
    'Each dot marks a species and its generalised sighting area. Selecting one opens a preview.',
  'KAARDI SELETUS': 'MAP LEGEND',
  'Üks punkt, üks lugu': 'One dot, one story',
  'Kogutud liik': 'Collected species',
  'Leidmata liik': 'Species not found yet',
  'Sinu asukoht': 'Your location',
  'Täpseid leiukohti ei näidata': 'Exact locations are not shown',
  'CR kriitilises seisundis · EN väljasuremisohus · VU ohualtid':
    'CR critically endangered · EN endangered · VU vulnerable',
  'Leiualad põhinevad avalikel andmetel ja on meelega üldistatud. Rakendus ei salvesta sinu asukoha ajalugu.':
    'Sighting areas are based on public data and are deliberately generalised. The app does not store your location history.',

  // Stickers
  'Ava arvutis public/sticker-sheet.html ja prindi A4-le':
    'Open public/sticker-sheet.html on a computer and print on A4',
  Kleebised: 'Stickers',
  'DEMO · {n} KLEEPSU': 'DEMO · {n} STICKERS',
  'KLEEPSULEHT · {n} LIIKI': 'STICKER SHEET · {n} SPECIES',
  'Prindi, lõika, skaneeri.': 'Print, cut, scan.',
  'See on sama kleepsuleht, mis päris tootes. Prindi A4-le, lõika kleepsud välja ja skaneeri QR-koode rakendusega. Iga kood lisab ühe liigi sinu kogusse.':
    'This is the same sticker sheet as in the original product. Print on A4, cut out the stickers and scan the QR codes with the app. Each code adds one species to your collection.',
  'Ava prinditav leht': 'Open printable sheet',
  '{n}/{m} kogutud': '{n}/{m} collected',
  'Fail asub kaustas public/sticker-sheet.html. QR-koodid on iga kleepsu sees.':
    'The file is at public/sticker-sheet.html. Each sticker has its QR code built in.',
  Prindi: 'Print',
  'Ava kleepsuleht ja prindi A4-le taustavärviga, 100% suurusega.':
    'Open the sticker sheet and print it on A4 with background graphics at 100% size.',
  Lõika: 'Cut',
  'Lõika kleepsud mööda värvilist äärt välja.':
    'Cut out the stickers along their coloured edge.',
  'Ava rakenduses Skaneeri ja suuna kaamera koodile.':
    'Open Scan in the app and point the camera at the code.',
  KLEEPSULEHT: 'STICKER SHEET',
  'Kõik kleepsud': 'All stickers',
  'Iga kleeps vastab ühele liigile. Koodi võid alati ka skanneris käsitsi sisestada.':
    'Each sticker is one species. You can always enter the code manually in the scanner.',
  '{name}, kood {code}': '{name}, code {code}',
  'QR-kood {code}': 'QR code {code}',
  'Skaneeri mind': 'Scan me',
  'Prindi kleepsud': 'Print the stickers',
  'Prindi kleepsuleht ja skaneeri selle koode.':
    'Print the sticker sheet and scan its codes.',
  'Kuidas demot proovida?': 'How to try the demo',
  'Prindi leht paberile või ava see teises seadmes. Skaneeri kleeps rakenduse kaameraga. Kui kaamerat ei ole, sisesta kood skanneris käsitsi — tulemus on sama.':
    'Print the sheet or open it on another device. Scan the sticker with the app camera. If you have no camera, enter the code manually — the result is the same.',
  'Prindifail katab põhikaheksa liiki. Adminis loodud liikide QR-koodid on all ja allalaaditavad haldusvaates.':
    'The print file covers all twelve bundled species. QR codes for admin-created species are available in the admin.',

  // Public shared bug page
  'JAGATUD LEID': 'SHARED FIND',
  'JAGATUD LEID · {code}': 'SHARED FIND · {code}',
  'Seda liiki ei leitud': 'Species not found',
  'Koodiga „{code}” liiki praeguses kogus ei ole. Võib-olla on see kleeps vana või on liik kataloogist eemaldatud.':
    'There is no species with code “{code}” in the current collection. The sticker may be old or the species may have been removed from the catalogue.',
  'Ava Mummud': 'Open the app',
  'TEAD, ET…': 'DID YOU KNOW…',
  'KUIDAS AIDATA': 'HOW TO HELP',
  Sina: 'You',
  LÄÄNEMERI: 'BALTIC SEA',
  'Näita parooli': 'Show password',
  'Peida parool': 'Hide password',
  'See on jagatud liigikaart. Ava Mummud, et oma kogu näha ja see liik skaneerida.':
    'This is a shared species card. Open the app to see your collection and scan this species.',

  // Admin
  'Ligipääs puudub': 'Access denied',
  'Haldusvaade on ainult administraatorile.':
    'The admin view is available to administrators only.',
  'Fotode luba puudub': 'Photo permission is missing',
  'Pilti ei õnnestunud lugeda': 'Could not read the image',
  'Pilt on liiga suur. Vali väiksem foto.': 'The image is too large. Choose a smaller photo.',
  'Pildi valimine ebaõnnestus': 'Choosing the image failed',
  'Vormi ei ole.': 'No form is open.',
  'Nimi on kohustuslik.': 'Name is required.',
  'Ladina nimi on kohustuslik.': 'Latin name is required.',
  'ID on kohustuslik.': 'ID is required.',
  'ID võib sisaldada ainult väiketähti, numbreid ja sidekriipse.':
    'The ID may contain only lowercase letters, numbers and hyphens.',
  'See ID on juba kasutusel.': 'This ID is already in use.',
  'Kood peab olema kujul MUMM-09 või MUMM-100.': 'The code must look like MUMM-09 or MUMM-100.',
  'See kood on juba kasutusel.': 'This code is already in use.',
  'Number on kohustuslik.': 'Number is required.',
  'See number on juba kasutusel.': 'This number is already in use.',
  'Laiuskraad peab olema vahemikus -90 kuni 90.': 'Latitude must be between -90 and 90.',
  'Pikkuskraad peab olema vahemikus -180 kuni 180.': 'Longitude must be between -180 and 180.',
  'Uus liik lisatud': 'New species added',
  'Liik salvestatud': 'Species saved',
  'Salvestamine ebaõnnestus.': 'Saving failed.',
  'Salvestamine ebaõnnestus': 'Saving failed',
  'SVG allalaadimine töötab veebiversioonis': 'SVG download works in the web version',
  'Viimast liiki ei saa kustutada': 'The last species cannot be deleted',
  'Liik kustutatud': 'Species deleted',
  'Kustutamine ebaõnnestus': 'Deleting failed',
  'Uus liik': 'New species',
  'Muuda liiki': 'Edit species',
  EELVAADE: 'PREVIEW',
  'QR-KOOD': 'QR CODE',
  'Laadi QR SVG': 'Download QR SVG',
  'PÕHIANDMED': 'BASIC DETAILS',
  'Kes see on?': 'Who is it?',
  PILT: 'IMAGE',
  'Liigi foto': 'Species photo',
  'Lugu ja faktid': 'Story and facts',
  LIIGIANDMED: 'SPECIES DETAILS',
  'Mõõdud ja toit': 'Measurements and food',
  LEIUKOHT: 'SIGHTING LOCATION',
  'Kus teda kohtab?': 'Where can it be found?',
  VÄLIMUS: 'APPEARANCE',
  Värvid: 'Colours',
  'Ladina nimi': 'Latin name',
  ID: 'ID',
  Number: 'Number',
  Kood: 'Code',
  Rühm: 'Group',
  'Näiteks: Suur-kuldtiib': 'For example: Large copper',
  'Tee nimest ID': 'Make ID from name',
  'PUNASE NIMESTIKU STAATUS': 'RED LIST STATUS',
  ELUPAIK: 'HABITAT',
  Elupaik: 'Habitat',
  'Lühitutvustus (tagline)': 'Short introduction (tagline)',
  'Üks lause, mis jääb meelde.': 'One sentence that sticks in the memory.',
  Kokkuvõte: 'Summary',
  '2–3 lauseline tutvustus.': 'A 2–3 sentence introduction.',
  'Lugu (eralda lõigud tühja reaga)': 'Story (separate paragraphs with a blank line)',
  'Pikem lugu liigist...': 'A longer story about the species...',
  'Miks teda vähe on?': 'Why is it rare?',
  'Ohud ja põhjused.': 'Threats and causes.',
  'Kuidas aidata? (üks tegevus rea kohta)': 'How to help? (one action per line)',
  'Kas teadsid?': 'Did you know?',
  'Üks üllatav fakt.': 'One surprising fact.',
  'Mai–juuni': 'May–June',
  'Nektar ja lilled': 'Nectar and flowers',
  'Puisniidud, metsaservad': 'Wooded meadows, forest edges',
  'Leiuala nimi': 'Sighting area name',
  'Lahemaa puisniidud': 'Lahemaa wooded meadows',
  Maakond: 'County',
  Laiuskraad: 'Latitude',
  Pikkuskraad: 'Longitude',
  'Raadius (km)': 'Radius (km)',
  'Leiuala märkus': 'Sighting area note',
  'Põhivärv (accent)': 'Primary colour (accent)',
  'Tume toon (accentDeep)': 'Dark tone (accentDeep)',
  'Paberi toon': 'Paper colour',
  'Audio URL (valikuline)': 'Audio URL (optional)',
  Eemalda: 'Remove',
  'Kustuta liik?': 'Delete species?',
  Sisuhaldus: 'Content admin',
  'Lisa uusi liike, muuda olemasolevaid ja genereeri kleepsude QR-koode. Muudatused salvestatakse sellesse seadmesse.':
    'Add new species, edit existing ones and generate sticker QR codes. Changes are saved on this device.',
  LIIKI: 'SPECIES',
  'Lisa uus liik': 'Add new species',
  'Nimi, ladina nimi või kood': 'Name, Latin name or code',
  'Muuda liiki {name}': 'Edit species {name}',
  'Uus kood lisatakse automaatselt järgmise numbriga. QR-kood genereeritakse liigi koodist ja seda saab allalaadida SVG-failina.':
    'A new code is assigned the next free number automatically. The QR code is generated from the species code and can be downloaded as an SVG file.',
  'Lähtesta liikide kataloog': 'Reset species catalogue',
  'Lähtesta kataloog algseks': 'Reset catalogue to defaults',
  'Lähtesta kataloog?': 'Reset catalogue?',
  'Kõik sinu lisatud ja muudetud liigid eemaldatakse. Skaneerimised jäävad alles.':
    'All species you added or changed will be removed. Your scans will remain.',
  'Kataloog lähtestatud': 'Catalogue reset',
  'Skaneerimisel avaneb see liik kogus. Kood salvestub liigiandmetesse.':
    'Scanning opens this species in your collection. The code is saved in the species data.',
  'Foto on lisatud': 'A photo has been added',
  'Praegu kasutatakse kataloogi pilti': 'The catalogue illustration is being used',
  'Vali ruudukujuline foto. Pilt salvestatakse seadmesse ja seda kasutatakse kogus, liigilehel ja avastuskaardil.':
    'Choose a square photo. The image is saved on this device and used in the collection, species page and reveal card.',
  'Vaheta fotot': 'Replace photo',
  'Vali foto': 'Choose photo',
  'Hoia alles vanad puud.\nÄra korista lamapuitu.': 'Keep old trees.\nLeave fallen wood behind.',
  'Salvesta liik': 'Save species',
  'eemaldatakse kogust ja skaneerimisest.': 'will be removed from your collection and from the scanner.',
  ' See liik on ka Bug Snack Bari VIP — ta eemaldatakse baari VIP-nimekirjast.':
    ' This species is also a Bug Snack Bar VIP — it will be removed from the bar VIP list.',
  'Skaneerimisajalugu jääb seadmesse, kuid seda ei kuvata.':
    'Scan history stays on the device but is no longer shown.',

  // Hosted accounts
  'Kinnita esmalt oma e-posti aadress.': 'Confirm your email address first.',
  'E-posti saatmise limiit on täis. Proovi umbes tunni pärast uuesti.':
    'The email sending limit has been reached. Try again in about an hour.',
  'E-posti ei õnnestunud saata. Proovi hiljem uuesti.':
    'Could not send the email. Try again later.',
  'CAPTCHA kontroll ei õnnestunud. Proovi uuesti.':
    'CAPTCHA verification failed. Try again.',
  'Liiga palju katseid. Proovi hiljem uuesti.': 'Too many attempts. Try again later.',
  'Check your email to confirm your account, then log in.':
    'Check your email to confirm your account, then log in.',
  'Sinu konto ja kogu salvestatakse andmebaasi ning on igal seadmel saadaval.':
    'Your account and collection are saved in the database and available on every device.',
  'Salvestub kontole': 'Saved to account',
  'Kogu jääb sinu kontole ja on igal seadmel uuesti avatav.':
    'Your collection stays with your account and can be opened again on any device.',
  'Sessioon on aegunud. Logi uuesti sisse.': 'Your session has expired. Log in again.',
  'Unustasid parooli?': 'Forgot password?',
  'Kui selle e-aadressiga konto on olemas, saatsime parooli lähtestamise lingi. Kontrolli oma postkasti.':
    "If an account exists for that email, we've sent a password reset link. Check your inbox.",
  'PAROOLI LÄHTESTAMINE': 'PASSWORD RESET',
  'Vali uus parool': 'Choose a new password',
  'Sisesta oma kontole uus parool. Pärast salvestamist saad sellega sisse logida.':
    'Enter a new password for your account. You can use it to log in after saving.',
  'Uus parool': 'New password',
  'Korda uus parool': 'Repeat new password',
  'Sisesta parool veel kord.': 'Enter the password again.',
  'Paroolid ei klapi.': 'Passwords do not match.',
  'Salvesta uus parool': 'Save new password',
  'Parool on uuendatud.': 'Password updated.',
  'Tagasi sisselogimisele': 'Back to login',
  'Kustuta konto': 'Delete account',
  'Kustuta konto?': 'Delete account?',
  'Konto, kogu ja mängu edenemine kustutatakse jäädavalt. Seda ei saa tagasi võtta.':
    'Your account, collection and game progress will be permanently deleted. This cannot be undone.',
  'Konto kustutamine ebaõnnestus.': 'Account deletion failed.',
  'Konto on kustutatud.': 'Account deleted.',
  'Jätka ilma kontota': 'Continue without an account',
  'Tutvu rakendusega ilma kontot loomata. Edenemine ei salvestu.':
    "Explore the app without creating an account. Your progress won't be saved.",
  'Külalisvaade — edenemine ei salvestu.': 'Guest view — progress is not saved.',
  külaline: 'guest',
  Külaline: 'Guest',
  KÜLALISVAADE: 'GUEST VIEW',
  TUTVUMISREŽIIM: 'PREVIEW MODE',
  'Proovid ilma kontota.': 'You are trying it without an account.',
  'Sinu leiud ja mängu edenemine kaovad, kui lehe sulged. Loo konto, kui soovid neid hoida.':
    'Your finds and game progress disappear when you close the page. Create an account if you want to keep them.',
  Kontota: 'No account',
  'Ei salvestata': 'Not saved',
  'Välju külalisvaatest': 'Leave guest view',
  'Välju külalisvaatest?': 'Leave guest view?',
  'Külalisvaate edenemine kustub. Kas soovid lahkuda?':
    'Guest progress will be lost. Do you want to leave?',
  'Külalisvaatest väljutud': 'Left guest view',
};

export function translate(locale: Locale, key: string, vars?: Record<string, string | number>) {
  let template: string;
  if (locale === 'et') {
    template = et[key] ?? key;
  } else {
    template = enSource[key] ?? (et[key] ? enSource[et[key]] ?? key : key);
  }
  if (!vars) return template;
  return Object.entries(vars).reduce(
    (text, [name, value]) => text.replace(new RegExp(`\\{${name}\\}`, 'g'), String(value)),
    template
  );
}

let locale: Locale = 'et';

export function setLocale(next: Locale) {
  locale = next;
}

export function t(key: string, vars?: Record<string, string | number>) {
  return translate(locale, key, vars);
}

export function useT() {
  const language = useLanguageStore((state) => state.language);
  return (key: string, vars?: Record<string, string | number>) =>
    translate(language, key, vars);
}
