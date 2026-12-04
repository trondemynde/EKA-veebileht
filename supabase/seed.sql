-- Seed data for the optional Supabase/Postgres deployment.
-- Generated from src/data/species.ts. Keep in sync when adding insects.

insert into public.insects
  (id, code, number, name_et, name_latin, description, fact, taxon_group,
   red_list_status, habitat, location_label, location_county,
   location_lat, location_lng, radius_km, image_url, audio_url)
values
  ('eremiitpornikas', 'MUMM-01', '01', 'Eremiitpõrnikas', 'Osmoderma barnabita', 'Eremiitpõrnikas on Eesti üks suurimaid mardikaid, kes veedab suurema osa elust vanade õõnsate lehtpuude sees.', 'Valmik elab vaid mõne nädala, kuid vastne võib puuõõnsuses veeta kolm kuni neli aastat.', 'Mardikalised', 'CR', 'Vanad õõnsad lehtpuud, puisniidud, põlismetsad', 'Saaremaa vanad pargid', 'Saaremaa', 58.42, 22.55, 24, null, null),
  ('vaike-punalamesklane', 'MUMM-02', '02', 'Väike-punalamesklane', 'Cucujus cinnaberinus', 'Lame ja erepunane mardikas, kelle salajane elu kulgeb vanade haavapuude koore all.', 'Punalamesklane on metsa tervise indikaator: tema olemasolu näitab, et metsas on piisavalt suurt ja püsimajäänud lamapuitu.', 'Mardikalised', 'EN', 'Vanad haavikud, surevad haavad, põlismetsad', 'Alutaguse metsad', 'Ida-Virumaa', 59.15, 27.45, 22, null, null),
  ('nomme-tahniksinitiib', 'MUMM-03', '03', 'Nõmme-tähniksinitiib', 'Phengaris arion', 'Sinine liblikas, kelle röövik veedab suurema osa elust sipelgapesas ja kelle saatus on seotud nõmmede käekäiguga.', 'Röövik veedab sipelgapesas mitu kuud, matkides sipelgavastse lõhna ja häält — see on üks looduse peenemaid pettusi.', 'Liblikad', 'EN', 'Kuivad nõmmed, liivased niidud, tüümiani kasvukohad', 'Saaremaa nõmmed', 'Saaremaa', 58.3, 21.95, 18, null, null),
  ('soo-tahniksinitiib', 'MUMM-04', '04', 'Soo-tähniksinitiib', 'Phengaris alcon', 'Suur sinine liblikas, kelle elu on seotud soo-südamerohu ja sipelgapesadega — ja mida Eestis on järel vaid vähestes soodes.', 'Soo-tähniksinitiib võib veeta sipelgapesas peaaegu aasta — ja kogu Eesti populatsioon sõltub vaid mõnest allesjäänud soost.', 'Liblikad', 'CR', 'Sood, sooservad, niisked soostunud niidud', 'Soomaa sooservad', 'Viljandimaa', 58.44, 25.1, 20, null, null),
  ('suur-kuldtiib', 'MUMM-05', '05', 'Suur-kuldtiib', 'Lycaena dispar', 'Ereoranž liblikas, kes lendab jõeluhtadel ja niisketel niitudel, kus kasvab tema rööviku toidutaim.', 'Isane on ere oranž, emane tuhmim ja suurem — seda erinevust märkavad sageli vaid kogenud vaatlejad.', 'Liblikad', 'VU', 'Niisked niidud, jõeluhad, järvekaldad', 'Emajõe luht', 'Tartumaa', 58.36, 26.75, 16, null, null),
  ('mustlaik-apollo', 'MUMM-06', '06', 'Mustlaik-apollo', 'Parnassius mnemosyne', 'Kreemvalge, mustade laikude ja punaste silmalaikudega liblikas, kes lendab kevadistes puisniitides ja metsaservades.', 'Mustlaik-apollo on üks väheseid Eesti liblikaid, kelle tiibade muster on nii selge, et teda ei aja segamini ühegi teise liigiga.', 'Liblikad', 'VU', 'Puisniidud, metsaservad, poolavatud metsad', 'Lahemaa puisniidud', 'Lääne-Virumaa', 59.5, 25.9, 18, null, null),
  ('rohe-vesihobu', 'MUMM-07', '07', 'Rohe-vesihobu', 'Ophiogomphus cecilia', 'Smaragdselt rohelise rinnaga vesihobu, kelle vastne elab aastaid liivase jõepõhja sees.', 'Vastne elab jõepõhjas mitu aastat ja hingab kõhulõpustega — vee all veedab ta suurema osa elust.', 'Kiililised', 'VU', 'Puhtad liivase või kruusase põhjaga jõed ja ojad', 'Põhja-Eesti jõed', 'Harjumaa', 59.46, 24.85, 12, null, null),
  ('mannisinelane', 'MUMM-08', '08', 'Männisinelane', 'Boros schneideri', 'Lame, tumedate triipudega mardikas, kes elab põlenud ja päikeseliste männitüvede koore all.', 'Männisinelane on justkui metsa mälestus: tema elupaigad tekivad sageli seal, kus mets on hiljuti põlenud või murdunud.', 'Mardikalised', 'VU', 'Vanad männikud, põlengualad, surnud männid', 'Põhja-Kõrvemaa männikud', 'Harjumaa', 59.37, 25.68, 18, null, null)
on conflict (id) do update set
  code = excluded.code,
  number = excluded.number,
  name_et = excluded.name_et,
  name_latin = excluded.name_latin,
  description = excluded.description,
  fact = excluded.fact,
  taxon_group = excluded.taxon_group,
  red_list_status = excluded.red_list_status,
  habitat = excluded.habitat,
  location_label = excluded.location_label,
  location_county = excluded.location_county,
  location_lat = excluded.location_lat,
  location_lng = excluded.location_lng,
  radius_km = excluded.radius_km;
