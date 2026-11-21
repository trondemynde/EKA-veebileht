import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Camera,
  ExternalLink,
  Fingerprint,
  Leaf,
  MapPin,
  ShieldCheck,
  Sparkles,
  Sticker,
} from 'lucide-react';
import { species } from '../data/species';
import { StatusBadge } from '../components/UI';
import { SpeciesArt } from '../components/SpeciesArt';

export function InfoPage() {
  return (
    <div className="page info-page">
      <section className="page-hero page-hero--info">
        <div className="shell">
          <div className="page-hero__top">
            <span className="section-kicker">Info</span>
            <span className="page-hero__index">06 / 06</span>
          </div>
          <div className="info-hero">
            <div>
              <h1>
                Väike kleeps.
                <br />
                <em>Suur lugu.</em>
              </h1>
              <p>
                KLEEPS on katse teha looduskaitse käegakatsutavaks. Kaheksa Eesti
                punase nimestiku putukat, kaheksa QR-koodi ja üks taskusuurune
                kogumisalbum.
              </p>
            </div>
            <div className="info-hero__art" aria-hidden="true">
              <div className="info-hero__pile">
                <span style={{ background: species[5].paper }}>
                  <SpeciesArt id={species[5].id} />
                </span>
                <span style={{ background: species[2].paper }}>
                  <SpeciesArt id={species[2].id} />
                </span>
                <span style={{ background: species[6].paper }}>
                  <SpeciesArt id={species[6].id} />
                </span>
              </div>
              <span className="info-hero__caption">8 liiki · 3 kategooriat · 1 album</span>
            </div>
          </div>
        </div>
      </section>

      <section className="shell section info-intro">
        <div className="info-index">
          <span className="section-kicker">Sisukord</span>
          <Link to="/info#idee">01 · Idee</Link>
          <Link to="/info#andmed">02 · Andmed</Link>
          <Link to="/info#privaatsus">03 · Asukohad ja privaatsus</Link>
          <Link to="/info#demo">04 · Mis on demo?</Link>
          <Link to="/info#kkk">05 · Korduma kippuvad küsimused</Link>
        </div>
        <div className="info-body">
          <section id="idee" className="info-section">
            <div className="info-section__head">
              <span className="section-kicker">01 · Idee</span>
              <h2>Kuidas putukast saab kleeps?</h2>
            </div>
            <p className="info-lede">
              Punase nimestiku liigid on sageli nähtamatud. Neid ei kohta igapäevasel
              jalutuskäigul, neist ei räägita koolitunnis ja nende nimedki kõlavad
              võõralt. Kleeps muudab selle ära: temast saab ese, mida tahad puudutada,
              hoida ja koguda.
            </p>
            <p>
              Iga kleeps kannab ühe liigi illustratsiooni ja QR-koodi. Kood viib
              lehele, kus saab lugeda, miks liik on ohustatud, kus teda Eestis
              otsida ja mida saaks tema heaks teha. Skaneerimine lisab liigi
              digitaalsesse kogusse — nagu Pokémon, ainult et iga „püütud“ liik on
              päriselt olemas ja päriselt haavatav.
            </p>
            <div className="info-pillars">
              <div>
                <span>
                  <Sticker size={20} />
                </span>
                <h3>Füüsiline kleeps</h3>
                <p>
                  A4-lehele prinditav, kääre ja kleepimist armastav. Iga kleeps on
                  väike plakat ühe liigi eest.
                </p>
              </div>
              <div>
                <span>
                  <Camera size={20} />
                </span>
                <h3>QR-kood</h3>
                <p>
                  Kaamera skaneerib koodi ja avab liigi loo. Kui kaamera ei tööta,
                  saab koodi sisestada käsitsi.
                </p>
              </div>
              <div>
                <span>
                  <BookOpen size={20} />
                </span>
                <h3>Kogu</h3>
                <p>
                  Kogutud liigid, edenemine ja avastamata kleepsud ühes vaates.
                  Konto hoiab kogu alles.
                </p>
              </div>
              <div>
                <span>
                  <MapPin size={20} />
                </span>
                <h3>Kaart</h3>
                <p>
                  Üldistatud leiualad näitavad, kus liiki otsida — ilma täpseid
                  pesapaiku avaldamata.
                </p>
              </div>
            </div>
          </section>

          <section id="andmed" className="info-section">
            <div className="info-section__head">
              <span className="section-kicker">02 · Andmed</span>
              <h2>Kust see info pärineb?</h2>
            </div>
            <p>
              Liikide nimed, ohustatuse kategooriad ja looduskaitseline taust on
              võetud Eesti putukate punase nimestiku avalikest allikatest. See demo
              ei ole ametlik kaitsekorralduslik väljaanne, vaid õppeprojekt.
            </p>
            <div className="source-list">
              <a
                href="https://kliimaministeerium.ee/eesti-punane-nimestik"
                target="_blank"
                rel="noreferrer"
              >
                <span>
                  <strong>Eesti punane nimestik</strong>
                  <small>Kliimaministeerium · ametlik andmebaas ja kategooriad</small>
                </span>
                <ExternalLink size={16} />
              </a>
              <a
                href="https://elurikkus.ee"
                target="_blank"
                rel="noreferrer"
              >
                <span>
                  <strong>eElurikkus</strong>
                  <small>Liikide leiukohad ja loodusvaatlused Eestis</small>
                </span>
                <ExternalLink size={16} />
              </a>
              <a
                href="https://et.wikipedia.org/wiki/Eesti_putukate_punane_nimestik"
                target="_blank"
                rel="noreferrer"
              >
                <span>
                  <strong>Eesti putukate punane nimestik</strong>
                  <small>Vikipeedia ülevaade 2017–2019 seisuga</small>
                </span>
                <ExternalLink size={16} />
              </a>
            </div>
            <div className="data-table">
              <div className="data-table__head">
                <span>Liik</span>
                <span>Kategooria</span>
                <span>Rühm</span>
              </div>
              {species.map((item) => (
                <Link key={item.id} to={`/liik/${item.id}`} className="data-table__row">
                  <span>
                    <strong>{item.name}</strong>
                    <em>{item.latin}</em>
                  </span>
                  <StatusBadge status={item.status} />
                  <span>{item.group}</span>
                </Link>
              ))}
            </div>
            <p className="info-small">
              Kategooriad: CR — kriitilises seisundis, EN — väljasuremisohus, VU —
              ohualtid. Asukohad on demo mõttes üldistatud ega vasta teaduslikele
              leiukohtadele.
            </p>
          </section>

          <section id="privaatsus" className="info-section">
            <div className="info-section__head">
              <span className="section-kicker">03 · Asukohad ja privaatsus</span>
              <h2>Miks ei näita me täpseid asukohti?</h2>
            </div>
            <div className="privacy-grid">
              <div className="privacy-card">
                <span className="privacy-card__icon">
                  <MapPin size={20} />
                </span>
                <h3>Umbkaudne, mitte täpne</h3>
                <p>
                  Kaardil on maakond või üldistatud piirkond ja ring, mis näitab
                  võimalikku leiuala. See ei ole pesapaik ega punkt, kuhu minna.
                </p>
              </div>
              <div className="privacy-card">
                <span className="privacy-card__icon">
                  <ShieldCheck size={20} />
                </span>
                <h3>Asukoht jääb sinu seadmesse</h3>
                <p>
                  „Leia mind“ nupp küsib brauseri asukohta ainult siis, kui seda
                  vajutad. Asukohta ei saadeta serverisse ega salvestata.
                </p>
              </div>
              <div className="privacy-card">
                <span className="privacy-card__icon">
                  <Fingerprint size={20} />
                </span>
                <h3>Minimaalne jälg</h3>
                <p>
                  Demol ei ole analüütikat, küpsiseid ega jälgimisskripte. Kogu ja
                  konto on brauseri localStorage'is.
                </p>
              </div>
            </div>
            <div className="info-callout">
              <Leaf size={18} />
              <p>
                Haruldase liigi täpne asukoht on tundlik info. Kui leiad looduses
                kaitsealuse putuka, ära püüa ega häiri teda. Teata leiust
                eElurikkuse kaudu.
              </p>
            </div>
          </section>

          <section id="demo" className="info-section">
            <div className="info-section__head">
              <span className="section-kicker">04 · Demo</span>
              <h2>Mis on selles projektis päris?</h2>
            </div>
            <p>
              KLEEPS on kiiresti käivitatav demorakendus. Kõik põhifunktsioonid
              töötavad brauseris: kaamera-QR-skanner, kogu, kaart, kleepsuleht ja
              lokaalne konto. Päris toote jaoks oleks vaja serveripoolset
              autentimist, andmebaasi ja sisutoimetust.
            </p>
            <div className="demo-facts">
              <div>
                <span>Päris</span>
                <p>Kaheksa liigi illustratsioonid, tekstid, QR-koodid ja skanner.</p>
              </div>
              <div>
                <span>Demo</span>
                <p>
                  Konto ja kogu lokaalses brauseris. Asukohad üldistatud. Andmed ei
                  ole ametlik kaitsekorralduslik info.
                </p>
              </div>
              <div>
                <span>Deploy</span>
                <p>
                  Staatiline Vite'i build. Sobib Netlify, Verceli või GitHub Pagesi
                  peale ilma serverita.
                </p>
              </div>
            </div>
            <div className="info-cta">
              <Sparkles size={22} />
              <div>
                <strong>Kõige parem viis demot näha?</strong>
                <p>Skaneeri kleeps või proovi mõnda kaheksast demodest.</p>
              </div>
              <Link to="/skaneeri" className="btn btn--primary btn--small">
                Ava skanner <ArrowRight size={16} />
              </Link>
            </div>
          </section>

          <section id="kkk" className="info-section">
            <div className="info-section__head">
              <span className="section-kicker">05 · KKK</span>
              <h2>Korduma kippuvad küsimused</h2>
            </div>
            <div className="faq">
              <details>
                <summary>Kas see on ametlik Eesti punase nimestiku rakendus?</summary>
                <p>
                  Ei. See on EKA kursuse jaoks loodud demoprojekt, mis kasutab
                  avalikke andmeid ja originaalillustratsioone. Ametliku info jaoks
                  vaata Kliimaministeeriumi punase nimestiku lehte.
                </p>
              </details>
              <details>
                <summary>Kas ma võin kleepsulehe välja printida?</summary>
                <p>
                  Jah. Kleepsuleht on mõeldud A4-formaadis printimiseks. Enne
                  printimist kontrolli, et QR-koodide aadress oleks avalik ja
                  telefonist avatav.
                </p>
              </details>
              <details>
                <summary>Mida teha, kui leian mõne nendest putukatest?</summary>
                <p>
                  Vaata, ära püüa, ära häiri. Kui soovid leiust teada anda, tee
                  pilt ja sisesta vaatlus eElurikkuse keskkonda. Täpse asukoha
                  avaldamine võib liiki kahjustada.
                </p>
              </details>
              <details>
                <summary>Miks on mõned liigid kogus lukus?</summary>
                <p>
                  Kõik liigid on avatud ja loetavad. „Kogumata“ staatus tähendab
                  ainult seda, et sa ei ole seda kleepsu veel skaneerinud ega
                  kogusse lisanud. Kogu täitmine on mäng, mitte juurdepääsupiirang.
                </p>
              </details>
            </div>
          </section>

          <div className="info-end">
            <span className="info-end__mark" aria-hidden="true">
              ✳
            </span>
            <h2>Kogu algab ühest vaatamisest.</h2>
            <p>
              Ava kogu, vali liik ja loe, mida saaksid tema heaks teha. See on
              väike samm — aga päris.
            </p>
            <div>
              <Link to="/kogu" className="btn btn--primary">
                Ava kogu <ArrowRight size={17} />
              </Link>
              <Link to="/kleebised" className="btn btn--ghost">
                Kleepsuleht <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>

          <p className="info-credits">
            Illustratsioonid: originaalvektorgraafika KLEEPSi jaoks. Kaardipõhi:
            OpenStreetMap. Kirjatüübid: Fraunces ja Space Grotesk. Andmed:
            Eesti putukate punane nimestik, eElurikkus. Demo: 2026.
          </p>
        </div>
      </section>
    </div>
  );
}
