import type { ImageSourcePropType } from 'react-native';

/**
 * Hand-drawn species illustrations. Keys match the field-journal species ids.
 * `soo-tahniksinitiib` intentionally has no key and keeps its vector artwork.
 */
export const SPECIES_IMAGES: Record<string, ImageSourcePropType> = {
  eremiitpornikas: require('../../assets/species/eremiitpornikas.png'),
  'vaike-punalamesklane': require('../../assets/species/vaike-punalamesklane.png'),
  'nomme-tahniksinitiib': require('../../assets/species/nomme-tahniksinitiib.png'),
  'suur-kuldtiib': require('../../assets/species/suur-kuldtiib.png'),
  'mustlaik-apollo': require('../../assets/species/mustlaik-apollo.png'),
  'rohe-vesihobu': require('../../assets/species/rohe-vesihobu.png'),
  mannisinelane: require('../../assets/species/mannisinelane.png'),
  paasusaba: require('../../assets/species/paasusaba.png'),
  'pohja-kannikesetapik': require('../../assets/species/pohja-kannikesetapik.png'),
  'pollu-liivikas': require('../../assets/species/pollu-liivikas.png'),
  puidumesilane: require('../../assets/species/puidumesilane.png'),
  ristikukimalane: require('../../assets/species/ristikukimalane.png'),
};
