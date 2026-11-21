import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  MapPin,
  ScanLine,
  Sparkles,
  Sticker,
} from 'lucide-react';
import { species } from '../data/species';
import { useAuth } from '../lib/auth';
import { SpeciesCard, StatusBadge } from '../components/UI';
import { SpeciesArt } from '../components/SpeciesArt';

function OrbitText() {
  return (
    <svg className="hero-orbit" viewBox="0 0 420 420" aria-hidden="true">
      <defs>
        <path
          id="orbit-path"
          d="M210,210 m-176,0 a176,176 0 1,1 352,0 a176,176 0 1,1 -352,0"
        />
      </defs>
      <text>
        <textPath href="#orbit-path" startOffset="0%">
          EESTI PUNANE NIMESTIK · KLEEPS · KOGU · EESTI PUNANE NIMESTIK · KLEEPS ·
        </textPath>
      </text>
    </svg>
  );
}

export function HomePage() {
  const { collection, collectedCount } = useAuth();
  const featured = species[5];

  return (
    <div className="home">
      <section className="hero">
        <div className="hero__grain" aria-hidden="true" />
        <div className="shell hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              Eesti punase nimestiku putukakogu
            </p>
            <h1>
              Kleebi endale
              <em>haruldus.</em>
            </h1>
            <p className="hero__lede">
              Kaheksa Eesti punase nimestiku putukat, kes mahuvad taskusse.
              Skaneeri kleepsul olev QR-kood, loe liigi lugu ja pane ta oma kogusse.
            </p>
            <div className="hero__actions">
              <Link to="/skaneeri" className="btn btn--primary">
                <ScanLine size={18} strokeWidth={2} />
                Skaneeri kleeps
              </Link>
              <Link to="/kogu" className="btn btn--ghost">
                Vaata kogu
                <ArrowUpRight size={17} strokeWidth={2} />
              </Link>
            </div>
            <div className="hero__meta">
              <div>
                <strong>08</strong>
                <span>liiki</span>
              </div>
              <div>
                <strong>03</strong>
                <span>ohustatuse kategooriat</span>
              </div>
              <div>
                <strong>{String(collectedCount).padStart(2, '0')}</strong>
                <span>sinu kogus</span>
              </div>
            </div>
          </div>

          <div className="hero__visual" aria-label="Kleebise näidis: mustlaik-apollo">
            <OrbitText />
            <div className="hero-sticker hero-sticker--one" aria-hidden="true">
              <span className="hero-sticker__no">No. 07</span>
              <SpeciesArt id="rohe-vesihobu" />
              <span className="hero-sticker__name">Rohe-vesihobu</span>
            </div>
            <div className="hero-sticker hero-sticker--two" aria-hidden="true">
              <span className="hero-sticker__no">No. 01</span>
              <SpeciesArt id="eremiitpornikas" />
              <span className="hero-sticker__name">Eremiitpõrnikas</span>
            </div>
            <Link
              to={`/liik/${featured.id}`}
              className="hero-plate"
              style={
                {
                  '--plate-accent': featured.accent,
                  '--plate-paper': featured.paper,
                } as React.CSSProperties
              }
            >
              <span className="hero-plate__top">
                <span>Eesti punane nimestik</span>
                <span>No. 06</span>
              </span>
              <span className="hero-plate__art">
                <SpeciesArt id={featured.id} />
              </span>
              <span className="hero-plate__bottom">
                <span>
                  <strong>{featured.name}</strong>
                  <em>{featured.latin}</em>
                </span>
                <StatusBadge status={featured.status} />
              </span>
            </Link>
            <span className="hero-badge" aria-hidden="true">
              <Sparkles size={16} />
              8 kleepsu
            </span>
            <Link to="/skaneeri" className="hero-ticket">
              <span className="hero-ticket__icon">
                <ScanLine size={20} />
              </span>
              <span>
                <strong>Skaneeri QR</strong>
                <small>ja ava liigi lugu</small>
              </span>
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[0, 1].map((copy) => (
            <span key={copy}>
              KRIITILISES SEISUNDIS <i>✳</i> VÄLJASUREMISOHUS <i>✳</i> OHUALTID <i>✳</i>{' '}
              KLEEPS <i>✳</i> KOGU <i>✳</i> EESTI PUNANE NIMESTIK <i>✳</i>{' '}
            </span>
          ))}
        </div>
      </div>

      <section className="shell section how-section">
        <div className="section-head">
          <div>
            <span className="section-kicker">Kuidas see käib</span>
            <h2>
              Kolm sammu,
              <br />
              üks väike kogu.
            </h2>
          </div>
          <p className="section-head__lede">
            Kleeps on füüsiline, kogu on digitaalne. Iga skaneerimine avab loo ja
            jätab maha jälje — nagu välitööde päevikus.
          </p>
        </div>
        <ol className="steps">
          <li className="step">
            <span className="step__number">01</span>
            <span className="step__icon">
              <Sticker size={24} strokeWidth={1.7} />
            </span>
            <h3>Leia kleeps</h3>
            <p>
              Igal kleepsul on üks liik, selle illustratsioon ja unikaalne QR-kood.
              Kleebi see vihikusse, arvutisse või sõbra kõrva taha.
            </p>
            <span className="step__line" aria-hidden="true" />
          </li>
          <li className="step">
            <span className="step__number">02</span>
            <span className="step__icon">
              <ScanLine size={24} strokeWidth={1.7} />
            </span>
            <h3>Skaneeri</h3>
            <p>
              Ava kaamera, suuna see koodile ja lase KLEEPSil ülejäänu teha. Kui
              kaamera ei tööta, saab koodi ka käsitsi sisestada.
            </p>
            <span className="step__line" aria-hidden="true" />
          </li>
          <li className="step">
            <span className="step__number">03</span>
            <span className="step__icon">
              <BookOpen size={24} strokeWidth={1.7} />
            </span>
            <h3>Kogu ja loe</h3>
            <p>
              Iga liik annab sulle loo, elupaiga ja väikese juhise, kuidas teda
              päriselt aidata. Kui kogu saab täis, avaneb terve pilt.
            </p>
          </li>
        </ol>
      </section>

      <section className="section section--paper">
        <div className="shell">
          <div className="section-head section-head--compact">
            <div>
              <span className="section-kicker">Album</span>
              <h2>Kaheksa haruldust.</h2>
            </div>
            <Link to="/kogu" className="text-link">
              Ava kogu <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="species-strip">
            {species.map((item, index) => (
              <SpeciesCard
                key={item.id}
                species={item}
                collected={Boolean(collection[item.id])}
                index={index}
              />
            ))}
          </div>
          <p className="strip-hint">
            <span aria-hidden="true">←</span> Libista, et näha kõiki kaheksat{' '}
            <span aria-hidden="true">→</span>
          </p>
        </div>
      </section>

      <section className="shell section mission">
        <div className="mission__copy">
          <span className="section-kicker">Miks koguda?</span>
          <h2>
            Kogumine on
            <br />
            vaatamise harjutus.
          </h2>
          <p>
            Punane nimestik ei ole lihtsalt nimekiri. See on vaade sellele, mida
            võime kaotada. Kui õpid ühe liigi tundma, hakkad märkama ka teisi.
            Nii sünnib hoolimine — ühe kleepsu kaupa.
          </p>
          <Link to="/info" className="btn btn--ghost">
            Projektist ja andmetest
            <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="mission__stats">
          <div className="stat-card stat-card--big">
            <span className="stat-card__label">Sinu kogu</span>
            <strong>
              {collectedCount}
              <small>/8</small>
            </strong>
            <span className="stat-card__bar">
              <span style={{ width: `${(collectedCount / species.length) * 100}%` }} />
            </span>
            <span className="stat-card__note">
              {collectedCount === 0
                ? 'Alusta esimesest kleepsust.'
                : collectedCount === species.length
                  ? 'Kogu on täis. Sa oled tõeline putukasõber.'
                  : `${species.length - collectedCount} liiki on veel avastamata.`}
            </span>
          </div>
          <div className="stat-card">
            <span className="stat-card__label">Punases nimestikus</span>
            <strong>08</strong>
            <span className="stat-card__note">kõik kaheksa on punases nimestikus</span>
          </div>
          <div className="stat-card">
            <span className="stat-card__label">Täpseid leiukohti</span>
            <strong>00</strong>
            <span className="stat-card__note">näitame ainult üldistatud piirkonda</span>
          </div>
        </div>
      </section>

      <section className="shell section">
        <div className="map-teaser">
          <div className="map-teaser__copy">
            <span className="section-kicker section-kicker--light">Kaart</span>
            <h2>
              Umbkaudne asukoht.
              <br />
              <em>Päris elu.</em>
            </h2>
            <p>
              Kaardil näed, millises Eesti piirkonnas liiki kohata võib. Täpseid
              leiukohti me ei näita — haruldasi putukaid ei ole vaja koju kutsuda.
            </p>
            <Link to="/kaart" className="btn btn--light">
              <MapPin size={17} />
              Avasta kaarti
            </Link>
          </div>
          <div className="map-teaser__art" aria-hidden="true">
            <div className="radar">
              <span className="radar__ring radar__ring--1" />
              <span className="radar__ring radar__ring--2" />
              <span className="radar__ring radar__ring--3" />
              <span className="radar__cross radar__cross--x" />
              <span className="radar__cross radar__cross--y" />
              <span className="radar__pin radar__pin--a">
                <span />
              </span>
              <span className="radar__pin radar__pin--b">
                <span />
              </span>
              <span className="radar__pin radar__pin--c">
                <span />
              </span>
              <span className="radar__label radar__label--a">SAAREMAA</span>
              <span className="radar__label radar__label--b">SOOMAA</span>
              <span className="radar__label radar__label--c">LAHEMAA</span>
              <span className="radar__coord">58°26′ N · 25°06′ E</span>
            </div>
          </div>
        </div>
      </section>

      <section className="shell section">
        <div className="sticker-cta">
          <div className="sticker-cta__art" aria-hidden="true">
            <div className="sticker-cta__sheet">
              {species.slice(0, 4).map((item) => (
                <span
                  key={item.id}
                  className="sticker-cta__mini"
                  style={{ background: item.paper }}
                >
                  <SpeciesArt id={item.id} />
                  <b>{item.number}</b>
                </span>
              ))}
            </div>
          </div>
          <div className="sticker-cta__copy">
            <span className="section-kicker section-kicker--light">Kleebised</span>
            <h2>
              Päris kleepsud.
              <br />
              Päris kogumine.
            </h2>
            <p>
              Kleepsuleht on A4-formaadis ja valmis printimiseks. Iga kleeps
              kannab QR-koodi, mis viib otse selle liigi lehele.
            </p>
            <Link to="/kleebised" className="btn btn--light">
              <Sticker size={17} />
              Vaata kleepsulehte
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
