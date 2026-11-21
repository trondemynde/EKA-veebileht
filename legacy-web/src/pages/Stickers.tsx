import { useDeferredValue, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  ExternalLink,
  Info,
  Printer,
  QrCode,
  Scissors,
  Sticker,
  TriangleAlert,
} from 'lucide-react';
import { species } from '../data/species';
import {
  defaultBase,
  loadPublicBase,
  normalizeBase,
  savePublicBase,
  speciesUrl,
  useQrDataUrl,
} from '../lib/qr';
import { SpeciesArt } from '../components/SpeciesArt';
import { useToast } from '../lib/toast';

function StickerQr({ value }: { value: string }) {
  const src = useQrDataUrl(value, 420);
  return (
    <span className="print-sticker__qr">
      {src ? (
        <img src={src} alt={`QR-kood: ${value}`} />
      ) : (
        <span className="qr-skeleton qr-skeleton--print" />
      )}
    </span>
  );
}

function PrintSticker({ index, base }: { index: number; base: string }) {
  const item = species[index];
  const url = speciesUrl(item.id, base);
  return (
    <article
      className="print-sticker"
      style={
        {
          '--sticker-accent': item.accent,
          '--sticker-deep': item.accentDeep,
          '--sticker-paper': item.paper,
        } as React.CSSProperties
      }
    >
      <div className="print-sticker__top">
        <span className="print-sticker__brand">KLEEPS</span>
        <span className="print-sticker__no">No. {item.number}</span>
      </div>
      <div className="print-sticker__body">
        <div className="print-sticker__art">
          <SpeciesArt id={item.id} />
        </div>
        <div className="print-sticker__info">
          <span className="print-sticker__status" style={{ color: item.accentDeep }}>
            {item.status} · {item.statusLabel}
          </span>
          <strong>{item.name}</strong>
          <em>{item.latin}</em>
          <span className="print-sticker__group">{item.group}</span>
          <StickerQr value={url} />
          <span className="print-sticker__scan">Skaneeri mind</span>
        </div>
      </div>
      <div className="print-sticker__foot">
        <span>{item.location.county}</span>
        <span>{item.code}</span>
      </div>
    </article>
  );
}

export function StickersPage() {
  const [base, setBase] = useState(loadPublicBase);
  const deferredBase = useDeferredValue(base);
  const { pushToast } = useToast();

  const isLocal = /(localhost|127\.0\.0\.1|0\.0\.0\.0)/.test(base);
  const missingBase = !base.trim();
  const previewUrl = speciesUrl('mustlaik-apollo', base.trim() || defaultBase());

  const saveBase = () => {
    const normalized = normalizeBase(base.trim() ? base : defaultBase());
    setBase(normalized);
    savePublicBase(normalized);
    pushToast('Aadress salvestatud.', {
      message: 'Kleebiste QR-koodid kasutavad nüüd seda aadressi.',
    });
  };

  return (
    <div className="page stickers-page">
      <section className="page-hero">
        <div className="shell">
          <div className="page-hero__top">
            <span className="section-kicker">Kleebised</span>
            <span className="page-hero__index">04 / 06</span>
          </div>
          <div className="stickers-hero">
            <div>
              <h1>
                Kleepsuleht.
                <br />
                <em>A4, käärid, valmis.</em>
              </h1>
              <p>
                Kaheksa kleepsu, kaheksa QR-koodi. Prindi leht välja, lõika
                mööda katkendlikku joont ja kleebi sinna, kus neid näha tahad.
              </p>
            </div>
            <div className="stickers-hero__steps">
              <span>
                <Printer size={18} /> 1. Prindi
              </span>
              <span>
                <Scissors size={18} /> 2. Lõika
              </span>
              <span>
                <Sticker size={18} /> 3. Kleebi
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="shell section sticker-section">
        <div className="sheet-controls no-print">
          <div className="sheet-controls__field">
            <label htmlFor="public-base">Avaliku lehe aadress</label>
            <div className="sheet-controls__input">
              <input
                id="public-base"
                type="url"
                value={base}
                onChange={(event) => {
                  setBase(event.target.value);
                }}
                onBlur={() => {
                  const normalized = normalizeBase(base);
                  setBase(normalized);
                  savePublicBase(normalized);
                }}
                placeholder="https://sinu-demo.netlify.app"
                spellCheck={false}
              />
              <button type="button" className="btn btn--dark btn--small" onClick={saveBase}>
                <Check size={15} /> Salvesta
              </button>
            </div>
            <p>
              QR-koodid viitavad sellele aadressile. Vaikimisi on see lehe praegune
              aadress. Enne printimist kontrolli, et see oleks telefonist avatav.
            </p>
            <button
              type="button"
              className="text-link sheet-reset"
              onClick={() => {
                const current = defaultBase();
                setBase(current);
                savePublicBase(current);
                pushToast('Kasutan selle lehe aadressi.', {
                  message: 'Kleebiste QR-koodid uuendati.',
                  tone: 'info',
                });
              }}
            >
              Kasuta selle lehe aadressi
            </button>
          </div>
          <div className="sheet-controls__actions">
            <a
              href={previewUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn--ghost btn--small"
            >
              <ExternalLink size={15} /> Testi koodi
            </a>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                saveBase();
                window.setTimeout(() => window.print(), 550);
              }}
            >
              <Printer size={18} /> Prindi kleepsuleht
            </button>
          </div>
        </div>

        {isLocal && (
          <div className="sheet-warning no-print">
            <TriangleAlert size={18} />
            <p>
              <strong>See aadress on lokaalne.</strong> Telefon ei ava
              localhost-aadressi. Enne päris printimist sisesta siia oma avalik
              demo-URL (nt Netlify või Vercel).
            </p>
          </div>
        )}
        {missingBase && (
          <div className="sheet-warning no-print">
            <TriangleAlert size={18} />
            <p>
              <strong>Aadress puudub.</strong> Sisesta avalik lehe aadress, et
              QR-koodid telefoniga töötaksid.
            </p>
          </div>
        )}

        <div className="sheet-heading no-print">
          <span className="section-kicker">Eelvaade</span>
          <span className="sheet-heading__note">
            <QrCode size={15} /> 8 kleepsu · 8 QR-koodi · A4
          </span>
        </div>

        <div className="sheet-frame">
          <div className="sticker-sheet">
            <div className="sticker-sheet__head">
              <span>KLEEPS · Eesti punase nimestiku putukakogu</span>
              <span>Lõika mööda katkendlikku joont</span>
            </div>
            <div className="sticker-sheet__grid">
              {species.map((item, index) => (
                <PrintSticker key={item.id} index={index} base={deferredBase} />
              ))}
            </div>
            <div className="sticker-sheet__foot">
              <span>kleeps · 2026</span>
              <span>Loe rohkem: skaneeri kleepsu QR-kood</span>
            </div>
          </div>
        </div>

        <div className="sticker-info-grid no-print">
          <div className="sticker-info">
            <span className="sticker-info__icon">
              <Printer size={20} />
            </span>
            <h3>Prindi A4-le</h3>
            <p>
              Vali printeriks „Salvesta PDF-ina“, kui tahad faili enne trükkimist
              kontrollida. Äärised on jäetud piisavalt laiad.
            </p>
          </div>
          <div className="sticker-info">
            <span className="sticker-info__icon">
              <QrCode size={20} />
            </span>
            <h3>QR-kood töötab</h3>
            <p>
              Iga kood viib liigi lehele ja lisab liigi automaatselt kogusse.
              Kontrolli aadressi enne printimist.
            </p>
          </div>
          <div className="sticker-info">
            <span className="sticker-info__icon">
              <Info size={20} />
            </span>
            <h3>Kleeps on füüsiline</h3>
            <p>
              Kleebi kleeps vihikusse, seinale või kingi sõbrale. Skaneerimine on
              kutse lugeda, mitte kohustus.
            </p>
          </div>
        </div>

        <div className="sheet-links no-print">
          <Link to="/kogu" className="text-link">
            Ava kogu <ArrowUpRight size={15} />
          </Link>
          <Link to="/skaneeri" className="text-link">
            Proovi skannerit <ArrowUpRight size={15} />
          </Link>
          <Link to="/info" className="text-link">
            Kleepsude lugu <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
