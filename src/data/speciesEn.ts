import type { Species } from './species';

type EnglishSpecies = Pick<
  Species,
  | 'name'
  | 'tagline'
  | 'summary'
  | 'about'
  | 'why'
  | 'help'
  | 'fact'
  | 'active'
  | 'food'
  | 'habitat'
> & {
  locationLabel: string;
  county: string;
};

const SIGHTING_NOTE =
  'Generalised sighting area. Exact locations are not published to avoid disturbing the species.';

const EN: Record<string, EnglishSpecies> = {
  eremiitpornikas: {
    name: 'Hermit beetle',
    tagline: 'A large, mysterious forest elder that lives inside hollow trees.',
    summary:
      'The hermit beetle is one of Estonia’s largest beetles and spends most of its life inside old hollow broadleaf trees.',
    about: [
      'The hermit beetle is a dark bronze beetle with a strong shell and sturdy legs. It lives in old hollow oaks, lindens and maples. Its larvae develop in soil and wood dust collected in tree cavities, where they can grow for several years.',
      'Adults emerge in midsummer and fly mainly at dusk. Males give off a strong sweet scent to attract females. The species is very sedentary: it does not travel far from a suitable tree.',
    ],
    why: 'The loss of old-growth forests and ancient isolated trees is the greatest threat. The hermit beetle is critically endangered in Estonia because suitable hollow trees are scarce and far apart.',
    help: [
      'Keep old hollow broadleaf trees and the younger trees that will replace them.',
      'Leave dead wood and standing dead trees in old-growth forests.',
      'Report sightings to eElurikkus or the Environment Agency.',
    ],
    fact: 'An adult lives only a few weeks, but a larva can spend three to four years inside a tree cavity.',
    active: 'July–August',
    food: 'Tree sap and overripe fruit',
    habitat: 'Old hollow broadleaf trees, wooded meadows, old-growth forests',
    locationLabel: 'Saaremaa’s old parks',
    county: 'Saaremaa',
  },
  'vaike-punalamesklane': {
    name: 'Flat bark beetle',
    tagline: 'A vivid red living ornament on aspen bark.',
    summary: 'A flat, bright red beetle whose secret life unfolds beneath the bark of old aspens.',
    about: [
      'This strongly flattened beetle is adapted to life in narrow crevices under tree bark. Its brilliant red colour is surprisingly visible in nature — unless it is hiding under bark at that moment.',
      'The species lives on dying and dead aspens, especially in old aspen stands. Both larvae and adults stay under the bark, where they find shelter, moisture and food. Such forests are increasingly rare in Estonia.',
    ],
    why: 'The loss of old aspen stands and large fallen wood is the main reason the species is endangered. Young isolated forests cannot replace an ancient forest with a continuous supply of suitable wood.',
    help: [
      'Leave dead and dying aspens in the forest, especially in old aspen stands.',
      'Avoid clear-cutting old forests and removing fallen wood.',
      'Do not damage known sites or publish their exact locations.',
    ],
    fact: 'This beetle is an indicator of forest health: its presence shows there is enough large, long-standing dead wood.',
    active: 'Spring–autumn',
    food: 'Bark and insects living under bark',
    habitat: 'Old aspen stands, dying aspens, old-growth forests',
    locationLabel: 'Alutaguse forests',
    county: 'Ida-Viru County',
  },
  'nomme-tahniksinitiib': {
    name: 'Large blue',
    tagline: 'Small blue wings, a huge dependence on ants.',
    summary:
      'A blue butterfly whose caterpillar spends most of its life in an ant nest and whose fate is tied to the health of heathlands.',
    about: [
      'The large blue is a small butterfly with dusky blue wings that flies over dry heaths and sandy meadows. Its caterpillar first feeds on wild thyme.',
      'Once grown, the caterpillar drops to the ground and mimics the scent of ant larvae. Ants carry it into their nest, where it feeds on ant larvae for a while. This delicate link makes the species especially vulnerable: if the ants or thyme disappear, the butterfly disappears too.',
    ],
    why: 'Heathlands are overgrowing, mowing is too early and grazing has stopped. The species needs short vegetation where thyme and its host ants can survive together.',
    help: [
      'Keep heaths and dry meadows open through grazing or late mowing.',
      'Do not plant heaths over or let them become overgrown.',
      'Monitor the species and report sightings to eElurikkus.',
    ],
    fact: 'The caterpillar spends several months in an ant nest, imitating the scent and sound of ant larvae — one of nature’s finest deceptions.',
    active: 'June–July',
    food: 'Thyme (caterpillar), nectar (adult)',
    habitat: 'Dry heaths, sandy meadows, thyme habitats',
    locationLabel: 'Saaremaa heaths',
    county: 'Saaremaa',
  },
  'suur-kuldtiib': {
    name: 'Large copper',
    tagline: 'A golden wing that loves damp riverside meadows.',
    summary:
      'A bright orange butterfly of river floodplains and wet meadows, where its caterpillar’s food plant grows.',
    about: [
      'The large copper is one of Estonia’s largest copper butterflies. Males are bright orange; females are duller and larger. It flies over damp meadows, river floodplains and lake shores.',
      'The caterpillar feeds on sorrel and other docks. The female lays eggs on leaves where the caterpillar later starts feeding. The species overwinters as a caterpillar.',
    ],
    why: 'Draining wet meadows, floodplain overgrowth and mowing too early reduce its habitats. The species is vulnerable in Estonia, although it can still be locally abundant.',
    help: [
      'Mow wet meadows in late summer, after the butterfly has flown.',
      'Keep sorrel growing on river floodplains and lake shores.',
      'Do not drain wet meadows or turn them into farmland.',
    ],
    fact: 'Males are bright orange, females duller and larger — a difference often noticed only by experienced watchers.',
    active: 'June–August',
    food: 'Sorrel (caterpillar), nectar (adult)',
    habitat: 'Wet meadows, river floodplains, lake shores',
    locationLabel: 'Emajõgi floodplain',
    county: 'Tartu County',
  },
  'mustlaik-apollo': {
    name: 'Clouded Apollo',
    tagline: 'A white woodland butterfly whose wings carry a bold pattern.',
    summary:
      'A creamy white butterfly with black spots and red eyespots that flies through spring wooded meadows and forest edges.',
    about: [
      'The clouded Apollo is a large, slow-flying white butterfly with black spots on its wings and red eyespots on the hindwings. It is easiest to see in spring and early summer, when fumitory is in flower.',
      'The caterpillar feeds on fumitory leaves and develops in the leaf litter on the forest floor. The species needs semi-open wooded meadows with both sun and shade. In Estonia it is mainly found on the islands and in western Estonia.',
    ],
    why: 'Wooded meadows and forest edges are overgrowing as traditional mowing stops. The species is vulnerable in Estonia but still found in suitable places.',
    help: [
      'Keep wooded meadows semi-open and mow them in the traditional way.',
      'Leave fumitory growing along forest edges.',
      'Do not clear-cut wooded meadows or remove all their trees.',
    ],
    fact: 'The clouded Apollo is one of the few Estonian butterflies whose wing pattern is so distinctive that it cannot be confused with any other species.',
    active: 'May–June',
    food: 'Fumitory (caterpillar), nectar (adult)',
    habitat: 'Wooded meadows, forest edges, semi-open forests',
    locationLabel: 'Lahemaa wooded meadows',
    county: 'Lääne-Viru County',
  },
  'rohe-vesihobu': {
    name: 'Green snaketail',
    tagline: 'An emerald flyer that grows up in the riverbed.',
    summary:
      'A dragonfly with an emerald-green thorax whose nymph spends years inside the sandy bed of a river.',
    about: [
      'The green snaketail is a large dragonfly with a green thorax and a yellow-and-black striped abdomen. It is found on flowing waters with clean water and a sandy or gravelly bottom.',
      'The nymphs live in the riverbed, burrowing into sand and mud. They breathe through gills on the abdomen and spend several years underwater. Adults fly above the river and hunt insects.',
    ],
    why: 'River deepening, bank engineering and water pollution destroy nymph habitats. Shaded banks and dams also change the flow and movement of sediment.',
    help: [
      'Keep rivers and streams in natural channels, without deepening or bank reinforcement.',
      'Do not pollute the water or let sediment enter rivers.',
      'Leave trees and buffer strips along banks to provide shade.',
    ],
    fact: 'The nymph lives in the riverbed for several years and breathes through abdominal gills — it spends most of its life underwater.',
    active: 'July–August',
    food: 'Small insects',
    habitat: 'Clean rivers and streams with sandy or gravelly beds',
    locationLabel: 'North Estonian rivers',
    county: 'Harju County',
  },
  mannisinelane: {
    name: 'Schneider’s bark beetle',
    tagline: 'A secretive forest dweller that wakes up after fire.',
    summary:
      'A flat, dark-striped beetle that lives under the bark of burnt and sun-warmed pine trunks.',
    about: [
      'Schneider’s bark beetle is a flat, elongated beetle with dark grooves. It is most often found under the bark of dead pines, especially on burnt sites and sun-warmed trunks.',
      'Both larvae and adults live under the bark, where there is moisture and shelter. The species is tied to old pine forests and natural disturbances such as storms and fires that leave dead wood in the forest.',
    ],
    why: 'Removing dead wood, clear-cutting forests and suppressing natural fires reduce its habitats. The species is vulnerable in Estonia and relatively few sites are known.',
    help: [
      'Leave burnt and dead pines in the forest, at least some of them.',
      'Keep old pine forests and their natural disturbance patterns.',
      'Do not remove every windfall or fire-killed tree.',
    ],
    fact: 'Schneider’s bark beetle is like a memory of the forest: its habitats often appear where a forest recently burned or was broken by wind.',
    active: 'Spring–autumn',
    food: 'Bark and organisms living under bark',
    habitat: 'Old pine forests, burnt areas, dead pines',
    locationLabel: 'Põhja-Kõrvemaa pine forests',
    county: 'Harju County',
  },
  paasusaba: {
    name: 'Swallowtail',
    tagline: 'A large yellow-and-black butterfly whose caterpillar lives on umbellifers.',
    summary:
      'Estonia’s largest day-flying butterfly, found in flower-rich meadows, gardens and forest edges.',
    about: [
      'The swallowtail is a large, colourful butterfly with yellow wings covered in black patterns. Its hindwings have striking reddish spots and long tail-like projections.',
      'The caterpillar feeds on plants of the carrot family, such as dill, carrot and wild umbellifers. When disturbed, it pushes out a scent gland that releases an unpleasant smell and repels predators.',
    ],
    why: 'The swallowtail is widespread in Estonia, but the decline of flower-rich meadows and vegetable growing affects its habitats. The species is protected and needs monitoring.',
    help: [
      'Keep flowering dill, carrot and other umbellifers in your garden.',
      'Leave flower-rich meadow edges where the butterfly can feed.',
      'Do not spray insecticides on garden vegetables while the butterfly is flying.',
    ],
    fact: 'The swallowtail caterpillar has scent glands that release a strong unpleasant smell when it is disturbed.',
    active: 'May–August',
    food: 'Apiaceae (caterpillar), nectar (adult)',
    habitat: 'Meadows, vegetable fields, forest edges, parks',
    locationLabel: 'Lääne County coastal meadows',
    county: 'Lääne County',
  },
  'pohja-kannikesetapik': {
    name: 'Freija’s fritillary',
    tagline: 'A rare spotted butterfly of northern bogs.',
    summary:
      'A small, brown-patterned butterfly that is extremely rare in Estonia and tied to bogs.',
    about: [
      'Freija’s fritillary is a northern butterfly that lives in bogs and on bog islands. Its brown wings have a black spotted pattern that helps it hide among bog vegetation.',
      'The caterpillar feeds on bog bilberry and other bog plants. The species is very local in Estonia and is rarely seen; protecting suitable bog communities is essential for its survival.',
    ],
    why: 'Draining bogs, peat extraction and the loss of bog-edge habitats are the main threats. Only a few sites are known in Estonia.',
    help: [
      'Keep bogs and bog islands natural, without drainage ditches.',
      'Do not pick bog plants or trample delicate bog surfaces.',
      'Report sightings to eElurikkus if you see this species.',
    ],
    fact: 'Freija’s fritillary is one of Estonia’s rarest day-flying butterflies — it has been found only at a few bogs.',
    active: 'June–July',
    food: 'Bog bilberry (caterpillar), nectar (adult)',
    habitat: 'Bogs, bog islands, northern mires',
    locationLabel: 'North Estonian bogs',
    county: 'Harju County',
  },
  'pollu-liivikas': {
    name: 'Green tiger beetle',
    tagline: 'A gleaming green runner that hunts on hot sand.',
    summary:
      'A fast sandy-ground beetle whose green shell and long-legged run are easy to notice.',
    about: [
      'The green tiger beetle is a bright green beetle that prefers dry, sandy places on hot days. It runs quickly and flies nimbly, making it hard to follow.',
      'Adults and larvae are predators that catch small insects and spiders. Larvae live in burrows in the sand and ambush prey near the surface.',
    ],
    why: 'Overgrowth, trampling and afforestation reduce the open sandy areas where the species can breed. It is still widespread in Estonia.',
    help: [
      'Keep sandy areas open and avoid trampling them in summer.',
      'Do not turn sandy areas into large rubbish dumps or building sites.',
      'Leave sandy forest tracks and field edges natural.',
    ],
    fact: 'Over a short distance, the green tiger beetle can run faster than many other Estonian beetles.',
    active: 'April–September',
    food: 'Small insects, spiders',
    habitat: 'Sandy heaths, field edges, forest tracks',
    locationLabel: 'Southwest Estonian sandy areas',
    county: 'Pärnu County',
  },
  puidumesilane: {
    name: 'Violet carpenter bee',
    tagline: 'A large black bee that bores its nest into old wood.',
    summary:
      'One of Estonia’s largest bees, nesting in old trees and wooden buildings.',
    about: [
      'The violet carpenter bee is a large bee with a dark, metallic sheen. The female bores tunnels into dry wood, where she builds a nest and raises her young.',
      'Adults feed on nectar and pollen. The species is tied to old gardens, wooden buildings and dry trees, all of which are becoming scarcer in the Estonian landscape.',
    ],
    why: 'The loss of old trees and wooden buildings, renovation and a shortage of nesting sites threaten the species. The violet carpenter bee is vulnerable in Estonia.',
    help: [
      'Leave a dead tree or an old wooden building in your garden if it is safe.',
      'Do not seal every hole and crevice where a bee could nest.',
      'Grow flowers that provide nectar and pollen.',
    ],
    fact: 'The violet carpenter bee is one of Estonia’s largest bees and may use the same tree for nesting for several years.',
    active: 'May–August',
    food: 'Nectar and pollen',
    habitat: 'Old gardens, wooden buildings, dry trees',
    locationLabel: 'Lääne County’s old gardens',
    county: 'Saaremaa',
  },
  ristikukimalane: {
    name: 'Great yellow bumblebee',
    tagline: 'A large bumblebee that loves clover flowers.',
    summary:
      'A large yellow-and-black bumblebee whose life is closely tied to clover and grasslands.',
    about: [
      'The great yellow bumblebee is a large, strong bumblebee that feeds mainly on clover flowers. The queen builds a nest on the ground in spring, in old grass tussocks or mouse holes.',
      'The species is an important pollinator of clover. Its abundance depends on flower-rich grasslands, clover fields and suitable nesting places.',
    ],
    why: 'The decline of clover fields, overgrowth of grasslands and pesticides are the main threats. The species is endangered in Estonia.',
    help: [
      'Keep grasslands flower-rich and let clover bloom.',
      'Do not spray insecticides on flowering fields.',
      'Leave wild grassland and nesting places at the edge of your garden.',
    ],
    fact: 'The great yellow bumblebee is one of the best clover pollinators — without it, many clover seeds are smaller.',
    active: 'May–September',
    food: 'Clover flowers, nectar and pollen',
    habitat: 'Grasslands, clover fields, meadows',
    locationLabel: 'Lääne County clover fields',
    county: 'Lääne County',
  },
};

export function hasEnglishSpecies(id: string) {
  return Boolean(EN[id]);
}

export function localizeSpecies(language: 'et' | 'en', species: Species): Species {
  if (language === 'et') return species;
  const english = EN[species.id];
  if (!english) return species;
  return {
    ...species,
    name: english.name,
    tagline: english.tagline,
    summary: english.summary,
    about: [...english.about],
    why: english.why,
    help: [...english.help],
    fact: english.fact,
    active: english.active,
    food: english.food,
    habitat: english.habitat,
    group: species.group === 'Mardikalised' ? 'Beetles'
      : species.group === 'Liblikad' ? 'Butterflies'
      : species.group === 'Kiililised' ? 'Dragonflies'
      : species.group === 'Kiletiivalised' ? 'Bees and relatives'
      : species.group,
    habitatGroup: species.habitatGroup,
    location: {
      ...species.location,
      label: english.locationLabel,
      county: english.county,
      note: SIGHTING_NOTE,
    },
    statusLabel: species.status === 'CR' ? 'Critically endangered'
      : species.status === 'EN' ? 'Endangered'
      : species.status === 'VU' ? 'Vulnerable'
      : 'Least concern',
  };
}
