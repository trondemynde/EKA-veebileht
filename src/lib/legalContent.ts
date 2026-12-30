import type { Locale } from '../i18n';

export type LegalDocumentKind = 'privacy' | 'terms';

export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
};

export type LegalPage = {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
};

export const LEGAL_CONTROLLER = 'Ronan Soot';
export const LEGAL_CONTACT_EMAIL = 'support@kuhukadusidmummud.site';
export const LEGAL_WEBSITE = 'www.kuhukadusidmummud.site';
export const LEGAL_UPDATED = '30 December 2026';

const privacyEn: LegalPage = {
  title: 'Privacy Policy',
  updated: `Last updated: ${LEGAL_UPDATED}`,
  intro:
    'This policy explains what personal data “Where did the bugs go?” processes, why we do it and what rights you have.',
  sections: [
    {
      heading: 'Data controller and contact',
      paragraphs: [
        `The data controller for the app and website ${LEGAL_WEBSITE} is ${LEGAL_CONTROLLER} (Estonia).`,
        `For any privacy or data-protection question, contact us at ${LEGAL_CONTACT_EMAIL}.`,
      ],
    },
    {
      heading: 'Data we process',
      bullets: [
        'Account data: your name, email address, Supabase user ID, password hash (we cannot see your password), account creation time and role (user, demo or admin).',
        'Collection history: the scanned species code, scan time and source (QR, manual, demo or game).',
        'Bug Snack Bar progress: crumbs, serves, upgrades, recipes, mystery state, field-VIP links and sound preference, stored in the game_saves table.',
        'Technical data: IP address, browser or device user agent, request and authentication event times, and logs that Supabase and Vercel need for security, troubleshooting and rate limiting.',
        'Email data: your email address and the status of confirmation or password-reset emails we send about your account.',
        'CAPTCHA data: when you sign in, sign up or reset a password, hCaptcha processes browser and device signals to tell people apart from bots.',
      ],
      paragraphs: [
        'We do not intentionally ask for or collect special-category personal data.',
      ],
    },
    {
      heading: 'Camera, location and device data',
      bullets: [
        'The camera opens only when you scan a sticker. The image is processed on your device and is not sent to us.',
        'Location is requested only when you tap “Find me”. Precise coordinates stay in memory for that map session and are not saved to our database or local storage. The map shows generalised sighting areas only.',
      ],
    },
    {
      heading: 'Why we process data and our legal bases',
      bullets: [
        'To perform our contract with you (GDPR Art. 6(1)(b)): creating and signing in to your account, keeping your collection and game progress, and delivering the transactional emails you request.',
        'For our legitimate interests (Art. 6(1)(f)): keeping the service secure, preventing abuse and attacks, operating CAPTCHA and rate limits, logging and maintaining technical reliability.',
        'To comply with legal obligations (Art. 6(1)(c)), where the law requires it.',
        'With your consent (Art. 6(1)(a)) only where we ask for it separately. We do not currently rely on consent for any processing.',
      ],
    },
    {
      heading: 'Recipients and international transfers',
      paragraphs: [
        'We do not sell your personal data or use it for advertising. We use the following service providers to run the app:',
        'Our main database and authentication service is provided by Supabase in the EU (eu-west-1, Ireland). Some providers may process data outside the EU/EEA under their own data-protection terms and appropriate safeguards.',
      ],
      bullets: [
        'Supabase — account authentication and the Postgres database.',
        'Vercel — hosting and delivery of the web app; technical access logs.',
        'Resend — delivery of confirmation, password-reset and other transactional email about your account.',
        'hCaptcha (Intuition Machines, Inc.) — CAPTCHA challenges that prevent automated abuse; hCaptcha’s own privacy terms apply to its processing.',
        'Courts, regulators or other authorities where the law requires disclosure.',
      ],
    },
    {
      heading: 'Retention',
      bullets: [
        'Account, collection and game progress: kept until you delete your account. We do not delete accounts automatically for inactivity.',
        'Account deletion: deleting your account immediately removes your authentication account, profile, scans and game save. Copies may remain in backups until the backup retention cycle ends; they are used only for disaster recovery.',
        'Service-provider logs such as IP address, user agent and authentication events are kept for the provider’s limited log-retention and security periods.',
        'Email delivery logs may be retained by Resend for the period described in its privacy terms.',
        'We may retain necessary data for longer where the law requires it.',
      ],
    },
    {
      heading: 'Your rights and account deletion',
      paragraphs: [
        'You have the right to access your personal data and to ask us to correct, delete or restrict it, to receive a portable copy, and to object to processing. Where processing relies on consent, you can withdraw it at any time. Contact us by email; we may need to verify your identity.',
      ],
      bullets: [
        'You can delete your account yourself in Profile → Delete account. This deletes your account, collection and game progress.',
        'The shared demo account is public to testers and cannot be deleted this way.',
        'You may lodge a complaint with the Estonian Data Protection Inspectorate (www.aki.ee) if you believe your data is being processed unlawfully.',
      ],
    },
    {
      heading: 'Email, SPF/DKIM and analytics',
      paragraphs: [
        'Transactional emails such as confirmation and password-reset messages are delivered by Resend from our domain. Our sending domain publishes SPF and DKIM records in DNS so that receiving mail servers can verify messages. SPF does not give us access to your inbox. We do not send marketing emails.',
        'We currently use no analytics, advertising or cross-site tracking tools, and we do not sell data. Our hosting and security providers may keep the technical logs described above.',
      ],
    },
    {
      heading: 'Cookies and local storage',
      paragraphs: [
        'We do not use advertising or analytics cookies. The app uses device storage for your sign-in session, language preference and any local demo data. Guest-view data is held only in memory and disappears when the page closes.',
        'If we add analytics or non-essential cookies later, we will update this policy and ask for consent where required.',
      ],
    },
    {
      heading: 'Children, security and changes',
      paragraphs: [
        'The service is not intended for children under 13. If you believe a child has created an account, contact us and we will help delete it.',
        'We use Supabase authentication, HTTPS, row-level security and provider security measures. No system is completely secure; keep your password and device safe.',
        'We may update this policy when the service or the legal situation changes. We will update the date and notify you in the app about material changes.',
      ],
    },
  ],
};

const privacyEt: LegalPage = {
  title: 'Privaatsuspoliitika',
  updated: `Viimati uuendatud: 30. detsember 2026`,
  intro:
    'See poliitika selgitab, milliseid isikuandmeid „Kuhu kadusid mummud?“ töötleb, miks me seda teeme ja millised on sinu õigused.',
  sections: [
    {
      heading: 'Vastutav töötleja ja kontakt',
      paragraphs: [
        `Rakenduse ja veebilehe ${LEGAL_WEBSITE} eest vastutav töötleja on ${LEGAL_CONTROLLER} (Eesti).`,
        `Andmekaitse küsimustes kirjuta meile: ${LEGAL_CONTACT_EMAIL}.`,
      ],
    },
    {
      heading: 'Milliseid andmeid me töötleme',
      bullets: [
        'Konto andmed: nimi, e-posti aadress, Supabase’i kasutaja ID, parooli räsi (me ei näe sinu parooli), konto loomise aeg ja roll (kasutaja, demo või admin).',
        'Kogu ajalugu: skaneeritud liigi kood, skaneerimise aeg ja allikas (QR, käsitsi, demo või mäng).',
        'Bug Snack Baari edenemine: purud, serveerimised, täiustused, retseptid, müsteeriumi olek, välipäeviku VIPide viited ja heliseade; need salvestatakse game_saves tabelisse.',
        'Tehnilised andmed: IP-aadress, brauseri või seadme kasutajaagent, päringute ja autentimissündmuste ajad ning logid, mida Supabase ja Vercel vajavad turvalisuseks, tõrkeotsinguks ja piiramiseks.',
        'E-posti andmed: sinu e-posti aadress ja konto kohta saadetud kinnitus- või parooli lähtestamise kirjade olek.',
        'CAPTCHA andmed: kui logid sisse, lood konto või lähtestad parooli, töötleb hCaptcha brauseri ja seadme signaale, et eristada inimesi botidest.',
      ],
      paragraphs: [
        'Me ei küsi ega kogu meelega eriliiki isikuandmeid.',
      ],
    },
    {
      heading: 'Kaamera-, asukoha- ja seadmeandmed',
      bullets: [
        'Kaamera avaneb ainult siis, kui skaneerid kleepsu. Pilti töödeldakse sinu seadmes ega saadeta meile.',
        'Asukoht küsitakse ainult siis, kui vajutad „Leia mind“. Täpne asukoht püsib ainult selle kaardivaate mälus ega salvestu meie andmebaasi ega seadmesse. Kaardil kuvatakse ainult üldistatud leiualasid.',
      ],
    },
    {
      heading: 'Miks me andmeid töötleme ja õiguslikud alused',
      bullets: [
        'Lepingu täitmiseks (GDPR art 6(1)(b)): konto loomine ja sisselogimine, kogu ja mängu edenemise hoidmine ning sinu küsitud tehinguliste e-kirjade saatmine.',
        'Meie õigustatud huvi tõttu (art 6(1)(f)): teenuse turvalisus, kuritarvituste ja rünnete tõkestamine, CAPTCHA ja piiramiste haldamine, logimine ning tehniline töökindlus.',
        'Juriidilise kohustuse täitmiseks (art 6(1)(c)), kui seadus seda nõuab.',
        'Sinu nõusoleku alusel (art 6(1)(a)) ainult siis, kui küsime seda eraldi. Praegu ei põhine ükski meie töötlemine nõusolekul.',
      ],
    },
    {
      heading: 'Vastuvõtjad ja rahvusvahelised edastused',
      paragraphs: [
        'Me ei müü sinu isikuandmeid ega kasuta neid reklaamiks. Rakenduse tööks kasutame järgmisi teenuseosutajaid:',
        'Meie peamine andmebaas ja autentimisteenus on Supabase’i poolt ELis (eu-west-1, Iirimaa). Osa teenuseosutajaid võib töödelda andmeid väljaspool ELi/EEAd vastavalt oma andmekaitsetingimustele ja asjakohastele kaitsemeetmetele.',
      ],
      bullets: [
        'Supabase — konto autentimine ja Postgres-andmebaas.',
        'Vercel — veebirakenduse majutamine ja kohaletoimetamine; tehnilised juurdepääsulogid.',
        'Resend — kinnitus-, parooli lähtestamise ja muu sinu kontoga seotud tehingulise e-posti kohaletoimetamine.',
        'hCaptcha (Intuition Machines, Inc.) — CAPTCHA-väljakud, mis tõkestavad automatiseeritud kuritarvitust; selle töötlemisele kehtivad hCaptcha enda privaatsustingimused.',
        'Kohtud, järelevalveasutused või muud asutused, kui seadus nõuab andmete avaldamist.',
      ],
    },
    {
      heading: 'Säilitamine',
      bullets: [
        'Konto, kogu ja mängu edenemine: säilitatakse kuni konto kustutamiseni. Me ei kustuta kontosid automaatselt mittaktiivsuse tõttu.',
        'Konto kustutamine: kustutamine eemaldab kohe sinu autentimiskonto, profiili, skaneerimised ja mängu salvestuse. Varukoopiates võivad koopiad püsida kuni varukoopiate säilitustsükli lõpuni; neid kasutatakse ainult tõrgetest taastumiseks.',
        'Teenuseosutajate logid (nt IP-aadress, kasutajaagent ja autentimissündmused) säilitatakse teenuseosutaja lühikese logi- ja turvasäilitusaja jooksul.',
        'E-posti kohaletoimetamise logisid võib Resend säilitada oma privaatsustingimustes kirjeldatud aja jooksul.',
        'Seadusest tuleneva kohustuse korral võime vajalikke andmeid säilitada kauem.',
      ],
    },
    {
      heading: 'Sinu õigused ja konto kustutamine',
      paragraphs: [
        'Sul on õigus saada ligipääsu oma isikuandmetele, paluda nende parandamist, kustutamist või töötlemise piiramist, saada oma andmetest koopia ning esitada töötlemisele vastuväide. Kui töötlemine põhineb nõusolekul, võid selle igal ajal tagasi võtta. Kirjuta meile e-posti teel; me võime paluda identiteedi kinnitamist.',
      ],
      bullets: [
        'Sa saad oma konto ise kustutada: Profiil → Kustuta konto. See kustutab konto, kogu ja mängu edenemise.',
        'Ühine demokonto on testijatele avalik ega ole sel viisil kustutatav.',
        'Kui arvad, et sinu andmeid töödeldakse õigusvastaselt, võid esitada kaebuse Eesti Andmekaitse Inspektsioonile (www.aki.ee).',
      ],
    },
    {
      heading: 'E-post, SPF/DKIM ja analüütika',
      paragraphs: [
        'Kinnitus- ja parooli lähtestamise kirju ning muid sinu kontoga seotud tehingulisi e-kirju saadab Resend meie domeenilt. Meie saatja domeen avaldab DNS-is SPF- ja DKIM-kirjeid, et saajate e-posti serverid saaksid kirjade päritolu kontrollida. SPF ei anna meile ligipääsu sinu postkastile. Me ei saada turunduskirju.',
        'Me ei kasuta praegu analüütika-, reklaami- ega veebilehti ületava jälgimise tööriistu ega müü andmeid. Meie majutaja ja turvapakkujad võivad säilitada ülalkirjeldatud tehnilisi logisid.',
      ],
    },
    {
      heading: 'Küpsised ja seadme salvestus',
      paragraphs: [
        'Me ei kasuta reklaami- ega analüütikaküpsiseid. Rakendus kasutab seadme salvestusruumi sisselogimise sessiooni, keelevaliku ja võimaliku kohaliku demoandmestiku jaoks. Külalisvaate andmed on ainult mälus ja kaovad lehe sulgemisel.',
        'Kui lisame tulevikus analüütika või mittevajalikud küpsised, uuendame seda poliitikat ja küsime vajadusel nõusolekut.',
      ],
    },
    {
      heading: 'Lapsed, turvalisus ja muudatused',
      paragraphs: [
        'Rakendus ei ole mõeldud alla 13-aastastele lastele. Kui arvad, et laps on loonud konto, võta meiega ühendust ja aitame selle kustutada.',
        'Kasutame Supabase’i autentimist, HTTPS-i, rea-tasandi turvalisust (RLS) ja teenuseosutajate turvameetmeid. Ükski süsteem ei ole täielikult turvaline; hoia oma parool ja seade turvaliselt.',
        'Me võime seda poliitikat uuendada, kui teenus või õiguslik olukord muutub. Uuendame kuupäeva ja teavitame olulistest muudatustest rakenduses.',
      ],
    },
  ],
};

const termsEn: LegalPage = {
  title: 'Terms of Use',
  updated: `Last updated: ${LEGAL_UPDATED}`,
  intro:
    'These Terms govern your use of the “Where did the bugs go?” website and app. By using the service, you agree to them. If you do not agree, please do not use it.',
  sections: [
    {
      heading: 'Who provides the service',
      paragraphs: [
        `The service at ${LEGAL_WEBSITE} is operated by ${LEGAL_CONTROLLER} (Estonia). You can contact us at ${LEGAL_CONTACT_EMAIL}.`,
        'The service is a free educational and entertainment app: an Estonian insect sticker collection, a field journal and the Bug Snack Bar game.',
      ],
    },
    {
      heading: 'Age, accounts and shared demo access',
      bullets: [
        'You must be at least 13 years old. If you are under 18, use the service with the permission of a parent or guardian.',
        'Give a valid email address and keep your password secure. You are responsible for activity under your account.',
        'The shared demo account is public to testers. Do not put personal or confidential information in it.',
        'We do not sell account upgrades or subscriptions and the service is provided free of charge.',
      ],
    },
    {
      heading: 'Acceptable use',
      bullets: [
        'Do not attempt to access, change or delete another person’s account, scans or game data.',
        'Do not bypass authentication, row-level security, CAPTCHA or rate limits, and do not use bots or automated requests to abuse the service.',
        'Do not interfere with the operation or security of the service.',
        'We may suspend or end access if you materially breach these Terms.',
      ],
    },
    {
      heading: 'Content and accuracy',
      paragraphs: [
        'The species descriptions, red-list statuses, fun facts and other nature information are general information, not professional advice. Species information can change and may contain mistakes.',
        'We may correct or change the content. The app design, illustrations and text are protected by intellectual-property rights; you may use the service for personal, non-commercial purposes.',
      ],
    },
    {
      heading: 'Bug Snack Bar and saving',
      bullets: [
        'Crumbs, upgrades and recipes are virtual game items with no cash value and cannot be transferred or exchanged.',
        'Signed-in Supabase accounts save their bar progress to the cloud. Guest view is memory-only and local demo data stays on the device.',
        'We do not guarantee that every save will always be recoverable. If two devices play at the same time, the latest save wins.',
      ],
    },
    {
      heading: 'Availability and liability',
      paragraphs: [
        'The service is provided “as is” and “as available”. We may change, suspend or discontinue all or part of it, and we do not guarantee uninterrupted availability.',
        'To the extent permitted by applicable law, we are not liable for indirect or consequential loss, loss of profit, or loss of data or game progress. Nothing in these Terms limits liability for intent or gross negligence, or your mandatory consumer rights.',
      ],
    },
    {
      heading: 'Ending use and disputes',
      paragraphs: [
        'You can stop using the service at any time and delete your account in Profile → Delete account (the shared demo account is the exception). We may suspend or terminate access for a serious breach of these Terms.',
        'These Terms are governed by the laws of Estonia. Disputes are handled by the courts of Estonia, unless mandatory consumer-protection law gives you another jurisdiction. Contact us first so we can try to resolve the issue.',
      ],
    },
  ],
};

const termsEt: LegalPage = {
  title: 'Kasutustingimused',
  updated: `Viimati uuendatud: 30. detsember 2026`,
  intro:
    'Need tingimused kehtivad veebilehe ja rakenduse „Kuhu kadusid mummud?“ kasutamisele. Rakendust kasutades nõustud nendega. Kui sa nendega ei nõustu, palun ära kasuta teenust.',
  sections: [
    {
      heading: 'Kes teenust pakub',
      paragraphs: [
        `Teenuse ${LEGAL_WEBSITE} eest vastutab ${LEGAL_CONTROLLER} (Eesti). Meiega saab ühendust võtta aadressil ${LEGAL_CONTACT_EMAIL}.`,
        'Teenus on tasuta hariduslik ja meelelahutuslik rakendus: Eesti putukate kleepsukogu, välipäevik ja Bug Snack Baari mäng.',
      ],
    },
    {
      heading: 'Vanus, konto ja ühine demokonto',
      bullets: [
        'Pead olema vähemalt 13-aastane. Kui oled alla 18-aastane, kasuta teenust vanema või eestkostja loal.',
        'Sisesta korrektne e-posti aadress ja hoia oma parool turvaliselt. Vastutad oma kontoga tehtud tegevuse eest.',
        'Ühine demokonto on testijatele avalik. Ära sisesta sinna isikuandmeid ega muud konfidentsiaalset teavet.',
        'Me ei müü kontotäiendusi ega kuutellimusi ning teenus on tasuta.',
      ],
    },
    {
      heading: 'Lubatud kasutus',
      bullets: [
        'Ära püüa teise inimese kontole, skaneerimistele või mänguandmetele ligi pääseda ega neid muuta või kustutada.',
        'Ära möödu autentimisest, rea-tasandi turvalisusest, CAPTCHA-st ega piiramistest ning ära kasuta teenuse kuritarvitamiseks botte või automatiseeritud päringuid.',
        'Ära häiri teenuse tööd ega turvalisust.',
        'Kui rikud oluliselt neid tingimusi, võime sinu juurdepääsu peatada või lõpetada.',
      ],
    },
    {
      heading: 'Sisu ja täpsus',
      paragraphs: [
        'Liigikirjeldused, punase nimestiku staatused, põnevad faktid ja muu loodusteave on üldinformatiivsed, mitte professionaalne nõu. Liigiteave võib muutuda ja sisaldada vigu.',
        'Võime sisu parandada või muuta. Rakenduse disain, illustratsioonid ja tekst on kaitstud intellektuaalomandi õigustega; võid teenust kasutada isiklikel ja mitteärilistel eesmärkidel.',
      ],
    },
    {
      heading: 'Bug Snack Bar ja salvestamine',
      bullets: [
        'Purud, täiustused ja retseptid on virtuaalsed mänguesemed, millel puudub rahaline väärtus; neid ei saa üle anda ega vahetada.',
        'Supabase’i kontole sisse logides salvestub baari edenemine pilve. Külalisvaade on ainult mälus ja kohaliku demo andmed jäävad seadmesse.',
        'Me ei taga, et iga salvestus on alati taastatav. Kui kaks seadet mängivad korraga, kehtib viimane salvestus.',
      ],
    },
    {
      heading: 'Kättesaadavus ja vastutus',
      paragraphs: [
        'Teenust pakutakse „nii nagu on“ ja „nii nagu saadaval“. Võime kogu teenust või selle osa muuta, peatada või lõpetada ega taga katkematut kättesaadavust.',
        'Kohaldatava seaduse lubatud ulatuses ei vastuta me kaudse või järgneva kahju, saamata jäänud tulu ega andmete või mängu edenemise kaotuse eest. Miski ei piira vastutust tahtliku teo või raske hooletuse eest ega sinu kohustuslikke tarbijate õigusi.',
      ],
    },
    {
      heading: 'Kasutamise lõpetamine ja vaidlused',
      paragraphs: [
        'Võid teenuse kasutamise igal ajal lõpetada ja konto kustutada: Profiil → Kustuta konto (ühine demokonto on erand). Olulise rikkumise korral võime sinu juurdepääsu peatada või lõpetada.',
        'Nendele tingimustele kohaldatakse Eesti õigust. Vaidlusi lahendavad Eesti kohtud, kui kohustuslik tarbijakaitseõigus ei anna sulle teistsugust pädevust. Palun võta meiega enne ühendust, et proovida olukorda lahendada.',
      ],
    },
  ],
};

export function getLegalPage(
  document: LegalDocumentKind,
  locale: Locale
): LegalPage {
  if (document === 'privacy') return locale === 'et' ? privacyEt : privacyEn;
  return locale === 'et' ? termsEt : termsEn;
}
