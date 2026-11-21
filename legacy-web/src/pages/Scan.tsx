import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import jsQR from 'jsqr';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  ImageUp,
  Keyboard,
  LoaderCircle,
  ScanLine,
  SwitchCamera,
  TriangleAlert,
  Zap,
} from 'lucide-react';
import { species, type SpeciesId } from '../data/species';
import { parseSpeciesCode, speciesUrl, useQrDataUrl, loadPublicBase } from '../lib/qr';
import { SpeciesArt } from '../components/SpeciesArt';
import { useToast } from '../lib/toast';

type CameraStatus = 'idle' | 'starting' | 'live' | 'error';

type BarcodeDetectorLike = {
  detect: (source: CanvasImageSource) => Promise<Array<{ rawValue: string }>>;
};

type BarcodeDetectorConstructor = new (options?: { formats?: string[] }) => BarcodeDetectorLike;

declare global {
  interface Window {
    BarcodeDetector?: BarcodeDetectorConstructor;
  }
}

const DEMO_QR_ID = 'mustlaik-apollo';

export function ScanPage() {
  const navigate = useNavigate();
  const { pushToast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const detectorRef = useRef<BarcodeDetectorLike | null>(null);
  const busyRef = useRef(false);
  const stoppedRef = useRef(false);
  const lastUnknownRef = useRef(0);

  const [status, setStatus] = useState<CameraStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [torchOn, setTorchOn] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [manualCode, setManualCode] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  const base = loadPublicBase();
  const demoQr = useQrDataUrl(speciesUrl(DEMO_QR_ID, base), 420);

  const goToSpecies = useCallback(
    (id: SpeciesId) => {
      stoppedRef.current = true;
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      navigate(`/liik/${id}?scan=1`);
    },
    [navigate],
  );

  const handleDecoded = useCallback(
    (raw: string) => {
      const id = parseSpeciesCode(raw);
      if (id) {
        goToSpecies(id);
        return;
      }
      const now = Date.now();
      if (now - lastUnknownRef.current > 2500) {
        lastUnknownRef.current = now;
        setNotice('See QR-kood ei kuulu KLEEPSi kogusse. Proovi mõnda teist kleepsu.');
        window.setTimeout(() => setNotice(null), 2600);
      }
    },
    [goToSpecies],
  );

  const stopCamera = useCallback(() => {
    stoppedRef.current = true;
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setStatus('idle');
    setTorchOn(false);
  }, []);

  const scanFrame = useCallback(async () => {
    if (busyRef.current || stoppedRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2) return;

    busyRef.current = true;
    try {
      if (detectorRef.current) {
        const codes = await detectorRef.current.detect(video);
        if (codes.length > 0 && codes[0].rawValue) {
          handleDecoded(codes[0].rawValue);
          return;
        }
      } else {
        const maxWidth = 720;
        const scale = Math.min(1, maxWidth / video.videoWidth);
        canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
        canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
        const context = canvas.getContext('2d', { willReadFrequently: true });
        if (!context) return;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const image = context.getImageData(0, 0, canvas.width, canvas.height);
        const result = jsQR(image.data, image.width, image.height, {
          inversionAttempts: 'dontInvert',
        });
        if (result?.data) {
          handleDecoded(result.data);
        }
      }
    } catch {
      // If the native detector fails (for example, on a video element it cannot
      // read), fall back to the jsQR canvas path on the next tick.
      detectorRef.current = null;
    } finally {
      busyRef.current = false;
    }
  }, [handleDecoded]);

  const startCamera = useCallback(
    async (mode = facingMode) => {
      setError(null);
      if (!window.isSecureContext) {
        setStatus('error');
        setError(
          'Kaamera kasutamiseks on vaja turvalist ühendust (HTTPS) või localhosti. Ava leht HTTPS-i kaudu.',
        );
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus('error');
        setError('See brauser ei toeta kaamera kasutamist. Kasuta koodi käsitsi sisestamist.');
        return;
      }

      setStatus('starting');
      stoppedRef.current = false;
      try {
        streamRef.current?.getTracks().forEach((track) => track.stop());
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
        });
        streamRef.current = stream;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();

        if (window.BarcodeDetector) {
          try {
            detectorRef.current = new window.BarcodeDetector({ formats: ['qr_code'] });
          } catch {
            detectorRef.current = null;
          }
        }

        setStatus('live');
        timerRef.current = window.setInterval(scanFrame, 260);
      } catch (reason) {
        const name = reason instanceof DOMException ? reason.name : '';
        const message =
          name === 'NotAllowedError'
            ? 'Kaamera luba on keelatud. Vajuta aadressiriba kaamera ikoonile ja luba juurdepääs, seejärel proovi uuesti.'
            : name === 'NotFoundError'
              ? 'Kaamerat ei leitud. Kasuta koodi käsitsi sisestamist või laadi pilt.'
              : name === 'NotReadableError'
                ? 'Kaamera on hõivatud mõne teise rakenduse poolt. Sulge see ja proovi uuesti.'
                : 'Kaamera avamine ebaõnnestus. Kasuta koodi käsitsi sisestamist.';
        setStatus('error');
        setError(message);
      }
    },
    [facingMode, scanFrame],
  );

  const switchCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    if (status === 'live') {
      stopCamera();
      window.setTimeout(() => startCamera(nextMode), 160);
    }
  };

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      const capabilities = track.getCapabilities?.() as MediaTrackCapabilities & {
        torch?: boolean;
      };
      if (!capabilities?.torch) {
        pushToast('Selle kaameraga tasku kasutada ei saa.', { tone: 'info' });
        return;
      }
      await track.applyConstraints({
        advanced: [{ torch: !torchOn } as MediaTrackConstraintSet],
      });
      setTorchOn((current) => !current);
    } catch {
      pushToast('Tasku lülitamine ebaõnnestus.', { tone: 'error' });
    }
  };

  useEffect(() => {
    return () => {
      stoppedRef.current = true;
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const submitManual = (event: React.FormEvent) => {
    event.preventDefault();
    setManualError(null);
    const id = parseSpeciesCode(manualCode);
    if (id) {
      goToSpecies(id);
      return;
    }
    setManualError('Sellist koodi ei tunne. Proovi kleepsu koodi, näiteks KLEEPS-03.');
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadError(null);
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement('canvas');
      const maxSide = 1400;
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext('2d', { willReadFrequently: true });
      URL.revokeObjectURL(objectUrl);
      if (!context) {
        setUploadError('Pildi lugemine ebaõnnestus.');
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = context.getImageData(0, 0, canvas.width, canvas.height);
      const result = jsQR(data.data, data.width, data.height, {
        inversionAttempts: 'attemptBoth',
      });
      if (result?.data) {
        const id = parseSpeciesCode(result.data);
        if (id) {
          goToSpecies(id);
          return;
        }
      }
      setUploadError('Pildilt ei leitud KLEEPSi QR-koodi. Proovi selgemat pilti.');
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setUploadError('Pildifaili ei õnnestunud avada.');
    };
    image.src = objectUrl;
  };

  return (
    <div className="page scan-page">
      <section className="page-hero page-hero--scan">
        <div className="shell">
          <div className="page-hero__top">
            <span className="section-kicker">Skanner</span>
            <span className="page-hero__index">03 / 06</span>
          </div>
          <div className="scan-hero">
            <div>
              <h1>
                Skaneeri kleeps.
                <br />
                <em>Ava liigi lugu.</em>
              </h1>
              <p>
                Suuna kaamera kleepsul olevale QR-koodile. Kui kood on loetud,
                avaneb liigi leht ja liik lisatakse sinu kogusse.
              </p>
            </div>
            <div className="scan-hero__aside">
              <span className="scan-hero__badge">
                <ScanLine size={18} /> QR / kaamera
              </span>
              <p>
                Kaamera töötab ainult HTTPS-il või localhostis. Koodi saab alati
                sisestada ka käsitsi.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="shell section scan-section">
        <div className="scan-grid">
          <div className="scanner-card">
            <div className={`scanner-viewport scanner-viewport--${status}`}>
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className={`scanner-video${status === 'live' ? '' : ' is-hidden'}`}
              />
              {status !== 'live' && (
                <div className="scanner-placeholder">
                  {demoQr ? (
                    <img src={demoQr} alt="" className="scanner-placeholder__qr" />
                  ) : (
                    <span className="scanner-placeholder__qr qr-skeleton" />
                  )}
                  <div className="scanner-placeholder__copy">
                    {status === 'starting' ? (
                      <>
                        <LoaderCircle size={22} className="spin" />
                        <span>Kaamera käivitub…</span>
                      </>
                    ) : (
                      <>
                        <Camera size={22} />
                        <span>Kaamera on väljas</span>
                      </>
                    )}
                  </div>
                </div>
              )}

              <span className="scan-frame" aria-hidden="true">
                <i className="scan-frame__corner scan-frame__corner--tl" />
                <i className="scan-frame__corner scan-frame__corner--tr" />
                <i className="scan-frame__corner scan-frame__corner--bl" />
                <i className="scan-frame__corner scan-frame__corner--br" />
                {status === 'live' && <i className="scan-frame__laser" />}
              </span>

              <div className="scanner-hud">
                <span className={`scanner-status scanner-status--${status}`}>
                  <i />
                  {status === 'live'
                    ? 'Otsin QR-koodi'
                    : status === 'starting'
                      ? 'Ühendun kaameraga'
                      : status === 'error'
                        ? 'Kaamera viga'
                        : 'Valmis skaneerima'}
                </span>
                {status === 'live' && (
                  <span className="scanner-hud__hint">Hoia kood raamis</span>
                )}
              </div>
            </div>

            <div className="scanner-controls">
              {status === 'live' ? (
                <>
                  <button type="button" className="btn btn--primary" onClick={stopCamera}>
                    <CameraOff size={17} />
                    Peata kaamera
                  </button>
                  <button type="button" className="btn btn--ghost" onClick={switchCamera}>
                    <SwitchCamera size={17} />
                    Vaheta
                  </button>
                  <button type="button" className="btn btn--ghost" onClick={toggleTorch}>
                    <Zap size={17} />
                    {torchOn ? 'Kustuta tasku' : 'Tasku'}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => startCamera()}
                  disabled={status === 'starting'}
                >
                  {status === 'starting' ? (
                    <LoaderCircle size={17} className="spin" />
                  ) : (
                    <Camera size={17} />
                  )}
                  {status === 'error' ? 'Proovi kaamerat uuesti' : 'Luba kaamera'}
                </button>
              )}
              <label className="btn btn--ghost btn--file">
                <ImageUp size={17} />
                Laadi pilt
                <input type="file" accept="image/*" onChange={handleUpload} />
              </label>
            </div>

            {error && (
              <div className="scanner-error" role="alert">
                <TriangleAlert size={18} />
                <div>
                  <strong>Kaameraga ei õnnestunud.</strong>
                  <p>{error}</p>
                </div>
              </div>
            )}
            {notice && (
              <div className="scanner-error scanner-error--notice" role="status">
                <TriangleAlert size={18} />
                <div>
                  <strong>Tundmatu kood.</strong>
                  <p>{notice}</p>
                </div>
              </div>
            )}
            {uploadError && (
              <div className="scanner-error" role="alert">
                <TriangleAlert size={18} />
                <div>
                  <strong>Pildilt ei leitud koodi.</strong>
                  <p>{uploadError}</p>
                </div>
              </div>
            )}
            <canvas ref={canvasRef} className="visually-hidden" aria-hidden="true" />
          </div>

          <div className="scan-side">
            <div className="scan-panel">
              <div className="scan-panel__head">
                <span className="scan-panel__icon">
                  <Keyboard size={18} />
                </span>
                <div>
                  <h2>Kood käepärast?</h2>
                  <p>Sisesta kleepsul olev kood või liigi nimi.</p>
                </div>
              </div>
              <form className="manual-form" onSubmit={submitManual}>
                <label htmlFor="manual-code" className="visually-hidden">
                  Kleepsu kood
                </label>
                <input
                  id="manual-code"
                  type="text"
                  value={manualCode}
                  onChange={(event) => {
                    setManualCode(event.target.value);
                    setManualError(null);
                  }}
                  placeholder="nt KLEEPS-03"
                  autoComplete="off"
                  spellCheck={false}
                />
                <button type="submit" className="btn btn--dark">
                  Ava
                </button>
              </form>
              {manualError && (
                <p className="form-error" role="alert">
                  {manualError}
                </p>
              )}
            </div>

            <div className="scan-panel">
              <div className="scan-panel__head">
                <span className="scan-panel__icon">
                  <ScanLine size={18} />
                </span>
                <div>
                  <h2>Kleeps käepärast?</h2>
                  <p>Proovi demod — vali mõni kaheksast kleepsust.</p>
                </div>
              </div>
              <div className="demo-grid">
                {species.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="demo-chip"
                    onClick={() => goToSpecies(item.id)}
                    style={{ '--chip-paper': item.paper } as React.CSSProperties}
                  >
                    <span className="demo-chip__art">
                      <SpeciesArt id={item.id} />
                    </span>
                    <span className="demo-chip__copy">
                      <small>No. {item.number}</small>
                      <strong>{item.name}</strong>
                    </span>
                    <span className="demo-chip__go" aria-hidden="true">
                      →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="scan-panel scan-panel--muted">
              <button
                type="button"
                className="scan-help-toggle"
                onClick={() => setShowHelp((current) => !current)}
                aria-expanded={showHelp}
              >
                <span>Kuidas QR-koodi skaneerida?</span>
                <span aria-hidden="true">{showHelp ? '−' : '+'}</span>
              </button>
              {showHelp && (
                <ol className="scan-help-list">
                  <li>Hoia kleeps ühtlasel taustal ja heas valguses.</li>
                  <li>Hoia kaamerat 15–25 cm kaugusel, nii et kood mahub raami.</li>
                  <li>Oota paar sekundit — skanner loeb koodi automaatselt.</li>
                  <li>
                    Kui kaamera ei tööta, laadi koodist pilt või sisesta kood käsitsi.
                  </li>
                </ol>
              )}
            </div>

            <div className="scan-side__note">
              <CheckCircle2 size={16} />
              <p>
                Skaneerimine ei salvesta kaadrit ega asukohta. Kogu salvestub ainult
                sinu seadmesse.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
