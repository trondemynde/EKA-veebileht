import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ArrowRight,
  Check,
  Crosshair,
  Info,
  Layers,
  MapPin,
  Navigation,
} from 'lucide-react';
import {
  STATUS_META,
  getSpecies,
  species,
  statusOrder,
  type RedListStatus,
  type SpeciesId,
} from '../data/species';
import { useAuth } from '../lib/auth';
import { useToast } from '../lib/toast';
import { SpeciesArt } from '../components/SpeciesArt';
import { StatusBadge } from '../components/UI';

type StatusFilter = 'all' | 'collected' | RedListStatus;

function createMapIcon(
  id: string,
  number: string,
  color: string,
  collected: boolean,
  selected: boolean,
) {
  return L.divIcon({
    className: 'map-pin-wrap',
    html: `<span class="map-pin${collected ? ' is-collected' : ''}${
      selected ? ' is-selected' : ''
    }" style="--pin:${color}" data-species="${id}"><span class="map-pin__num">${number}</span>${
      collected ? '<span class="map-pin__check">✓</span>' : ''
    }</span>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });
}

function MapCanvas({
  items,
  selectedId,
  onSelect,
  statusFilter,
}: {
  items: typeof species;
  selectedId: SpeciesId | null;
  onSelect: (id: SpeciesId | null) => void;
  statusFilter: StatusFilter;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const userLayerRef = useRef<L.LayerGroup | null>(null);
  const onSelectRef = useRef(onSelect);
  const { collection } = useAuth();
  const { pushToast } = useToast();
  const [locating, setLocating] = useState(false);

  onSelectRef.current = onSelect;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, {
      center: [58.65, 25.5],
      zoom: 7,
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: true,
    });
    mapRef.current = map;

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.scale({ position: 'bottomleft', imperial: false }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);

    map.fitBounds(
      L.latLngBounds(
        species.map((item) => [item.location.lat, item.location.lng] as [number, number]),
      ).pad(0.18),
      { animate: false },
    );

    map.on('click', () => onSelectRef.current(null));
    const timer = window.setTimeout(() => map.invalidateSize(), 120);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      userLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();
    items.forEach((item) => {
      const meta = STATUS_META[item.status];
      const collected = Boolean(collection[item.id]);
      const marker = L.marker([item.location.lat, item.location.lng], {
        icon: createMapIcon(
          item.id,
          item.number,
          meta.color,
          collected,
          selectedId === item.id,
        ),
        title: item.name,
        riseOnHover: true,
        keyboard: true,
        zIndexOffset: selectedId === item.id ? 1000 : 0,
      });
      marker.bindTooltip(item.name, {
        direction: 'top',
        offset: [0, -16],
        opacity: 1,
        className: 'map-tooltip',
      });
      marker.on('click', (event) => {
        L.DomEvent.stopPropagation(event);
        onSelectRef.current(item.id);
      });
      marker.addTo(layer);

      L.circle([item.location.lat, item.location.lng], {
        radius: item.location.radiusKm * 1000,
        color: meta.color,
        weight: selectedId === item.id ? 2 : 1.1,
        opacity: selectedId === item.id ? 0.8 : 0.45,
        fillColor: meta.color,
        fillOpacity: selectedId === item.id ? 0.12 : 0.06,
        dashArray: '4 7',
        interactive: false,
      }).addTo(layer);
    });
  }, [items, selectedId, collection, statusFilter]);

  useEffect(() => {
    if (!selectedId) return;
    const speciesData = getSpecies(selectedId);
    if (!speciesData || !mapRef.current) return;
    mapRef.current.flyTo(
      [speciesData.location.lat, speciesData.location.lng],
      Math.max(mapRef.current.getZoom(), 8),
      { duration: 0.8 },
    );
  }, [selectedId]);

  const locateMe = () => {
    if (!navigator.geolocation) {
      pushToast('See brauser ei toeta asukoha määramist.', { tone: 'error' });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        const map = mapRef.current;
        const layer = userLayerRef.current;
        if (!map || !layer) return;
        layer.clearLayers();
        L.circle([position.coords.latitude, position.coords.longitude], {
          radius: Math.max(position.coords.accuracy, 60),
          color: '#1f3a2c',
          weight: 1,
          fillColor: '#1f3a2c',
          fillOpacity: 0.12,
          dashArray: '3 5',
        }).addTo(layer);
        L.circleMarker([position.coords.latitude, position.coords.longitude], {
          radius: 7,
          color: '#fffdf6',
          weight: 2,
          fillColor: '#1f3a2c',
          fillOpacity: 1,
        })
          .bindTooltip('Sina oled siin', { direction: 'top' })
          .addTo(layer);
        map.flyTo([position.coords.latitude, position.coords.longitude], 9, {
          duration: 0.9,
        });
        pushToast('Asukoht leitud.', {
          message: 'Sinu asukoht on näidatud ainult sinu seadmes.',
          tone: 'info',
        });
      },
      () => {
        setLocating(false);
        pushToast('Asukohta ei õnnestunud määrata.', {
          message: 'Kontrolli brauseri asukohaluba.',
          tone: 'error',
        });
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 },
    );
  };

  return (
    <div className="map-shell">
      <div ref={containerRef} className="map-canvas" aria-label="Eesti kaart liikide leiualadega" />
      <div className="map-overlay map-overlay--top">
        <span className="map-overlay__badge">
          <Layers size={15} />
          {items.length} leiuala
        </span>
        <button type="button" className="map-locate" onClick={locateMe} disabled={locating}>
          {locating ? <Crosshair size={16} className="spin" /> : <Navigation size={16} />}
          {locating ? 'Otsin…' : 'Leia mind'}
        </button>
      </div>
    </div>
  );
}

export function MapPage() {
  const { collection, collectedCount } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initial = searchParams.get('liik');
  const [selectedId, setSelectedId] = useState<SpeciesId | null>(
    initial && getSpecies(initial) ? (initial as SpeciesId) : null,
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const selected = selectedId ? getSpecies(selectedId) : undefined;

  const items = useMemo(() => {
    if (statusFilter === 'all') return species;
    if (statusFilter === 'collected') {
      return species.filter((item) => collection[item.id]);
    }
    return species.filter((item) => item.status === statusFilter);
  }, [statusFilter, collection]);

  useEffect(() => {
    if (selectedId && !items.some((item) => item.id === selectedId)) {
      setSelectedId(null);
    }
  }, [items, selectedId]);

  const select = (id: SpeciesId | null) => {
    setSelectedId(id);
    if (id) {
      setSearchParams({ liik: id }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const filters: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: 'Kõik', count: species.length },
    {
      id: 'collected',
      label: 'Kogutud',
      count: collectedCount,
    },
    ...statusOrder.map((status) => ({
      id: status as StatusFilter,
      label: STATUS_META[status].short,
      count: species.filter((item) => item.status === status).length,
    })),
  ];

  return (
    <div className="page map-page">
      <section className="page-hero">
        <div className="shell">
          <div className="page-hero__top">
            <span className="section-kicker">Kaart</span>
            <span className="page-hero__index">02 / 06</span>
          </div>
          <div className="map-hero">
            <h1>
              Umbkaudne asukoht.
              <br />
              <em>Päris leiud.</em>
            </h1>
            <div>
              <p>
                Kaheksa leiuala üle Eesti. Ringid ei ole täpsed punktid, vaid
                piirkonnad, kus liiki on teadaolevalt kohatud. Nii jääb haruldastele
                putukatele rahu.
              </p>
              <div className="map-legend">
                {statusOrder.map((status) => (
                  <span key={status}>
                    <i style={{ background: STATUS_META[status].color }} />
                    {STATUS_META[status].label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="shell section map-section">
        <div className="map-toolbar">
          <div className="filter-tabs filter-tabs--map" role="group" aria-label="Kaardi filter">
            {filters.map((item) => (
              <button
                key={item.id}
                type="button"
                className={statusFilter === item.id ? 'is-active' : ''}
                onClick={() => setStatusFilter(item.id)}
                aria-pressed={statusFilter === item.id}
              >
                {item.label}
                <span>{item.count}</span>
              </button>
            ))}
          </div>
          <span className="map-toolbar__note">
            <MapPin size={15} /> Vali punkt, et näha liiki
          </span>
        </div>

        <div className="map-layout">
          <MapCanvas
            items={items}
            selectedId={selectedId}
            onSelect={select}
            statusFilter={statusFilter}
          />

          <aside className="map-side">
            {selected ? (
              <div
                className="map-selected"
                style={
                  {
                    '--selected-accent': selected.accent,
                    '--selected-paper': selected.paper,
                  } as React.CSSProperties
                }
              >
                <div className="map-selected__art">
                  <SpeciesArt id={selected.id} />
                </div>
                <div className="map-selected__head">
                  <span className="section-kicker">Valitud kleeps</span>
                  <StatusBadge status={selected.status} withLabel />
                </div>
                <h2>{selected.name}</h2>
                <p className="map-selected__latin">{selected.latin}</p>
                <p className="map-selected__place">
                  <MapPin size={15} />
                  {selected.location.label} · {selected.location.county}
                </p>
                <p className="map-selected__text">{selected.summary}</p>
                <div className="map-selected__meta">
                  <span>{selected.location.radiusKm} km leiuala</span>
                  {collection[selected.id] && (
                    <span className="is-collected">
                      <Check size={14} /> Kogus
                    </span>
                  )}
                </div>
                <Link to={`/liik/${selected.id}`} className="btn btn--primary btn--small">
                  Ava liigi lugu <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="map-intro">
                <span className="map-intro__mark">✳</span>
                <span className="section-kicker">Kuidas lugeda</span>
                <h2>Vali kaardilt üks punkt.</h2>
                <p>
                  Iga punkt tähistab ühte kleepsu ja selle liigi üldistatud leiuala.
                  Ringi suurus näitab, kui laial alal liiki otsida võib.
                </p>
                <div className="map-intro__hint">
                  <Crosshair size={16} />
                  Punktid on ligikaudsed kaardil, mitte looduses.
                </div>
              </div>
            )}

            <div className="map-list">
              <div className="map-list__head">
                <span>Leiualad</span>
                <span>{items.length}</span>
              </div>
              <div className="map-list__items">
                {items.length === 0 && (
                  <p className="map-list__empty">
                    Selles filtris ei ole ühtegi leiuala. Kogumiseks skaneeri mõni
                    kleeps.
                  </p>
                )}
                {items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`map-list__item${selectedId === item.id ? ' is-active' : ''}`}
                    onClick={() => select(item.id)}
                  >
                    <span
                      className="map-list__art"
                      style={{ background: item.paper }}
                    >
                      <SpeciesArt id={item.id} />
                    </span>
                    <span className="map-list__copy">
                      <small>
                        No. {item.number} · {item.location.county}
                      </small>
                      <strong>{item.name}</strong>
                    </span>
                    <span
                      className="map-list__status"
                      style={{ background: STATUS_META[item.status].color }}
                      aria-label={STATUS_META[item.status].label}
                    />
                    {collection[item.id] && (
                      <span className="map-list__check" aria-label="Kogutud">
                        <Check size={13} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <div className="map-disclaimer">
          <span className="map-disclaimer__icon">
            <Info size={18} />
          </span>
          <div>
            <strong>Miks ei näita me täpseid asukohti?</strong>
            <p>
              Haruldaste putukate täpsed leiukohad on tundlik info. Kogujad,
              fotograafid ja kinnisvaraarendajad võivad sobiva elupaiga kiiresti
              kahjustada. Seetõttu näitame ainult maakonda või üldistatud piirkonda —
              ja sedagi demoandmetena.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
