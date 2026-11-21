import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Camera,
  Map,
  Sticker,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { species } from '../data/species';

function LogoMark() {
  return (
    <span className="logo-mark" aria-hidden="true">
      <svg viewBox="0 0 44 44" focusable="false">
        <circle cx="22" cy="22" r="21" fill="currentColor" />
        <path
          d="M14.5 14.5 C18.5 18.5 18.5 25.5 14.5 29.5 M29.5 14.5 C25.5 18.5 25.5 25.5 29.5 29.5"
          fill="none"
          stroke="var(--paper)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M22 11.5 C22 16 22 28 22 32.5 M17.5 16.5 C19.5 18.4 20.5 20.4 20.5 22 C20.5 23.6 19.5 25.6 17.5 27.5 M26.5 16.5 C24.5 18.4 23.5 20.4 23.5 22 C23.5 23.6 24.5 25.6 26.5 27.5"
          fill="none"
          stroke="var(--paper)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M18.5 11 C17 9 15.2 8.2 13.4 8 M25.5 11 C27 9 28.8 8.2 30.6 8"
          fill="none"
          stroke="var(--paper)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="13.2" cy="8" r="1.2" fill="var(--paper)" />
        <circle cx="30.8" cy="8" r="1.2" fill="var(--paper)" />
      </svg>
    </span>
  );
}

export function Header() {
  const { user, collectedCount } = useAuth();
  const location = useLocation();
  const onScan = location.pathname === '/skaneeri';

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="brand" aria-label="KLEEPS — avaleht">
          <LogoMark />
          <span className="brand__text">
            <strong>KLEEPS</strong>
            <small>Punase nimestiku putukakogu</small>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Põhinavigatsioon">
          <NavLink to="/kogu" className={({ isActive }) => (isActive ? 'is-active' : '')}>
            Kogu
          </NavLink>
          <NavLink to="/kaart" className={({ isActive }) => (isActive ? 'is-active' : '')}>
            Kaart
          </NavLink>
          <NavLink
            to="/skaneeri"
            className={({ isActive }) => `desktop-nav__scan${isActive ? ' is-active' : ''}`}
          >
            <Camera size={16} strokeWidth={2} />
            Skaneeri
          </NavLink>
          <NavLink to="/kleebised" className={({ isActive }) => (isActive ? 'is-active' : '')}>
            Kleebised
          </NavLink>
          <NavLink to="/info" className={({ isActive }) => (isActive ? 'is-active' : '')}>
            Info
          </NavLink>
        </nav>

        <div className="site-header__actions">
          <Link to="/kogu" className="header-progress" aria-label={`Kogus ${collectedCount} liiki ${species.length}-st`}>
            <span className="header-progress__bar" aria-hidden="true">
              <span style={{ width: `${(collectedCount / species.length) * 100}%` }} />
            </span>
            <span className="header-progress__label">
              <strong>{collectedCount}</strong>/{species.length}
            </span>
          </Link>
          <Link
            to="/profiil"
            className={`avatar-button${user ? ' avatar-button--user' : ''}`}
            aria-label={user ? `Profiil: ${user.name}` : 'Logi sisse'}
          >
            {user ? (
              <span aria-hidden="true">{user.name.trim().charAt(0).toUpperCase()}</span>
            ) : (
              <UserRound size={19} strokeWidth={1.9} aria-hidden="true" />
            )}
          </Link>
        </div>
      </div>
      <div className={`scan-progress${onScan ? ' is-visible' : ''}`} aria-hidden="true" />
    </header>
  );
}

export function MobileNav() {
  const { user } = useAuth();
  return (
    <nav className="mobile-nav" aria-label="Mobiilinavigatsioon">
      <NavLink to="/kogu" className={({ isActive }) => (isActive ? 'is-active' : '')}>
        <BookOpen size={21} strokeWidth={1.8} />
        <span>Kogu</span>
      </NavLink>
      <NavLink to="/kaart" className={({ isActive }) => (isActive ? 'is-active' : '')}>
        <Map size={21} strokeWidth={1.8} />
        <span>Kaart</span>
      </NavLink>
      <NavLink
        to="/skaneeri"
        className={({ isActive }) => `mobile-nav__scan${isActive ? ' is-active' : ''}`}
        aria-label="Skaneeri kleeps"
      >
        <span className="mobile-nav__scan-ring">
          <Camera size={24} strokeWidth={1.9} />
        </span>
        <span>Skaneeri</span>
      </NavLink>
      <NavLink to="/kleebised" className={({ isActive }) => (isActive ? 'is-active' : '')}>
        <Sticker size={21} strokeWidth={1.8} />
        <span>Kleebised</span>
      </NavLink>
      <NavLink to="/profiil" className={({ isActive }) => (isActive ? 'is-active' : '')}>
        <UserRound size={21} strokeWidth={1.8} />
        <span>{user ? 'Profiil' : 'Logi sisse'}</span>
      </NavLink>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Link to="/" className="brand brand--footer">
            <LogoMark />
            <span className="brand__text">
              <strong>KLEEPS</strong>
              <small>Kogu Eesti väikseim rahvas.</small>
            </span>
          </Link>
          <p>
            Kaheksa Eesti punase nimestiku putukat, üks taskusuurune kogumisalbum.
            Skaneeri kleeps, loe liigi lugu ja pane ta oma kogusse.
          </p>
        </div>
        <div className="site-footer__col">
          <span className="site-footer__label">Avasta</span>
          <Link to="/kogu">Kogu</Link>
          <Link to="/kaart">Kaart</Link>
          <Link to="/skaneeri">Skaneeri</Link>
          <Link to="/kleebised">Kleebised</Link>
        </div>
        <div className="site-footer__col">
          <span className="site-footer__label">Info</span>
          <Link to="/info">Projektist</Link>
          <Link to="/info#andmed">Andmed ja allikad</Link>
          <Link to="/info#privaatsus">Privaatsus</Link>
          <a href="https://kliimaministeerium.ee/eesti-punane-nimestik" target="_blank" rel="noreferrer">
            Eesti punane nimestik
          </a>
        </div>
        <div className="site-footer__note">
          <span className="site-footer__label">Demo</span>
          <p>
            See on EKA kursuse jaoks loodud demorakendus. Asukohad on üldistatud ega
            näita täpseid leiukohti.
          </p>
          <p className="site-footer__small">© 2026 KLEEPS · Tehtud Eestis</p>
        </div>
      </div>
      <div className="site-footer__marquee" aria-hidden="true">
        <span>
          KRIITILISES SEISUNDIS ✳ VÄLJASUREMISOHUS ✳ OHUALTID ✳ KOGU ✳ KLEEPS ✳
        </span>
        <span>
          KRIITILISES SEISUNDIS ✳ VÄLJASUREMISOHUS ✳ OHUALTID ✳ KOGU ✳ KLEEPS ✳
        </span>
      </div>
    </footer>
  );
}
