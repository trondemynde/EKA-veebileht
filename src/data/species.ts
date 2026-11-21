export type SpeciesId =
  | 'eremiitpornikas'
  | 'vaike-punalamesklane'
  | 'nomme-tahniksinitiib'
  | 'soo-tahniksinitiib'
  | 'suur-kuldtiib'
  | 'mustlaik-apollo'
  | 'rohe-vesihobu'
  | 'mannisinelane';

export type RedListStatus = 'CR' | 'EN' | 'VU';

export type HabitatGroup = 'mets' | 'nõmm' | 'soo' | 'niit' | 'vesi' | 'park';

export type Species = {
  id: SpeciesId;
  number: string;
  name: string;
  latin: string;
  group: string;
  habitatGroup: HabitatGroup;
  audioUrl?: string;
  status: RedListStatus;
  statusLabel: string;
  statusShort: string;
  tagline: string;
  summary: string;
  about: string[];
  why: string;
  help: string[];
  fact: string;
  size: string;
  wingspan: string;
  active: string;
  food: string;
  habitat: string;
  accent: string;
  accentDeep: string;
  paper: string;
  location: {
    label: string;
    county: string;
    lat: number;
    lng: number;
    radiusKm: number;
    note: string;
  };
  code: string;
};

export const STATUS_META: Record<
  RedListStatus,
  { label: string; short: string; description: string; color: string; soft: string }
> = {
  CR: {
    label: 'Kriitilises seisundis',
    short: 'CR',
    description: 'Liik on lähiajal väljasuremise ohus.',
    color: '#a52c20',
    soft: '#f0d9d2',
  },
  EN: {
    label: 'Väljasuremisohus',
    short: 'EN',
    description: 'Liigi püsimajäämine on tõsiselt ohustatud.',
    color: '#c2552f',
    soft: '#f3dfd2',
  },
  VU: {
    label: 'Ohualtid',
    short: 'VU',
    description: 'Liik võib lähitulevikus muutuda ohustatuks.',
    color: '#a67822',
    soft: '#f1e6c9',
  },
};

export const species: Species[] = [
  {
    id: 'eremiitpornikas',
    number: '01',
    name: 'Eremiitpõrnikas',
    latin: 'Osmoderma barnabita',
    group: 'Mardikalised',
    habitatGroup: 'park',
    status: 'CR',
    statusLabel: STATUS_META.CR.label,
    statusShort: 'CR',
    tagline: 'Suur ja salapärane metsavana, kes elab õõnsates puudes.',
    summary:
      'Eremiitpõrnikas on Eesti üks suurimaid mardikaid, kes veedab suurema osa elust vanade õõnsate lehtpuude sees.',
    about: [
      'Eremiitpõrnikas on tume pronksja kesta ja tugevate jalgadega mardikas, kelle elupaigaks on vanad õõnsad tammed, pärnad ja vahtrad. Vastsed arenevad puuõõnsusse kogunenud mullas ja puitmurus, kus nad võivad kasvada mitu aastat.',
      'Valmikud ilmuvad suve keskel ning lendavad peamiselt videvikus. Isastele on omane tugev, magus lõhn, millega nad emaseid meelitavad. Liik on väga paikne: sobivast puust ei minda kuigi kaugele.',
    ],
    why:
      'Põlismetsade ja vanade üksikpuude kadumine on liigi suurim oht. Eestis on eremiitpõrnikas kriitilises seisundis, sest sobivaid õõnsaid puid on vähe ja need paiknevad üksteisest eraldi.',
    help: [
      'Hoia alles vanad õõnsad lehtpuud ja neile järjepidevusena kasvavad nooremad puud.',
      'Jäta põlismetsadesse lamapuitu ja seisev kuivanud puu.',
      'Teata leiust eElurikkuse andmebaasi või Keskkonnaametisse.',
    ],
    fact:
      'Valmik elab vaid mõne nädala, kuid vastne võib puuõõnsuses veeta kolm kuni neli aastat.',
    size: '22–32 mm',
    wingspan: '—',
    active: 'Juuli–august',
    food: 'Puu mahl ja üleküpsenud puuvili',
    habitat: 'Vanad õõnsad lehtpuud, puisniidud, põlismetsad',
    accent: '#7a5439',
    accentDeep: '#3d2b1d',
    paper: '#ead9c3',
    location: {
      label: 'Saaremaa vanad pargid',
      county: 'Saaremaa',
      lat: 58.42,
      lng: 22.55,
      radiusKm: 24,
      note: 'Üldistatud leiuala. Täpseid leiukohti ei avalikusta, et hoida liiki häirimise eest.',
    },
    code: 'MUMM-01',
  },
  {
    id: 'vaike-punalamesklane',
    number: '02',
    name: 'Väike-punalamesklane',
    latin: 'Cucujus cinnaberinus',
    group: 'Mardikalised',
    habitatGroup: 'mets',
    status: 'EN',
    statusLabel: STATUS_META.EN.label,
    statusShort: 'EN',
    tagline: 'Punane elav kaunistus haavapuude koorel.',
    summary:
      'Lame ja erepunane mardikas, kelle salajane elu kulgeb vanade haavapuude koore all.',
    about: [
      'Väike-punalamesklane on tugevalt lamendunud kehaga mardikas, kes on kohanenud eluks kitsastes pragudes puukoore all. Tema ere punane värv on looduses üllatavalt märgatav — kui ta just parajasti koore all peidus ei ole.',
      'Liik asustab surevaid ja surnud haabu, eriti vanades haavikutes. Nii vastsed kui ka valmikud elavad koore all, kus neil on varju, niiskust ja toitu. Sellised metsad on Eestis üha haruldasemad.',
    ],
    why:
      'Vanade haavikute ja suure mõõduga lamapuidu kadumine on peamine põhjus, miks liik on väljasuremisohus. Üksikud noored metsad ei asenda põlist metsa, kus on järjepidevalt sobivat puitu.',
    help: [
      'Jäta metsa surnud ja surevaid haabu, eriti vanades haavikutes.',
      'Väldi vanade metsade lageraiet ja lamapuidu koristamist.',
      'Ära riku teadaolevaid leiukohti ega avalda nende täpseid asukohti.',
    ],
    fact:
      'Punalamesklane on metsa tervise indikaator: tema olemasolu näitab, et metsas on piisavalt suurt ja püsimajäänud lamapuitu.',
    size: '10–14 mm',
    wingspan: '—',
    active: 'Kevad–sügis',
    food: 'Koor ja koore all elavad putukad',
    habitat: 'Vanad haavikud, surevad haavad, põlismetsad',
    accent: '#b4452c',
    accentDeep: '#5a2015',
    paper: '#f0d9cc',
    location: {
      label: 'Alutaguse metsad',
      county: 'Ida-Virumaa',
      lat: 59.15,
      lng: 27.45,
      radiusKm: 22,
      note: 'Üldistatud leiuala. Täpseid leiukohti ei avalikusta, et hoida liiki häirimise eest.',
    },
    code: 'MUMM-02',
  },
  {
    id: 'nomme-tahniksinitiib',
    number: '03',
    name: 'Nõmme-tähniksinitiib',
    latin: 'Phengaris arion',
    group: 'Liblikad',
    habitatGroup: 'nõmm',
    status: 'EN',
    statusLabel: STATUS_META.EN.label,
    statusShort: 'EN',
    tagline: 'Väike sinine tiib, suur sõltuvus sipelgatest.',
    summary:
      'Sinine liblikas, kelle röövik veedab suurema osa elust sipelgapesas ja kelle saatus on seotud nõmmede käekäiguga.',
    about: [
      'Nõmme-tähniksinitiib on väike, tumeäärise sinise tiivaga liblikas, kes lendab kuivadel nõmmedel ja liivastel niitudel. Röövik toitub esialgu harilikust tüümianist.',
      'Kui röövik on kasvanud, laskub ta maapinnale ja jäljendab sipelgavastse lõhna. Sipelgad viivad ta pessa, kus ta toitub mõnda aega sipelgate vastsetest. See peen side teeb liigi eriti haavatavaks: kui sipelgad või tüümian kaovad, kaob ka liblikas.',
    ],
    why:
      'Nõmmede kinnikasvamine, liiga varajane niitmine ja karjatamise lakkamine on peamised ohud. Liik vajab lühikest taimestikku, kus tüümian ja peremees-sipelgad saavad koos püsida.',
    help: [
      'Hoia nõmmed ja kuivad niidud avatuna karjatamise või hilise niitmisega.',
      'Ära istuta nõmmesid täis ega lase neil kinni kasvada.',
      'Jälgi liiki ja teata leiust eElurikkuse andmebaasi.',
    ],
    fact:
      'Röövik veedab sipelgapesas mitu kuud, matkides sipelgavastse lõhna ja häält — see on üks looduse peenemaid pettusi.',
    size: '—',
    wingspan: '35–45 mm',
    active: 'Juuni–juuli',
    food: 'Tüümian (röövik), nektar (valmik)',
    habitat: 'Kuivad nõmmed, liivased niidud, tüümiani kasvukohad',
    accent: '#5e76a6',
    accentDeep: '#2c3b58',
    paper: '#dde3ee',
    location: {
      label: 'Saaremaa nõmmed',
      county: 'Saaremaa',
      lat: 58.3,
      lng: 21.95,
      radiusKm: 18,
      note: 'Üldistatud leiuala. Täpseid leiukohti ei avalikusta, et hoida liiki häirimise eest.',
    },
    code: 'MUMM-03',
  },
  {
    id: 'soo-tahniksinitiib',
    number: '04',
    name: 'Soo-tähniksinitiib',
    latin: 'Phengaris alcon',
    group: 'Liblikad',
    habitatGroup: 'soo',
    status: 'CR',
    statusLabel: STATUS_META.CR.label,
    statusShort: 'CR',
    tagline: 'Soode sinine vari, kes sõltub südamerohust.',
    summary:
      'Suur sinine liblikas, kelle elu on seotud soo-südamerohu ja sipelgapesadega — ja mida Eestis on järel vaid vähestes soodes.',
    about: [
      'Soo-tähniksinitiib on tumeäärise sinise tiivaga liblikas, kes lendab soode servades ja niisketel soostunud niitudel. Emasliblikas muneb munad soo-südamerohu õitele.',
      'Röövik toitub algul õie sees, seejärel laskub maapinnale. Sipelgad viivad ta pessa, kus ta elab sipelgate vastsete arvel. Liik on seotud just niiskeid tingimusi armastava sipelgaliigiga, mistõttu kuivendamine mõjub talle hukatuslikult.',
    ],
    why:
      'Soode kuivendamine, turba kaevandamine ja sooservade kinnikasvamine on liigi peamised ohud. Eestis on liik kriitilises seisundis ning teadaolevad leiukohad on väga vähesed.',
    help: [
      'Hoia sood ja nende servad kuivendamata.',
      'Ära rajada sooservadele teid ega kraave.',
      'Teata soo-südamerohu ja liblika leiukohtadest asjatundjatele.',
    ],
    fact:
      'Soo-tähniksinitiib võib veeta sipelgapesas peaaegu aasta — ja kogu Eesti populatsioon sõltub vaid mõnest allesjäänud soost.',
    size: '—',
    wingspan: '35–42 mm',
    active: 'Juuli–august',
    food: 'Soo-südamerohi (röövik), nektar (valmik)',
    habitat: 'Sood, sooservad, niisked soostunud niidud',
    accent: '#6d7fab',
    accentDeep: '#2e3652',
    paper: '#dfe2ea',
    location: {
      label: 'Soomaa sooservad',
      county: 'Viljandimaa',
      lat: 58.44,
      lng: 25.1,
      radiusKm: 20,
      note: 'Üldistatud leiuala. Täpseid leiukohti ei avalikusta, et hoida liiki häirimise eest.',
    },
    code: 'MUMM-04',
  },
  {
    id: 'suur-kuldtiib',
    number: '05',
    name: 'Suur-kuldtiib',
    latin: 'Lycaena dispar',
    group: 'Liblikad',
    habitatGroup: 'niit',
    status: 'VU',
    statusLabel: STATUS_META.VU.label,
    statusShort: 'VU',
    tagline: 'Kuldne tiib, kes armastab niiskeid luhti.',
    summary:
      'Ereoranž liblikas, kes lendab jõeluhtadel ja niisketel niitudel, kus kasvab tema rööviku toidutaim.',
    about: [
      'Suur-kuldtiib on Eesti üks suuremaid kuldtiiblasid. Isaste tiivad on erkoranžid, emastel on need tuhmimad ja suuremad. Liik lendab niisketel niitudel, jõeluhtadel ja järvede kallastel.',
      'Röövik toitub hapusorbist ja teistest sorbiliikidest. Emasliblikas muneb munad lehtedele, kus röövik hiljem toituma hakkab. Liik talvitub rööviku staadiumis.',
    ],
    why:
      'Niiskete niitude kuivendamine, üleujutusniitude kinnikasvamine ja liiga varajane niitmine kahandavad elupaiku. Liik on Eestis ohualdis, kuigi teda võib kohati veel arvukalt näha.',
    help: [
      'Niida niiskeid niite hilissuvel, kui liblikas on lennanud.',
      'Hoia jõeluhtadel ja järvekallastel sorbiliikide kasvukohti.',
      'Ära kuivenda niiskeid niite ega muuda neid põllumaaks.',
    ],
    fact:
      'Isane on ere oranž, emane tuhmim ja suurem — seda erinevust märkavad sageli vaid kogenud vaatlejad.',
    size: '—',
    wingspan: '30–40 mm',
    active: 'Juuni–august',
    food: 'Hapusorb (röövik), nektar (valmik)',
    habitat: 'Niisked niidud, jõeluhad, järvekaldad',
    accent: '#c1742b',
    accentDeep: '#6b3a12',
    paper: '#f2e0c6',
    location: {
      label: 'Emajõe luht',
      county: 'Tartumaa',
      lat: 58.36,
      lng: 26.75,
      radiusKm: 16,
      note: 'Üldistatud leiuala. Täpseid leiukohti ei avalikusta, et hoida liiki häirimise eest.',
    },
    code: 'MUMM-05',
  },
  {
    id: 'mustlaik-apollo',
    number: '06',
    name: 'Mustlaik-apollo',
    latin: 'Parnassius mnemosyne',
    group: 'Liblikad',
    habitatGroup: 'niit',
    status: 'VU',
    statusLabel: STATUS_META.VU.label,
    statusShort: 'VU',
    tagline: 'Valge metsaliblikas, kelle tiivad kannavad mustrit.',
    summary:
      'Kreemvalge, mustade laikude ja punaste silmalaikudega liblikas, kes lendab kevadistes puisniitides ja metsaservades.',
    about: [
      'Mustlaik-apollo on suur, aeglaselt lendav valge liblikas, kelle tiibadel on mustad laigud ja tagatiibadel punased silmalaigud. Teda kohtab kõige paremini kevadel ja suve alguses, kui õitsevad lõokannused.',
      'Röövik toitub lõokannuse lehtedest ja areneb metsaaluses kõdukihis. Liik vajab poolavatud puisniite, kus on nii päikest kui ka varju. Eestis on ta levinud peamiselt saartel ja Lääne-Eestis.',
    ],
    why:
      'Puisniitude ja metsaservade kinnikasvamine ning traditsioonilise niitmise lakkamine on liigi peamised ohud. Liik on Eestis ohualdis, kuid kohati veel leitav.',
    help: [
      'Hoia puisniidud poolavatuna ja niida neid traditsioonilisel viisil.',
      'Jäta metsaservadesse lõokannuse kasvukohti.',
      'Ära raja puisniitudele suuri raielanke ega tee neid lagedaks.',
    ],
    fact:
      'Mustlaik-apollo on üks väheseid Eesti liblikaid, kelle tiibade muster on nii selge, et teda ei aja segamini ühegi teise liigiga.',
    size: '—',
    wingspan: '55–65 mm',
    active: 'Mai–juuni',
    food: 'Lõokannus (röövik), nektar (valmik)',
    habitat: 'Puisniidud, metsaservad, poolavatud metsad',
    accent: '#4d4c42',
    accentDeep: '#24241f',
    paper: '#eee7d5',
    location: {
      label: 'Lahemaa puisniidud',
      county: 'Lääne-Virumaa',
      lat: 59.5,
      lng: 25.9,
      radiusKm: 18,
      note: 'Üldistatud leiuala. Täpseid leiukohti ei avalikusta, et hoida liiki häirimise eest.',
    },
    code: 'MUMM-06',
  },
  {
    id: 'rohe-vesihobu',
    number: '07',
    name: 'Rohe-vesihobu',
    latin: 'Ophiogomphus cecilia',
    group: 'Kiililised',
    habitatGroup: 'vesi',
    status: 'VU',
    statusLabel: STATUS_META.VU.label,
    statusShort: 'VU',
    tagline: 'Jõe põhjas kasvav smaragdne lendaja.',
    summary:
      'Smaragdselt rohelise rinnaga vesihobu, kelle vastne elab aastaid liivase jõepõhja sees.',
    about: [
      'Rohe-vesihobu on suur, rohelise rinnaga ja kollase-mustatriibulise tagakehaga vesihobu. Teda kohtab vooluveekogudel, kus vesi on puhas ning põhi liivane või kruusane.',
      'Vastsed elavad jõepõhjas, kaevudes liiva ja mudasse. Nad hingavad kõhulõpustega ja veedavad vees mitu aastat. Valmikud lendavad jõe kohal ja püüavad putukaid.',
    ],
    why:
      'Jõgede süvendamine, kallaste kindlustamine ja veereostus hävitavad vastsete elupaiku. Varjuliseks kasvanud kaldad ja paisud muudavad samuti jõe voolu ning setete liikumist.',
    help: [
      'Hoia jõed ja ojad looduslikus voolusängis, ilma süvendamise ja kallaste kindlustamiseta.',
      'Ära reosta vett ega lase jõgedesse setteid.',
      'Jäta kaldad varju andvate puude ja puhverribadega.',
    ],
    fact:
      'Vastne elab jõepõhjas mitu aastat ja hingab kõhulõpustega — vee all veedab ta suurema osa elust.',
    size: '50–60 mm',
    wingspan: '60–70 mm',
    active: 'Juuli–august',
    food: 'Väikesed putukad',
    habitat: 'Puhtad liivase või kruusase põhjaga jõed ja ojad',
    accent: '#4e8066',
    accentDeep: '#24402f',
    paper: '#dce8dd',
    location: {
      label: 'Põhja-Eesti jõed',
      county: 'Harjumaa',
      lat: 59.46,
      lng: 24.85,
      radiusKm: 12,
      note: 'Üldistatud leiuala. Täpseid leiukohti ei avalikusta, et hoida liiki häirimise eest.',
    },
    code: 'MUMM-07',
  },
  {
    id: 'mannisinelane',
    number: '08',
    name: 'Männisinelane',
    latin: 'Boros schneideri',
    group: 'Mardikalised',
    habitatGroup: 'mets',
    status: 'VU',
    statusLabel: STATUS_META.VU.label,
    statusShort: 'VU',
    tagline: 'Tulekahju järel ärkav metsa varjuline asukas.',
    summary:
      'Lame, tumedate triipudega mardikas, kes elab põlenud ja päikeseliste männitüvede koore all.',
    about: [
      'Männisinelane on lame, piklik ja tumedate soontega mardikas. Teda leitakse kõige sagedamini surnud mändide koore alt, eriti põlengualadel ja päikese poolt soojendatud tüvedel.',
      'Nii vastsed kui ka valmikud elavad koore all, kus neil on niiskust ja varju. Liik on seotud vanade männikute ja looduslike häiringutega, nagu tormid ja põlengud, mis jätavad metsa surnud puitu.',
    ],
    why:
      'Surnud puidu koristamine, metsade lageraietamine ja looduslike põlengute mahasurumine vähendavad elupaiku. Liik on Eestis ohualdis ja tema leiukohti on suhteliselt vähe.',
    help: [
      'Jäta põlenud ja surnud männid metsa, vähemalt osa neist.',
      'Hoia vanu männikuid ja nende looduslikku häiringurežiimi.',
      'Ära korista kõiki tormimurru ja põlengujäänuseid.',
    ],
    fact:
      'Männisinelane on justkui metsa mälestus: tema elupaigad tekivad sageli seal, kus mets on hiljuti põlenud või murdunud.',
    size: '8–12 mm',
    wingspan: '—',
    active: 'Kevad–sügis',
    food: 'Koor ja koore all elavad organismid',
    habitat: 'Vanad männikud, põlengualad, surnud männid',
    accent: '#514d3c',
    accentDeep: '#26241b',
    paper: '#e6e0ce',
    location: {
      label: 'Põhja-Kõrvemaa männikud',
      county: 'Harjumaa',
      lat: 59.37,
      lng: 25.68,
      radiusKm: 18,
      note: 'Üldistatud leiuala. Täpseid leiukohti ei avalikusta, et hoida liiki häirimise eest.',
    },
    code: 'MUMM-08',
  },
];

export const speciesById = Object.fromEntries(
  species.map((item) => [item.id, item]),
) as Record<SpeciesId, Species>;

export const speciesByCode = Object.fromEntries(
  species.map((item) => [item.code.toUpperCase(), item]),
) as Record<string, Species>;

export function getSpecies(id: string | undefined): Species | undefined {
  if (!id) return undefined;
  return speciesById[id as SpeciesId];
}

export const statusOrder: RedListStatus[] = ['CR', 'EN', 'VU'];
