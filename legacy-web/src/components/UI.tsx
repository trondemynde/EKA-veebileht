import { Link } from 'react-router-dom';
import { Check, LockKeyhole } from 'lucide-react';
import { STATUS_META, type RedListStatus, type Species } from '../data/species';
import { SpeciesArt } from './SpeciesArt';

export function StatusBadge({
  status,
  variant = 'soft',
  withLabel = false,
}: {
  status: RedListStatus;
  variant?: 'soft' | 'solid';
  withLabel?: boolean;
}) {
  const meta = STATUS_META[status];
  return (
    <span className={`status-badge status-badge--${variant}`} style={{ '--status-color': meta.color } as React.CSSProperties}>
      <span className="status-badge__dot" aria-hidden="true" />
      <span className="status-badge__code">{meta.short}</span>
      {withLabel && <span className="status-badge__label">{meta.label}</span>}
    </span>
  );
}

export function ProgressRing({
  value,
  total,
  size = 54,
  stroke = 4,
}: {
  value: number;
  total: number;
  size?: number;
  stroke?: number;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, Math.max(0, value / total));
  return (
    <span className="progress-ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          opacity=".14"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - progress)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="progress-ring__text">
        {value}
        <small>/{total}</small>
      </span>
    </span>
  );
}

export function SpeciesCard({
  species,
  collected,
  index = 0,
}: {
  species: Species;
  collected: boolean;
  index?: number;
}) {
  return (
    <Link
      to={`/liik/${species.id}`}
      className={`species-card${collected ? ' is-collected' : ' is-locked'}`}
      style={
        {
          '--card-accent': species.accent,
          '--card-deep': species.accentDeep,
          '--card-paper': species.paper,
          '--delay': `${index * 45}ms`,
        } as React.CSSProperties
      }
    >
      <div className="species-card__head">
        <span className="species-card__number">No. {species.number}</span>
        <StatusBadge status={species.status} />
      </div>
      <div className="species-card__art">
        <span className="species-card__disc" aria-hidden="true" />
        <SpeciesArt id={species.id} />
        {!collected && (
          <span className="species-card__lock" aria-hidden="true">
            <LockKeyhole size={16} />
          </span>
        )}
      </div>
      <div className="species-card__body">
        <span className="species-card__group">{species.group}</span>
        <h3>{species.name}</h3>
        <p className="species-card__latin">{species.latin}</p>
      </div>
      <div className="species-card__foot">
        {collected ? (
          <span className="collected-stamp">
            <Check size={14} strokeWidth={2.5} /> Kogutud
          </span>
        ) : (
          <span className="species-card__hint">Vaata liiki</span>
        )}
        <span className="species-card__arrow" aria-hidden="true">
          ↗
        </span>
      </div>
    </Link>
  );
}
