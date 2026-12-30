import type { Bug, Food, Upgrade } from './game/types';
import { hotMixWindowMs, tapsForPrep } from './game/prep';

export type GameLanguage = 'et' | 'en';
export const DEFAULT_GAME_LANGUAGE: GameLanguage = 'et';

/**
 * Keys are the original English game strings. English UI remains the source
 * language, while Estonian is the default. `{name}`-style tokens are filled
 * by `tr`.
 */
const ET: Record<string, string> = {
  // ── Field VIP names shown in English mode ────────────────────────────────
  // (The Estonian source names are the keys below.)

  // ── Bug diets, facts and clues ───────────────────────────────────────────
  'Tree sap and overripe fruit': 'Puusäsi ja üleküpsenud puuviljad',
  'An adult hermit beetle lives only a few weeks, but its larva can spend three or four years inside a hollow tree.':
    'Täiskasvanud eremiitpõrnikas elab vaid mõne nädala, kuid tema vastne võib õõnes puus veeta kolm või neli aastat.',
  'Old hollow trees and veteran forests are disappearing; the hermit beetle is critically endangered in Estonia.':
    'Vanad õõnetekiga puud ja vanad metsad kaovad; eremiitpõrnikas on Eestis kriitilises seisundis.',
  'I live inside old hollow trees.': 'Elan vanade õõnetekiga puude sees.',
  'I can smell like sweet fruit to attract a mate.': 'Võin lõhnata magusa puuvilja järele, et kaaslast ligi meelitada.',
  'I am one of Estonia’s largest beetles.': 'Olen üks Eesti suurimaid mardikaid.',
  'Bark and insects living under bark': 'Koore all elavad putukad',
  'This flat red beetle is an indicator of old, continuity-rich aspen forests.':
    'See lame punane mardikas näitab, et mets on vana ja pideva puistuajalooga haavik.',
  'Old aspen forests and large dead wood are rare; the species depends on continuity.':
    'Vanad haavikud ja suured surnud puud on haruldased; liik vajab pidevat elupaika.',
  'I am flat, bright red and hide under bark.': 'Olen lame, erepunane ja peidan end koore all.',
  'I depend on old aspen trees.': 'Sõltun vanadest haabedest.',
  'I am a beetle that loves dead wood.': 'Olen surnud puitu armastav mardikas.',
  'Thyme (caterpillar), nectar (adult)': 'Liivatee (röövik), nektar (valmik)',
  'The caterpillar spends months in an ant nest, mimicking ant larvae by smell and sound.':
    'Röövik veedab kuid sipelgapesas, jäljendades sipelgavastseid lõhna ja häälega.',
  'Heathlands are overgrowing; the butterfly needs short vegetation and its host ants.':
    'Nõmmed kasvavad kinni; liblikas vajab madalat taimestikku ja peremees-sipelgaid.',
  'My caterpillar eats wild thyme.': 'Minu röövik sööb mets-liivateed.',
  'Ants raise my caterpillar underground.': 'Sipelgad kasvatavad minu röövikut maa all.',
  'I am a blue butterfly of dry heaths.': 'Olen kuivade nõmmede sinine liblikas.',
  'Sorrel (caterpillar), nectar (adult)': 'Hapuoblikas (röövik), nektar (valmik)',
  'Males are bright orange, females duller and larger — a difference mostly noticed by experienced watchers.':
    'Isased on ereoranžid, emased tuhmimad ja suuremad — seda erinevust märkavad peamiselt kogenud vaatlejad.',
  'Damp meadows are being drained and overgrown; late mowing protects its sorrel food plant.':
    'Niiskeid luhti kuivendatakse ja need kasvavad kinni; hiline niitmine kaitseb tema hapuoblikast toidutaime.',
  'I am a large orange copper butterfly.': 'Olen suur oranž kuldtiiblane.',
  'My caterpillar eats sorrel.': 'Minu röövik sööb hapuoblikat.',
  'I love damp riverside meadows.': 'Armastan niiskeid jõeluhti.',
  'Fumitory (caterpillar), nectar (adult)': 'Lõokannus (röövik), nektar (valmik)',
  'Its wing pattern is so distinctive that it cannot be confused with any other Estonian butterfly.':
    'Tema tiibade muster on nii iseloomulik, et teda ei saa segi ajada ühegi teise Eesti liblikaga.',
  'Semi-open wooded meadows are disappearing as traditional mowing stops.':
    'Poolavatud puisniidud kaovad, kui traditsiooniline niitmine lakkab.',
  'I am creamy white with black spots and red eyes.': 'Olen kreemjasvalge mustade täppide ja punaste silmadega.',
  'My caterpillar eats fumitory.': 'Minu röövik sööb lõokannust.',
  'I fly in spring woodland meadows.': 'Lendan kevadistel metsaniitudel.',
  'Small insects': 'Väikesed putukad',
  'The nymph lives buried in river sand for years and breathes through gills in its abdomen.':
    'Vastne elab aastaid jõeliiva sees ja hingab kõhu küljes olevate lõpustega.',
  'River straightening, bank reinforcement and pollution destroy the sandy riverbed habitat.':
    'Jõgede õgvendamine, kallaste kindlustamine ja reostus hävitavad liivase jõesängi elupaiga.',
  'I am a dragonfly with a green thorax.': 'Olen rohelise rindmikuga vesihobu.',
  'My nymph lives buried in river sand.': 'Minu vastne elab jõeliiva sees.',
  'I need clean, flowing rivers.': 'Vajan puhast voolavat jõge.',
  'Bark and organisms living under bark': 'Koore all elavad organismid',
  'This beetle is a memory of fire: its habitats often appear where a forest recently burned or fell.':
    'See mardikas on tulemälestus: tema elupaigad tekivad sageli sinna, kus mets hiljuti põles või langes.',
  'Dead pine wood is cleaned away and natural disturbances are suppressed.':
    'Surnud männipuit koristatakse ära ja looduslikud häiringud surutakse maha.',
  'I am a flat beetle under pine bark.': 'Olen lame mardikas männikooru all.',
  'I like burnt or storm-damaged pines.': 'Mulle meeldivad põlenud või tormikahjustusega männid.',
  'I am a rare forest relic.': 'Olen haruldane metsareliik.',
  'Fresh leaves': 'Värsked lehed',
  'A caterpillar can eat many times its own body weight in leaves before pupating.':
    'Röövik võib enne nukkumist süüa lehti mitu korda oma kehakaalu.',
  'Caterpillars are the leaf-eating machines that become butterflies and moths.':
    'Röövikud on lehti närivad masinad, kellest saavad liblikad ja koiliblikad.',
  'I eat fresh leaves all day.': 'Söön terve päeva värskeid lehti.',
  'I will become a butterfly or moth.': 'Minust saab liblikas või koiliblikas.',
  'I wear tiny legs along my whole body.': 'Kannun väikeseid jalgu kogu keha pikkuses.',
  'Animal dung': 'Loomade sõnnik',
  'Some dung beetles navigate at night using the Milky Way.':
    'Mõned sõnnikumardikad orienteeruvad öösel Linnutee järgi.',
  'Dung beetles bury waste and recycle nutrients back into the soil.':
    'Sõnnikumardikad matavad jäätmed ja viivad toitained mullase tagasi.',
  'I roll my dinner into a perfect ball.': 'Rullin oma õhtusöögi täiuslikuks palliks.',
  'I work in pastures and grasslands.': 'Töötan karjamaadel ja rohumaadel.',
  'Ancient Egyptians thought I was sacred.': 'Vanad egiptlased pidasid mind pühaks.',
  'Sugars, nectar and protein': 'Suhkrud, nektar ja valk',
  'Ants can carry objects many times heavier than their own bodies.':
    'Sipelgad suudavad kanda esemeid, mis on nende kehast mitu korda raskemad.',
  'Ants aerate soil, spread seeds and clean up organic matter.':
    'Sipelgad õhutavad mulda, levitavad seemneid ja koristavad orgaanilist ainet.',
  'I follow chemical trails left by my sisters.': 'Järgin õdede jäetud keemilisi radu.',
  'I can lift many times my own body weight.': 'Suudan tõsta mitu korda oma kehakaalu.',
  'I live in a colony with a queen.': 'Elan koloonias ühe emaga.',
  'Nothing as an adult — it lives on stored energy': 'Täiskasvanuna ei söö — elab varutud energia arvel',
  'Adult luna moths have no mouthparts and live for only about a week.':
    'Täiskasvanud kuuööliblikatel pole suuosi ja nad elavad vaid umbes nädala.',
  'Luna moths remind us that some adults are built for one job: finding a mate.':
    'Kuuööliblikad tuletavad meelde, et mõned valmikud on loodud ühe ülesande jaoks: kaaslase leidmiseks.',
  'I do not eat at all as an adult.': 'Täiskasvanuna ei söö ma üldse.',
  'I have long, twisty tails on my wings.': 'Mu tiibadel on pikad keerduvad sabad.',
  'I live for about a week.': 'Elan umbes nädala.',

  // Bug names shown in Estonian
  Caterpillar: 'Röövik',
  'Dung Beetle': 'Sõnnikumardikas',
  Ant: 'Sipelgas',
  'Luna Moth': 'Kuuööliblikas',

  // ── Foods ────────────────────────────────────────────────────────────────
  'Aphid Mash': 'Lehetäipuder',
  'A protein-packed mash for hungry hunters.': 'Valgurikas puder näljastele jahimeestele.',
  'Flower Nectar': 'Õienektar',
  Nectar: 'Nektar',
  'A tiny cup of sweet flower nectar.': 'Väike tassike magusat õienektarit.',
  'Leaf Wrap': 'Leherull',
  'A fresh leaf, folded into a crunchy wrap.': 'Värske leht, kokku rullitud krõmpsuvaks rulliks.',
  'Dung Ball': 'Sõnnikupall',
  'A perfectly rolled takeaway special. Don’t ask.': 'Täiuslikult rullitud kaasavõtuspalad. Ära küsi.',
  'Fruit Mash': 'Puuviljapuder',
  'Overripe fruit, mashed to a fragrant pulp.': 'Üleküpsenud puuviljad, tambitud lõhnavaks pudruks.',
  'Sugar Drop': 'Suhkrutilk',
  Sugar: 'Suhkur',
  'A shiny crystal of fast energy.': 'Särav kristall kiiret energiat.',
  'Sap Drop': 'Mahutilk',
  Sap: 'Mahl',
  'A slow drip of sweet tree sap.': 'Aeglane tilk magusat puusäsi.',
  'Resting Leaf': 'Puhaleht',
  'Rest Leaf': 'Puhaleht',
  'No food, just a soft leaf and a quiet place to rest.': 'Toitu pole — ainult pehme leht ja vaikne koht puhkamiseks.',

  // ── Upgrades ─────────────────────────────────────────────────────────────
  'Faster Prep': 'Kiirem ettevalmistus',
  Speed: 'Kiirus',
  'Adds 0.3 s to the Hot Mix window per level. From level 3, snacks need only 2 taps.':
    'Lisab iga tasemega Kuum segu aknale 0,3 s. Alates 3. tasemest kulub suupistele vaid 2 vajutust.',
  'Better Tips': 'Rohkem jootraha',
  Tips: 'Jootraha',
  'Earn 20% more crumbs per level.': 'Saad iga tasemega 20% rohkem puru.',
  'More Seats': 'Rohkem kohti',
  Seats: 'Kohad',
  'Add another customer seat. Caps at 3 seats.': 'Lisa veel üks kliendikoht. Kuni 3 kohta.',

  // ── Shared game chrome ───────────────────────────────────────────────────
  Counter: 'Leti',
  Upgrades: 'Täiustused',
  Journal: 'Päevik',
  COMBO: 'SEERIA',
  'in a row': 'järjest',
  'start one': 'alusta seeriat',
  MYSTERY: 'MÜSTEERIUM',
  'almost here!': 'kohe tuleb!',
  'in {n} serves': '{n} serveerimise pärast',
  'Mystery customer in {n} serves': 'Müsteeriumikülaline {n} serveerimise pärast',
  'Mute sound': 'Vaigista heli',
  'Turn on sound': 'Lülita heli sisse',
  'Back to the field journal': 'Tagasi välipäevikusse',
  'Dismiss announcement': 'Sulge teade',
  'Meadow branch · est. today': 'Niiduosakond · asutatud täna',
  'Opening the snack bar…': 'Avan suupistebaari…',
  'Could not load the snack bar progress.': 'Baari edenemist ei õnnestunud laadida.',
  'Try again': 'Proovi uuesti',
  'MUMMUD · MEADOW BRANCH': 'MUMMUD · NIIDUOSAKOND',
  'TODAY AT THE BAR': 'TÄNA BAARIS',
  '{n} waiting': '{n} ootab',
  'Next bug is hopping over…': 'Järgmine putukas hüppab kohale…',
  'The meadow is never quiet for long.': 'Niit ei ole kunagi kaua vaikne.',
  'MEADOW BRANCH · OPEN ALL DAY': 'NIIDUOSAKOND · AVATUD KOGU PÄEVA',
  'Every correct serve adds a real bug recipe card to your Journal.':
    'Iga õige serveerimine lisab päevikusse tõelise putukaretseptikaardi.',
  'Correct serve = crumbs + combo': 'Õige serveerimine = puru + seeria',
  'MVP · tap-to-mix': 'MVP · vajuta ja sega',
  'PREP STATION': 'ETTEVALMISTUSJAAM',
  'What are we cooking?': 'Mida me valmistame?',
  'At {n}': 'Alates {n}',
  'READY TO SERVE': 'VALMIS SERVEERIMA',
  'Tap a customer with a matching order bubble.': 'Puuduta klienti, kelle taldrikul on sama tellimus.',
  'Toss this snack': 'Viska see suupiste ära',
  'Tap to mix {name}': 'Vajuta ja sega: {name}',
  'TAP TO MIX': 'VAJUTA JA SEGA',
  'Keep tapping — {n} left': 'Jätka vajutamist — veel {n}',
  'Tap {n} times to mix': 'Vajuta {n} korda, et segada',
  'Hot Mix: +{n} crumbs in {s}s': 'Kuum segu: +{n} puru {s} s jooksul',
  '{n} taps': '{n} vajutust',
  'HOT MIX · READY TO SERVE': 'KUUM SEGU · VALMIS SERVEERIMA',
  'Hot Mix! Serve it to a matching customer for +{n} bonus crumbs.':
    'Kuum segu! Serveeri sobivale kliendile ja saa +{n} boonuspuru.',
  'Hot Mix! +{n} bonus crumbs.': 'Kuum segu! +{n} boonuspuru.',
  'Select {name}': 'Vali {name}',
  '{name} locked until {n} serves': '{name} avaneb pärast {n} serveerimist',
  'Hurry!': 'Kiirusta!',
  Waiting: 'Ootab',
  'Yum!': 'Maitsev!',
  'Yuck!': 'Öäk!',
  Gone: 'Läinud',
  'too slow': 'liiga aeglane',
  'bleh': 'öäk',
  SERVE: 'SERVEERI',
  'Tap to serve.': 'Puuduta serveerimiseks.',
  '{vip}{name} wants {food}. Tap to serve.': '{vip}{name} soovib: {food}. Puuduta serveerimiseks.',

  // ── Onboarding ───────────────────────────────────────────────────────────
  '11 bug customers': '11 putukakülalist',
  'WELCOME TO THE MEADOW BRANCH': 'TERE TULEMAST NIIDUOSAKONDA',
  'A tiny snack bar.': 'Väike suupistebaar.',
  'Very hungry bugs.': 'Väga näljased putukad.',
  'Take orders, prep real bug snacks and keep the honey combo alive. Seven rare field species visit as VIPs; four friendly regulars keep the counter busy.':
    'Võta tellimusi, valmista putukatele tõelisi suupisteid ja hoia mesiseeria elus. Seitse haruldast liiki tulevad külla VIP-külalistena; neli sõbralikku püsikülastajat hoiavad leti hõivatuna.',
  'Pick a recipe': 'Vali retsept',
  'Your recipe tray holds every snack you have unlocked. Each bug has one favourite.':
    'Sinu retseptiriiulil on kõik avatud suupisted. Igal putukal on üks lemmik.',
  'Tap to mix': 'Vajuta ja sega',
  'Tap the jar three times to fill it. Finish within the Hot Mix window for bonus crumbs; slow taps never fail.':
    'Vajuta purki kolm korda, kuni see täitub. Lõpeta Kuum segu akna jooksul ja saa boonuspuru — aeglane vajutamine ei ole viga.',
  'Serve the right bug': 'Serveeri õigele putukale',
  'Tap a customer whose order bubble matches your snack. A wrong serve breaks your combo.':
    'Puuduta klienti, kelle tellimuse mull vastab sinu suupistele. Vale serveerimine katkestab seeria.',
  'Link your field journal': 'Ühenda oma välipäevik',
  'Rare species you collect in the Kogu become VIP customers. Each one boosts Mystery odds and adds +5% to every tip.':
    'Kogus kogutud haruldased liigid saavad VIP-klientideks. Igaüks parandab müsteeriumi võimalusi ja lisab igale jootrahale +5%.',
  'Open the snack bar': 'Ava suupistebaar',
  'Your bar saves automatically on this device.': 'Sinu baar salvestub sellesse seadmesse automaatselt.',
  'Your bar saves automatically to your account.': 'Sinu baar salvestub automaatselt sinu kontole.',
  'Your bar progress will not be saved in guest view.': 'Külalisvaates sinu baari edenemist ei salvestata.',

  // ── Counter toasts and tutorial ──────────────────────────────────────────
  'Mystery Customers arrive every 10–15 serves. Every 10th at worst is a guaranteed rare.':
    'Müsteeriumikülalised saabuvad iga 10–15 serveerimise järel. Iga kümnes on hiljemalt garanteeritult haruldane.',
  '{name} unlocks at {n} correct serves.': '{name} avaneb pärast {n} õiget serveerimist.',
  'Prep a snack first — tap the jar to mix it.':
    'Valmista esmalt suupiste — vajuta purki, et see segada.',
  'Yuck! {name} wanted {food}. Combo lost.': 'Öäk! {name} soovis hoopis: {food}. Seeria katkes.',
  'Tap a customer whose order bubble matches your snack.': 'Puuduta klienti, kelle tellimuse mull vastab sinu suupistele.',
  'Pick a recipe, then tap the jar to mix.': 'Vali retsept ja vajuta purki, et segu valmis segada.',
  '{n} more correct serve and you’re a regular.': 'Veel {n} õige serveerimine ja oledki püsikülastaja.',
  '{n} more correct serves and you’re a regular.': 'Veel {n} õiget serveerimist ja oledki püsikülastaja.',

  // ── Mystery modal ────────────────────────────────────────────────────────
  'MYSTERY CUSTOMER': 'MÜSTEERIUMIKÜLALINE',
  'Someone new is at the counter…': 'Letil on keegi uus…',
  'Three clues. One favourite snack. Pick the right recipe for a reward.':
    'Kolm vihjet. Üks lemmiksuupiste. Vali õige retsept ja pälvi preemia.',
  'WHAT SHOULD I SERVE?': 'MIDA PEAKSIN SERVEERIMA?',
  'Serve {name}': 'Serveeri: {name}',
  'RARE GUARANTEE': 'HARULDUSE GARANTII',
  'The next mystery is a guaranteed rare!': 'Järgmine müsteerium on garanteeritult haruldane!',
  '{n} more mysteries until a guaranteed rare.': 'Veel {n} müsteeriumi kuni garanteeritud harulduseni.',
  'That is exactly right!': 'Täpselt õige!',
  'Not quite…': 'Mitte päris…',
  'It was {bug}, and {food} hit the spot.': 'See oli {bug} ja {food} läks täppi.',
  '{bug} actually wanted {food}.': '{bug} soovis hoopis: {food}.',
  'MYSTERY FRIEND': 'MÜSTEERIUMISÕBER',
  'crumbs earned': 'puru teenitud',
  'consolation crumbs': 'lohutuspuru',
  'New recipe card added to your Journal': 'Uus retseptikaart lisatud sinu päevikusse',
  'Recipe card already in your Journal · +{n} crumbs': 'Retseptikaart on juba päevikus · +{n} puru',
  'REAL DIET': 'TÕELINE TOIT',
  'FUN FACT': 'PÕNEV FAKT',
  'Back to the bar': 'Tagasi baari',
  Common: 'Tavaline',
  Uncommon: 'Harvem levinud',
  Rare: 'Haruldane',

  // ── Upgrades screen ──────────────────────────────────────────────────────
  '{name} is already maxed out.': '{name} on juba maksimaalsel tasemel.',
  'You need {n} more crumbs.': 'Sul on vaja veel {n} puru.',
  '{name} upgraded to level {n}.': '{name} täiendatud tasemele {n}.',
  'THE BACK OFFICE': 'TAGATOAS',
  'Make the bar better.': 'Tee baar paremaks.',
  'Spend crumbs on the three things that matter: faster hands, happier tips and more seats at the counter.':
    'Kuluta puru kolmele asjale, mis loevad: kiiremad käed, rohkem jootraha ja rohkem kohti leti ääres.',
  'Correct serves': 'Õiged serveerimised',
  'Best combo': 'Parim seeria',
  'Mysteries solved': 'Lahendatud müsteeriumid',
  'FIELD JOURNAL BONUS': 'VÄLIPÄEVIKU BONUS',
  '{n}/7 VIPs linked · +{p}% on every serve': '{n}/7 VIPi ühendatud · +{p}% igalt serveerimiselt',
  'THREE TRACKS': 'KOLM SUUNDA',
  'Invest in your snack bar': 'Investeeri oma suupistebaari',
  '{n} seat': '{n} koht',
  '{n} seats': '{n} kohta',
  NOW: 'PRAEGU',
  NEXT: 'JÄRGMINE',
  'All done': 'Kõik valmis',
  'MAXED OUT': 'MAKSIMUM',
  'Upgrade {name} for {cost} crumbs': 'Täienda {name} {cost} puru eest',
  Upgrade: 'Täienda',
  'How to earn more crumbs': 'Kuidas teenida rohkem puru',
  'Keep the honey combo alive for multipliers. A correct serve pays a base tip plus the combo bonus, multiplied by the bug’s own tip rate. Mystery Customers pay 25–100. Fast taps also earn a Hot Mix bonus.':
    'Hoia mesiseeria elus, et saada kordajaid. Õige serveerimine annab põhijootraha ja seeriaboonuse, mis korrutatakse putuka oma jootrahatasemega. Müsteeriumikülalised maksavad 25–100 puru. Kiired vajutused annavad lisaks Kuum segu boonuse.',
  'YOUR BANK': 'SINU PANGAKONTO',
  'crumbs ready to spend': 'puru kulutamiseks valmis',

  // ── Journal screen ───────────────────────────────────────────────────────
  'Find {name} in the field journal to invite this VIP to the bar.':
    'Leia {name} välipäevikust, et kutsuda see VIP baari.',
  'Serve {name} at the counter to unlock this recipe card.':
    'Serveeri {name} letil, et see retseptikaart avada.',
  'Bar progress reset. Your field VIPs stay linked.':
    'Baari edenemine on lähtestatud. Sinu välipäeviku VIPid jäävad ühendatuks.',
  'THE RECIPE JOURNAL': 'RETSEPTIPÄEVIK',
  'Meet your customers.': 'Tutvu oma külastajatega.',
  cards: 'kaarti',
  'Seven rare field species become VIP customers once you collect them in the Kogu. Four bar regulars unlock by serving. Every card carries a real diet, a fun fact and a reason to care.':
    'Seitse haruldast liiki saavad VIP-klientideks, kui kogud need Kogus. Neli püsikülastajat avanevad serveerides. Iga kaart sisaldab tõelist toitu, põnevat fakti ja põhjust hoolida.',
  '{n} serves': '{n} serveerimist',
  'x{n} best combo': 'x{n} parim seeria',
  '{n} mystery solved': '{n} müsteerium lahendatud',
  '{n} mysteries solved': '{n} müsteeriumi lahendatud',
  '{n}/7 field VIPs · +{p}% tips': '{n}/7 välipäeviku VIPi · +{p}% jootraha',
  'ALL 11 CUSTOMERS': 'KÕIK 11 KÜLASTAJAT',
  'Recipe cards': 'Retseptikaardid',
  '{n} unlocked': '{n} avatud',
  'CARD {n}': 'KAART {n}',
  'Locked species silhouette': 'Lukustatud liigi siluett',
  'Find in the field journal': 'Leia välipäevikust',
  'Serve to discover': 'Avane serveerides',
  'Unlocks at {n} serves': 'Avaneb pärast {n} serveerimist',
  '{n} served': '{n} serveeritud',
  'Not discovered': 'Veel avastamata',
  'Close dialog': 'Sulge dialoog',
  '{name} recipe card. {diet}.': '{name} retseptikaart. {diet}.',
  '{name} VIP recipe card locked. Find this species in the field journal.':
    '{name} VIP retseptikaart on lukus. Leia see liik välipäevikust.',
  '{name} recipe card locked. Unlocks after {n} serves.':
    '{name} retseptikaart on lukus. Avaneb pärast {n} serveerimist.',
  'A little education in every order.': 'Väike õppetund igas tellimuses.',
  'Seven rare species come straight from your Kogu. Four friendly regulars keep the bar busy while you are out looking for the others.':
    'Seitse haruldast liiki tuleb otse sinu Kogust. Neli sõbralikku püsikülastajat hoiavad baari hõivatuna, kui otsid teisi.',
  'Reset snack bar progress': 'Lähtesta suupistebaari edenemine',
  'Reset bar progress': 'Lähtesta baari edenemine',
  'BUG SNACK BAR · MVP · LOCAL SAVE': 'BUG SNACK BAR · MVP · KOHALIK SALVESTUS',
  'RECIPE CARD': 'RETSEPTIKAART',
  'Close recipe card': 'Sulge retseptikaart',
  'FAVOURITE SNACK': 'LEMMIKSUUPISTE',
  'WHY IT MATTERS': 'MIKS SEE OLULINE ON',
  'Meadow regular': 'Niidu püsikülastaja',
  'Field journal VIP': 'Välipäeviku VIP',
  'Unlocked at {n} serves': 'Avatud pärast {n} serveerimist',
  'CARD {n}/11': 'KAART {n}/11',
  'Back to journal': 'Tagasi päevikusse',
  'Reset everything?': 'Lähtestada kõik?',
  'This clears your crumbs, upgrades, recipe cards, combo record and mystery progress. Your bar will open fresh.':
    'See kustutab sinu puru, täiustused, retseptikaardid, seeria rekordi ja müsteeriumide edenemise. Baar avaneb uuena.',
  'Keep playing': 'Jätka mängimist',
  'Reset bar': 'Lähtesta baar',

  // ── Announcements from the store ─────────────────────────────────────────
  'New on the menu!': 'Uus menüüs!',
  '{names} unlocked. Check the recipe tray and get ready for new customers.':
    '{names} avanes. Vaata retseptiriiulit ja valmistu uuteks külastajateks.',
  'Recipe card unlocked!': 'Retseptikaart avatud!',
  '{name} joined your journal. {fact}': '{name} liitus sinu päevikuga. {fact}',
  'New VIP at the snack bar!': 'Uus VIP suupistebaaris!',
  '{names} joined from your field journal. +{n} crumbs and doubled Mystery odds.':
    '{names} liitus sinu välipäevikust. +{n} puru ja kahekordsed müsteeriumi võimalused.',
};

/** Names that need a different label in English mode. */
const EN_OVERRIDES: Record<string, string> = {
  Eremiitpõrnikas: 'Hermit beetle',
  'Väike-punalamesklane': 'Flat bark beetle',
  'Nõmme-tähniksinitiib': 'Large blue',
  'Suur-kuldtiib': 'Large copper',
  'Mustlaik-apollo': 'Clouded Apollo',
  'Rohe-vesihobu': 'Green snaketail',
  Männisinelane: "Schneider's bark beetle",
};

export function tr(
  language: GameLanguage,
  source: string,
  vars?: Record<string, string | number>,
) {
  let text = language === 'et' ? ET[source] ?? source : EN_OVERRIDES[source] ?? source;
  if (vars) {
    for (const [key, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${key}}`, String(value));
    }
  }
  return text;
}

export function localizeBug(language: GameLanguage, bug: Bug): Bug {
  return {
    ...bug,
    name: tr(language, bug.name),
    diet: tr(language, bug.diet),
    funFact: tr(language, bug.funFact),
    whyItMatters: tr(language, bug.whyItMatters),
    clues: [tr(language, bug.clues[0]), tr(language, bug.clues[1]), tr(language, bug.clues[2])],
  };
}

export function localizeFood(language: GameLanguage, food: Food): Food {
  return {
    ...food,
    name: tr(language, food.name),
    shortName: tr(language, food.shortName),
    description: tr(language, food.description),
  };
}

type UpgradeInput = Omit<Upgrade, 'costs'> & { costs: readonly number[] };

export function localizeUpgrade(language: GameLanguage, upgrade: UpgradeInput): Upgrade {
  return {
    ...upgrade,
    name: tr(language, upgrade.name),
    shortName: tr(language, upgrade.shortName),
    description: tr(language, upgrade.description),
    costs: [...upgrade.costs],
  };
}

export function effectText(language: GameLanguage, track: 'speed' | 'tips' | 'capacity', level: number) {
  if (track === 'speed') {
    const taps = tapsForPrep(level);
    const seconds = (hotMixWindowMs(level) / 1000).toFixed(1);
    return language === 'en'
      ? `${taps} taps · ${seconds}s Hot Mix`
      : `${taps} vajutust · Kuum segu ${seconds.replace('.', ',')} s`;
  }
  if (language === 'en') {
    if (track === 'tips') return `+${level * 20}% crumbs`;
    const seats = Math.min(3, 1 + level);
    return `${seats} customer ${seats === 1 ? 'seat' : 'seats'}`;
  }
  if (track === 'tips') return `+${level * 20}% puru`;
  const seats = Math.min(3, 1 + level);
  return `${seats} kliendikoht${seats === 1 ? '' : 'a'}`;
}
