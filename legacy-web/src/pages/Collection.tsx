import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Check, Sparkles, UserRound } from 'lucide-react';
import { species } from '../data/species';
import { useAuth } from '../lib/auth';
import { ProgressRing, SpeciesCard } from '../components/UI';

type Filter = 'all' | 'collected' | 'missing';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Kõik' },
  { id: 'collected', label: 'Kogutud' },
  { id: 'missing', label: 'Kogumata' },
];

export function CollectionPage() {
  const { collection, collectedCount, user } = useAuth();
  const [filter, setFilter] = useState<Filter>('all');

  const counts = useMemo(
    () => ({
      all: species.length,
      collected: species.filter((item) => collection[item.id]).length,
      missing: species.filter((item) => !collection[item.id]).length,
    }),
    [collection],
  );

  const visible = species.filter((item) => {
    if (filter === 'collected') return Boolean(collection[item.id]);
    if (filter === 'missing') return !collection[item.id];
    return true;
  });

  const complete = collectedCount === species.length;

  return (
    <div className="page collection-page">
      <section className="page-hero">
        <div className="shell">
          <div className="page-hero__top">
            <span className="section-kicker">Kogu</span>
            <span className="page-hero__index">01 / 06</span>
          </div>
          <div className="collection-hero">
            <div className="collection-hero__copy">
              <h1>
                Sinu väike
                <br />
                <em>harulduste kogu.</em>
              </h1>
              <p>
                Iga skaneeritud kleeps lisab siia ühe liigi. Kogu ei ole võistlus —
                see on lihtsalt hea põhjus loodust lähemalt vaadata.
              </p>
              <div className="collection-hero__actions">
                <Link to="/skaneeri" className="btn btn--primary">
                  <Camera size={18} />
                  Skaneeri uus kleeps
                </Link>
                {!user && (
                  <Link to="/profiil" className="btn btn--ghost">
                    <UserRound size={17} />
                    Logi sisse
                  </Link>
                )}
              </div>
            </div>
            <div className="collection-hero__progress">
              <ProgressRing value={collectedCount} total={species.length} size={132} stroke={5} />
              <span className="collection-hero__progress-label">
                {complete ? 'Kogu on täis!' : 'Kogutud liiki'}
              </span>
              <span className="collection-hero__progress-sub">
                {species.length - collectedCount} veel avastamata
              </span>
            </div>
          </div>

          {!user && (
            <div className="guest-banner">
              <span className="guest-banner__icon">
                <UserRound size={19} />
              </span>
              <p>
                <strong>Kogud külalisena.</strong> Kogu ja skaneerimised on
                salvestatud ainult sellesse seadmesse. Logi sisse, et kogu püsiks
                ka siis, kui brauseri andmed kustuvad.
              </p>
              <Link to="/profiil" className="text-link text-link--dark">
                Logi sisse <ArrowRight size={15} />
              </Link>
            </div>
          )}

          {complete && (
            <div className="complete-banner">
              <span className="complete-banner__spark">
                <Sparkles size={22} />
              </span>
              <div>
                <strong>Kõik kaheksa on koos.</strong>
                <p>
                  Oled lugenud terve albumi läbi. Järgmine samm on päris elu:
                  mine vaata, mida leiad oma kodukandi niidult või metsaservast.
                </p>
              </div>
              <Link to="/kleebised" className="btn btn--small btn--ghost">
                Kleepsuleht
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="shell section section--collection">
        <div className="collection-toolbar">
          <div className="filter-tabs" role="group" aria-label="Kogu filter">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={filter === item.id ? 'is-active' : ''}
                onClick={() => setFilter(item.id)}
                aria-pressed={filter === item.id}
              >
                {item.label}
                <span>{counts[item.id]}</span>
              </button>
            ))}
          </div>
          <span className="collection-toolbar__note">
            <Check size={15} /> Kogutud kleeps märgitakse automaatselt
          </span>
        </div>

        {visible.length > 0 ? (
          <div className="species-grid">
            {visible.map((item, index) => (
              <SpeciesCard
                key={item.id}
                species={item}
                collected={Boolean(collection[item.id])}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-state__mark">✳</span>
            <h2>
              {filter === 'collected'
                ? 'Kogu on veel tühi.'
                : 'Kõik liigid on juba kogutud.'}
            </h2>
            <p>
              {filter === 'collected'
                ? 'Skaneeri esimene kleeps või ava mõni liik ja lisa see käsitsi oma kogusse.'
                : 'Vaata oma kogu ja ava mõni veel avastamata liik.'}
            </p>
            <Link to={filter === 'collected' ? '/skaneeri' : '/kogu'} className="btn btn--primary">
              {filter === 'collected' ? 'Ava skanner' : 'Vaata kõiki'}
              <ArrowRight size={17} />
            </Link>
          </div>
        )}

        <div className="collection-note">
          <span className="collection-note__no">NB</span>
          <p>
            Kleepsu leidmine ei tähenda, et liik on seal igavesti. Kui näed putukat
            looduses, ära püüa ega häiri teda — vaatlemine on juba kogumine.
          </p>
          <Link to="/info#privaatsus" className="text-link">
            Kuidas me asukohti käsitleme <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
