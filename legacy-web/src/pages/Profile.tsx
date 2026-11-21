import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Leaf,
  LoaderCircle,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserRound,
} from 'lucide-react';
import { species } from '../data/species';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { SpeciesArt } from '../components/SpeciesArt';
import { ProgressRing } from '../components/UI';

type Mode = 'login' | 'signup';

function formatDate(value: string): string {
  try {
    return new Intl.DateTimeFormat('et-EE', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function AuthForm() {
  const { login, signup, demoLogin, collectedCount } = useAuth();
  const { pushToast } = useToast();
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        pushToast('Tere tulemast tagasi!', {
          message: 'Sinu kogu on nüüd selle kontoga seotud.',
        });
      } else {
        await signup(name, email, password);
        pushToast('Konto loodud!', {
          message:
            collectedCount > 0
              ? 'Külaliskogu liideti sinu uue kontoga.'
              : 'Nüüd võid hakata kleepse koguma.',
        });
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Midagi läks valesti.');
    } finally {
      setLoading(false);
    }
  };

  const startDemo = async () => {
    setError(null);
    setLoading(true);
    try {
      await demoLogin();
      pushToast('Demo-koguja on sees.', {
        message: 'Kõik toimib täpselt nagu päris kontol — ainult selles seadmes.',
      });
    } catch {
      setError('Demokonto avamine ebaõnnestus.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-tabs" role="group" aria-label="Konto valik">
        <button
          type="button"
          aria-pressed={mode === 'login'}
          className={mode === 'login' ? 'is-active' : ''}
          onClick={() => {
            setMode('login');
            setError(null);
          }}
        >
          Logi sisse
        </button>
        <button
          type="button"
          aria-pressed={mode === 'signup'}
          className={mode === 'signup' ? 'is-active' : ''}
          onClick={() => {
            setMode('signup');
            setError(null);
          }}
        >
          Loo konto
        </button>
      </div>

      <form className="auth-form" onSubmit={submit}>
        {mode === 'signup' && (
          <div className="field">
            <label htmlFor="auth-name">Nimi</label>
            <span className="field__input">
              <UserRound size={17} />
              <input
                id="auth-name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Kuidas sind kutsuda?"
                autoComplete="name"
                required
              />
            </span>
          </div>
        )}
        <div className="field">
          <label htmlFor="auth-email">E-post</label>
          <span className="field__input">
            <Mail size={17} />
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="sina@näiteks.ee"
              autoComplete="email"
              required
            />
          </span>
        </div>
        <div className="field">
          <label htmlFor="auth-password">Parool</label>
          <span className="field__input">
            <KeyRound size={17} />
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={mode === 'signup' ? 'Vähemalt 6 tähemärki' : 'Sinu parool'}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              minLength={mode === 'signup' ? 6 : undefined}
              required
            />
            <button
              type="button"
              className="field__toggle"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? 'Peida parool' : 'Näita parooli'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </span>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn--primary auth-submit" disabled={loading}>
          {loading ? <LoaderCircle size={18} className="spin" /> : null}
          {mode === 'login' ? 'Logi sisse' : 'Loo konto'}
          {!loading && <ArrowRight size={17} />}
        </button>
      </form>

      <div className="auth-divider">
        <span>või</span>
      </div>

      <button type="button" className="btn btn--ghost auth-demo" onClick={startDemo} disabled={loading}>
        <Sparkles size={17} />
        Proovi demokontoga
      </button>

      {collectedCount > 0 && (
        <p className="auth-merge">
          <Leaf size={15} />
          Külaliskogus on {collectedCount} liiki. Need liidetakse sinu kontoga.
        </p>
      )}

      <p className="auth-note">
        <ShieldCheck size={15} />
        See on demo: konto ja kogu hoitakse ainult selle seadme brauseris. Ära kasuta
        päris parooli.
      </p>
    </div>
  );
}

function ProfileView() {
  const { user, collection, collectedCount, logout, clearCollection } = useAuth();
  const { pushToast } = useToast();

  const recent = useMemo(
    () =>
      species
        .filter((item) => collection[item.id])
        .sort(
          (a, b) =>
            new Date(collection[b.id].at).getTime() - new Date(collection[a.id].at).getTime(),
        ),
    [collection],
  );

  const scanCount = Object.values(collection).filter((entry) => entry.via === 'scan').length;

  if (!user) return null;

  return (
    <div className="profile-view">
      <div className="profile-card">
        <div className="profile-card__head">
          <span className="profile-avatar" aria-hidden="true">
            {user.name.trim().charAt(0).toUpperCase()}
          </span>
          <div>
            <span className="section-kicker">Koguja profiil</span>
            <h1>{user.name}</h1>
            <p>{user.email}</p>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={() => {
              logout();
              pushToast('Oled välja logitud.', {
                message: 'Külaliskogu on nüüd tühi, kuni uuesti sisse logid.',
                tone: 'info',
              });
            }}
          >
            <LogOut size={16} /> Logi välja
          </button>
        </div>

        <div className="profile-stats">
          <div className="profile-stat">
            <span>Kogutud</span>
            <strong>
              {collectedCount}
              <small>/{species.length}</small>
            </strong>
          </div>
          <div className="profile-stat">
            <span>Skaneeritud</span>
            <strong>{scanCount}</strong>
          </div>
          <div className="profile-stat">
            <span>Liitunud</span>
            <strong className="profile-stat__date">{formatDate(user.createdAt)}</strong>
          </div>
          <div className="profile-stat profile-stat--ring">
            <ProgressRing value={collectedCount} total={species.length} size={78} stroke={4} />
          </div>
        </div>

        <div className="profile-actions">
          <Link to="/skaneeri" className="btn btn--primary">
            <Camera size={17} /> Skaneeri kleeps
          </Link>
          <Link to="/kogu" className="btn btn--ghost">
            Ava kogu <ArrowRight size={16} />
          </Link>
          <Link to="/kleebised" className="btn btn--ghost">
            Kleepsuleht
          </Link>
        </div>
      </div>

      <div className="profile-recent">
        <div className="profile-recent__head">
          <div>
            <span className="section-kicker">Viimati lisatud</span>
            <h2>Sinu kogus</h2>
          </div>
          <Link to="/kogu" className="text-link">
            Kõik liigid <ArrowRight size={15} />
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="profile-empty">
            <Sparkles size={20} />
            <p>
              Kogus on veel vaikne. Skaneeri esimene kleeps või lisa mõni liik käsitsi.
            </p>
            <Link to="/kogu" className="text-link">
              Vali esimene liik <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="profile-recent__list">
            {recent.map((item) => (
              <Link key={item.id} to={`/liik/${item.id}`} className="profile-recent__item">
                <span className="profile-recent__art" style={{ background: item.paper }}>
                  <SpeciesArt id={item.id} />
                </span>
                <span>
                  <strong>{item.name}</strong>
                  <small>
                    {collection[item.id].via === 'scan' ? 'Skaneeritud' : 'Lisatud käsitsi'} ·{' '}
                    {formatDate(collection[item.id].at)}
                  </small>
                </span>
                <Check size={15} />
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="profile-danger">
        <div>
          <strong>Konto andmed</strong>
          <p>
            Kogu ja konto asuvad selle brauseri localStorage'is. Kui tühjendad
            brauseri andmed, kaob ka kogu. See on demo, mitte päris kontosüsteem.
          </p>
        </div>
        <button
          type="button"
          className="btn btn--danger btn--small"
          onClick={() => {
            if (
              window.confirm(
                'Kas oled kindel? Kogu tühjendamine eemaldab kõik kogutud liigid.',
              )
            ) {
              clearCollection();
              pushToast('Kogu on tühjendatud.', { tone: 'info' });
            }
          }}
        >
          <Trash2 size={15} /> Tühjenda kogu
        </button>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="page profile-page">
      <section className="page-hero">
        <div className="shell">
          <div className="page-hero__top">
            <span className="section-kicker">Profiil</span>
            <span className="page-hero__index">05 / 06</span>
          </div>
          {user ? (
            <ProfileView />
          ) : (
            <div className="login-layout">
              <div className="login-copy">
                <h1>
                  Sinu kogu
                  <br />
                  <em>jääb alles.</em>
                </h1>
                <p>
                  KLEEPSi konto on lihtne: nimi, e-post ja parool. Kogu, skaneerimised
                  ja avastatud liigid jäävad sinu kontoga seotuks.
                </p>
                <ul className="login-benefits">
                  <li>
                    <span>
                      <Check size={14} />
                    </span>
                    Kogu püsib ka siis, kui brauseri andmed kustuvad.
                  </li>
                  <li>
                    <span>
                      <Check size={14} />
                    </span>
                    Külaliskogu liidetakse automaatselt sinu kontoga.
                  </li>
                  <li>
                    <span>
                      <Check size={14} />
                    </span>
                    Näed, millised liigid on veel avastamata.
                  </li>
                </ul>
                <div className="login-quote">
                  <span aria-hidden="true">✳</span>
                  <p>
                    „Kõige parem kogu on see, mis paneb sind õue minema.“
                    <small>KLEEPSi välitööde käsiraamat</small>
                  </p>
                </div>
              </div>
              <AuthForm />
            </div>
          )}
        </div>
      </section>

      {!user && (
        <section className="shell section login-footnote">
          <div>
            <span className="section-kicker">Miks konto?</span>
            <h2>Kogumine on isiklik.</h2>
          </div>
          <p>
            Ilma kontota saad kõike proovida, aga kogu elab ainult selles brauseris.
            Konto annab kogule nime ja koha. Päris tootes oleks siin serveripoolne
            autentimine — see demo kasutab demo lihtsuse huvides lokaalset salvestust.
          </p>
          <Link to="/info#privaatsus" className="text-link">
            Privaatsusest <ArrowRight size={15} />
          </Link>
        </section>
      )}
    </div>
  );
}
