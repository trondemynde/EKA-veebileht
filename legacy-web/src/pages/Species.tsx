import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  MapPin,
  Pause,
  Ruler,
  Share2,
  Sparkles,
  Trees,
  Utensils,
  Volume2,
} from 'lucide-react';
import {
  STATUS_META,
  getSpecies,
  species,
  type Species as SpeciesType,
} from '../data/species';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { loadPublicBase, speciesUrl, useQrDataUrl } from '../lib/qr';
import { SpeciesArt } from '../components/SpeciesArt';
import { StatusBadge } from '../components/UI';

function SpeciesPlate({
  species,
  collected,
}: {
  species: SpeciesType;
  collected: boolean;
}) {
  return (
    <div
      className={`specimen-plate${collected ? ' is-collected' : ''}`}
      style={
        {
          '--plate-accent': species.accent,
          '--plate-deep': species.accentDeep,
          '--plate-paper': species.paper,
        } as React.CSSProperties
      }
    >
      <div className="specimen-plate__head">
        <span>Eesti punane nimestik</span>
        <span>No. {species.number}</span>
      </div>
      <div className="specimen-plate__art">
        <span className="specimen-plate__disc" aria-hidden="true" />
        <SpeciesArt id={species.id} title={`${species.name} illustratsioon`} />
        <span className="specimen-plate__grid" aria-hidden="true" />
      </div>
      <div className="specimen-plate__foot">
        <span>
          <strong>{species.name}</strong>
          <em>{species.latin}</em>
        </span>
        <StatusBadge status={species.status} />
      </div>
      {collected && (
        <span className="specimen-plate__stamp">
          <Check size={15} strokeWidth={2.6} /> Kogutud
        </span>
      )}
    </div>
  );
}

function LocationDiagram({ species }: { species: SpeciesType }) {
  return (
    <div className="location-card">
      <div className="location-card__map" aria-hidden="true">
        <div className="radar radar--small">
          <span className="radar__ring radar__ring--1" />
          <span className="radar__ring radar__ring--2" />
          <span className="radar__ring radar__ring--3" />
          <span className="radar__cross radar__cross--x" />
          <span className="radar__cross radar__cross--y" />
          <span className="radar__pin radar__pin--a is-active">
            <span />
          </span>
          <span className="radar__coord">
            {species.location.lat.toFixed(2)} N · {species.location.lng.toFixed(2)} E
          </span>
        </div>
      </div>
      <div className="location-card__copy">
        <span className="section-kicker">Umbkaudne leiuala</span>
        <h3>{species.location.label}</h3>
        <p>{species.location.note}</p>
        <Link to={`/kaart?liik=${species.id}`} className="text-link">
          Vaata kaardil <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}

export function SpeciesPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const speciesData = getSpecies(id);
  const { collection, addCollected, removeCollected, isGuest } = useAuth();
  const { pushToast } = useToast();
  const [speaking, setSpeaking] = useState(false);
  const handledScan = useRef(false);
  const base = useMemo(() => loadPublicBase(), []);

  const collected = speciesData ? Boolean(collection[speciesData.id]) : false;
  const scanned = searchParams.get('scan') === '1';

  useEffect(() => {
    if (!speciesData || !scanned || handledScan.current) return;
    handledScan.current = true;
    const result = addCollected(speciesData.id, 'scan');
    if (result === 'added') {
      pushToast('Kleeps skaneeritud!', {
        message: `${speciesData.name} on nüüd sinu kogus.`,
      });
    } else {
      pushToast('See liik on juba sinu kogus.', {
        message: 'Skaneerimine loeti korraks uuesti, aga midagi ei läinud katki.',
        tone: 'info',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speciesData?.id, scanned]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!speciesData) {
    return (
      <div className="page not-found shell">
        <span className="not-found__mark">✳</span>
        <h1>Seda kleepsu ei ole olemas.</h1>
        <p>Võib-olla luges skanner koodi valesti. Proovi uuesti või ava kogu.</p>
        <Link to="/kogu" className="btn btn--primary">
          <ArrowLeft size={17} /> Tagasi kogusse
        </Link>
      </div>
    );
  }

  const qrTarget = speciesUrl(speciesData.id, base);
  const currentIndex = species.findIndex((item) => item.id === speciesData.id);
  const next = species[(currentIndex + 1) % species.length];

  const speak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      pushToast('Selles brauseris ei saa teksti ette lugeda.', { tone: 'error' });
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const text = `${speciesData.name}. ${speciesData.tagline} ${speciesData.about[0]}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'et-EE';
    utterance.rate = 0.94;
    utterance.pitch = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#/liik/${speciesData.id}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${speciesData.name} — KLEEPS`,
          text: speciesData.tagline,
          url,
        });
        return;
      }
      await navigator.clipboard.writeText(url);
      pushToast('Link on kopeeritud.', { message: 'Saad selle sõbrale saata.' });
    } catch {
      pushToast('Linki ei õnnestunud kopeerida.', {
        message: 'Proovi aadressiribalt kopeerida.',
        tone: 'error',
      });
    }
  };

  return (
    <div
      className="page species-page"
      style={
        {
          '--species-accent': speciesData.accent,
          '--species-deep': speciesData.accentDeep,
          '--species-paper': speciesData.paper,
        } as React.CSSProperties
      }
    >
      <div className="shell">
        <nav className="breadcrumb" aria-label="Leivapuru">
          <Link to="/kogu">
            <ArrowLeft size={15} /> Kogu
          </Link>
          <span>/</span>
          <span>No. {speciesData.number}</span>
        </nav>

        {scanned && (
          <div className="scan-ribbon">
            <span className="scan-ribbon__icon">
              <CheckCircle2 size={18} />
            </span>
            <span>
              <strong>Kleeps on skaneeritud.</strong>{' '}
              {collected
                ? 'See liik on sinu kogus.'
                : 'Liik lisatakse kogusse automaatselt.'}
            </span>
          </div>
        )}

        <div className="species-layout">
          <aside className="species-aside">
            <SpeciesPlate species={speciesData} collected={collected} />

            <div className="qr-card">
              <div className="qr-card__code">
                {qrTarget && <QrImage value={qrTarget} size={148} />}
              </div>
              <div className="qr-card__copy">
                <span className="section-kicker">Kleebise kood</span>
                <strong>{speciesData.code}</strong>
                <p>Skaneeri see kood ja jõuad tagasi siia lehele.</p>
                <button type="button" className="text-link" onClick={share}>
                  <Share2 size={14} /> Jaga linki
                </button>
              </div>
            </div>
          </aside>

          <article className="species-main">
            <div className="species-title">
              <div className="species-title__meta">
                <StatusBadge status={speciesData.status} withLabel />
                <span className="species-title__group">{speciesData.group}</span>
              </div>
              <h1>{speciesData.name}</h1>
              <p className="species-title__latin">{speciesData.latin}</p>
              <p className="species-title__tagline">{speciesData.tagline}</p>
            </div>

            <p className="species-summary">{speciesData.summary}</p>

            <div className="species-actions">
              {collected ? (
                <>
                  <span className="btn btn--collected">
                    <Check size={18} strokeWidth={2.6} />
                    Kogus
                  </span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--small"
                    onClick={() => {
                      removeCollected(speciesData.id);
                      pushToast('Liik eemaldati kogust.', {
                        message: 'Saad selle igal ajal uuesti lisada.',
                        tone: 'info',
                      });
                    }}
                  >
                    Eemalda
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => {
                    const result = addCollected(speciesData.id, 'manual');
                    if (result === 'added') {
                      pushToast('Lisatud kogusse!', {
                        message: `${speciesData.name} ootab sind albumis.`,
                      });
                    }
                  }}
                >
                  <Sparkles size={18} />
                  Lisa kogusse
                </button>
              )}
              <button type="button" className="btn btn--ghost" onClick={speak}>
                {speaking ? <Pause size={17} /> : <Volume2 size={17} />}
                {speaking ? 'Peata' : 'Loe ette'}
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={share}
                aria-label="Jaga liiki"
              >
                <Share2 size={18} />
              </button>
            </div>

            {isGuest && (
              <p className="guest-note">
                Kogud külalisena. <Link to="/profiil">Logi sisse</Link>, et kogu
                püsiks ka brauseri andmete kustutamise järel.
              </p>
            )}

            <dl className="species-stats">
              <div>
                <dt>
                  <Ruler size={16} /> Suurus
                </dt>
                <dd>{speciesData.size}</dd>
              </div>
              <div>
                <dt>
                  <Ruler size={16} /> Tiibade siruulatus
                </dt>
                <dd>{speciesData.wingspan}</dd>
              </div>
              <div>
                <dt>
                  <CalendarDays size={16} /> Lennuaeg
                </dt>
                <dd>{speciesData.active}</dd>
              </div>
              <div>
                <dt>
                  <Utensils size={16} /> Toit
                </dt>
                <dd>{speciesData.food}</dd>
              </div>
              <div className="species-stats__wide">
                <dt>
                  <Trees size={16} /> Elupaik
                </dt>
                <dd>{speciesData.habitat}</dd>
              </div>
            </dl>

            <section className="species-section">
              <div className="species-section__head">
                <span className="section-kicker">Lugu</span>
                <span className="species-section__index">01</span>
              </div>
              <h2>Kes ta on?</h2>
              {speciesData.about.map((paragraph) => (
                <p key={paragraph.slice(0, 24)}>{paragraph}</p>
              ))}
            </section>

            <section className="species-section">
              <div className="species-section__head">
                <span className="section-kicker">Punane nimestik</span>
                <span className="species-section__index">02</span>
              </div>
              <h2>Miks ta on ohustatud?</h2>
              <div
                className="status-callout"
                style={{ '--status-color': STATUS_META[speciesData.status].color } as React.CSSProperties}
              >
                <span className="status-callout__code">{speciesData.status}</span>
                <div>
                  <strong>{speciesData.statusLabel}</strong>
                  <p>{STATUS_META[speciesData.status].description}</p>
                </div>
              </div>
              <p>{speciesData.why}</p>
            </section>

            <section className="species-section">
              <div className="species-section__head">
                <span className="section-kicker">Asukoht</span>
                <span className="species-section__index">03</span>
              </div>
              <h2>Kus teda kohata?</h2>
              <LocationDiagram species={speciesData} />
            </section>

            <section className="species-section">
              <div className="species-section__head">
                <span className="section-kicker">Abi</span>
                <span className="species-section__index">04</span>
              </div>
              <h2>Kuidas teda aidata?</h2>
              <ul className="help-list">
                {speciesData.help.map((item) => (
                  <li key={item}>
                    <span className="help-list__check">
                      <Check size={14} strokeWidth={2.5} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="fact-card">
                <span className="fact-card__label">
                  <Sparkles size={15} /> Koguja märge
                </span>
                <p>{speciesData.fact}</p>
              </div>
            </section>

            <div className="species-foot">
              <Link to={`/liik/${next.id}`} className="next-species">
                <span className="next-species__art" style={{ background: next.paper }}>
                  <SpeciesArt id={next.id} />
                </span>
                <span>
                  <small>Järgmine kleeps</small>
                  <strong>{next.name}</strong>
                  <em>{next.latin}</em>
                </span>
                <ArrowRight size={20} />
              </Link>
              <Link to="/kaart" className="species-map-link">
                <MapPin size={18} />
                <span>
                  <strong>Vaata kõiki leiualasid</strong>
                  <small>Interaktiivne kaart</small>
                </span>
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}

function QrImage({ value, size }: { value: string; size: number }) {
  const src = useQrDataUrl(value, 512);
  if (!src) return <span className="qr-skeleton" style={{ width: size, height: size }} />;
  return (
    <img
      src={src}
      alt="Kleebise QR-kood"
      width={size}
      height={size}
      className="qr-image"
    />
  );
}
