import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { Header, Footer, MobileNav } from './components/Layout';
import { AuthProvider } from './lib/auth';
import { ToastProvider } from './lib/toast';
import { HomePage } from './pages/Home';
import { CollectionPage } from './pages/Collection';
import { StickersPage } from './pages/Stickers';
import { SpeciesPage } from './pages/Species';
import { ProfilePage } from './pages/Profile';
import { InfoPage } from './pages/Info';
import { ArrowLeft } from 'lucide-react';
import { getSpecies } from './data/species';

const MapPage = lazy(() => import('./pages/MapPage').then((module) => ({ default: module.MapPage })));
const ScanPage = lazy(() => import('./pages/Scan').then((module) => ({ default: module.ScanPage })));

const PAGE_TITLES: Record<string, string> = {
  '/': 'KLEEPS — Eesti punase nimestiku putukakogu',
  '/kogu': 'Sinu kogu — KLEEPS',
  '/kaart': 'Leiualade kaart — KLEEPS',
  '/skaneeri': 'Skaneeri kleeps — KLEEPS',
  '/kleebised': 'Kleepsuleht — KLEEPS',
  '/profiil': 'Profiil — KLEEPS',
  '/info': 'Projektist ja andmetest — KLEEPS',
};

function PageLoader() {
  return (
    <div className="page-loader shell" role="status">
      <span className="page-loader__mark" aria-hidden="true">
        ✳
      </span>
      <span>Laen vaadet…</span>
    </div>
  );
}

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const speciesMatch = pathname.match(/^\/liik\/([^/]+)$/);
    const species = speciesMatch ? getSpecies(speciesMatch[1]) : undefined;
    document.title = species
      ? `${species.name} — KLEEPS`
      : (PAGE_TITLES[pathname] ?? 'KLEEPS — Eesti punase nimestiku putukakogu');

    if (hash) {
      const id = decodeURIComponent(hash.replace(/^#/, ''));
      const timer = window.setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        window.scrollTo(0, 0);
      }, 80);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);
  return null;
}

function NotFoundPage() {
  return (
    <div className="page not-found shell">
      <span className="not-found__mark">✳</span>
      <span className="section-kicker">404</span>
      <h1>See leht lendas minema.</h1>
      <p>
        Võib-olla oli aadressis trükiviga. Kogu ja kaart on aga alles — mine vaata
        sealt edasi.
      </p>
      <div className="not-found__actions">
        <Link to="/kogu" className="btn btn--primary">
          <ArrowLeft size={17} /> Ava kogu
        </Link>
        <Link to="/" className="btn btn--ghost">
          Avaleht
        </Link>
      </div>
    </div>
  );
}

export function App() {
  return (
    <HashRouter>
      <ScrollManager />
      <ToastProvider>
        <AuthProvider>
          <a
            href="#main-content"
            className="skip-link"
            onClick={(event) => {
              event.preventDefault();
              const main = document.getElementById('main-content');
              main?.focus();
              main?.scrollIntoView({ block: 'start' });
            }}
          >
            Hüppa sisu juurde
          </a>
          <Header />
          <main id="main-content" tabIndex={-1}>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/kogu" element={<CollectionPage />} />
                <Route path="/kaart" element={<MapPage />} />
                <Route path="/skaneeri" element={<ScanPage />} />
                <Route path="/kleebised" element={<StickersPage />} />
                <Route path="/liik/:id" element={<SpeciesPage />} />
                <Route path="/profiil" element={<ProfilePage />} />
                <Route path="/info" element={<InfoPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <MobileNav />
        </AuthProvider>
      </ToastProvider>
    </HashRouter>
  );
}
