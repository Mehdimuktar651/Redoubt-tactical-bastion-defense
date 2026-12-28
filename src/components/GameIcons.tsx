import { EnemyType, PowerId, TurretType } from '../game/types';

interface IconProps {
  className?: string;
}

export function RedoubtEmblemIcon({ className = 'h-6 w-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <polygon
        points="14,4 26,4 36,14 36,26 26,36 14,36 4,26 4,14"
        fill="#131C2D"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <polygon
        points="16,10 24,10 30,16 30,24 24,30 16,30 10,24 10,16"
        fill="#0B111E"
        stroke="#475569"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="20" r="5" fill="#F59E0B" />
      <circle cx="20" cy="20" r="2" fill="#0B111E" />
    </svg>
  );
}

export function TurretIcon({
  type,
  className = 'h-4 w-4',
}: {
  type: TurretType;
  className?: string;
}) {
  switch (type) {
    case 'autocannon':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect x="11" y="3" width="2.5" height="9" rx="0.5" fill="currentColor" />
          <rect x="15" y="3" width="2.5" height="9" rx="0.5" fill="currentColor" />
          <circle cx="14" cy="14" r="6" fill="#0B111E" stroke="currentColor" strokeWidth="2" />
          <circle cx="14" cy="14" r="2" fill="currentColor" />
        </svg>
      );
    case 'arc_coil':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'mortar':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect
            x="6"
            y="4"
            width="12"
            height="14"
            rx="2"
            transform="rotate(20 12 12)"
            fill="#0B111E"
            stroke="currentColor"
            strokeWidth="2"
          />
          <circle cx="12" cy="12" r="3" fill="currentColor" />
        </svg>
      );
    case 'cryo_spire':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 3V21M3 12H21M5.6 5.6L18.4 18.4M18.4 5.6L5.6 18.4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="3.5" fill="#0B111E" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
  }
}

export function HostileIcon({
  type,
  color,
  className = 'h-7 w-7',
}: {
  type: EnemyType;
  color: string;
  className?: string;
}) {
  switch (type) {
    case 'scout':
    case 'sapper':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <polygon
            points="21,12 5,5 9,12 5,19"
            fill={color}
            stroke="#0B111E"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'drone':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <polygon
            points="20,12 12,4 4,12 12,20"
            fill={color}
            stroke="#0B111E"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M18 6A8 8 0 0 1 18 18" stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'bruiser':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <polygon
            points="12,4 19,8 19,16 12,20 5,16 5,8"
            fill={color}
            stroke="#0B111E"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M17 5A9 9 0 0 1 17 19" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'dreadnought':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <rect
            x="4"
            y="5"
            width="16"
            height="14"
            rx="1.5"
            fill={color}
            stroke="#0B111E"
            strokeWidth="1.5"
          />
          <circle cx="12" cy="12" r="3.5" fill="#0B111E" />
          <path d="M19 4A10 10 0 0 1 19 20" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}

export function PowerIcon({
  id,
  className = 'h-4 w-4',
}: {
  id: PowerId;
  className?: string;
}) {
  switch (id) {
    case 'kinetic_strike':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.8" strokeDasharray="3 2" />
          <path d="M12 2V9M12 15V22M2 12H9M15 12H22" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
        </svg>
      );
    case 'stasis_field':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <polygon
            points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'hull_repair':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <polygon
            points="12,3 20,7 20,14 12,21 4,14 4,7"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M12 8V16M8 12H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
  }
}
