import type { SkillId } from '../data/catalog';
import type { BlessingId, DungeonId } from '../data/dungeons';
import { SLIME_CATALOG, type SlimeId } from '../data/slimes';

export function SkillBadgeIcon({ id, size = 24 }: { id: SkillId; size?: number }) {
  switch (id) {
    case 'meteor':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <defs>
            <linearGradient id="g-met" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fef08a" />
              <stop offset="0.45" stopColor="#f97316" />
              <stop offset="1" stopColor="#dc2626" />
            </linearGradient>
          </defs>
          <path d="M27 5L14 14L18 18L27 5Z" fill="#fde047" opacity="0.85" />
          <path d="M23 4L9 13L15 19L23 4Z" fill="#fb923c" opacity="0.65" />
          <circle cx="12" cy="20" r="8" fill="url(#g-met)" stroke="#7c2d12" strokeWidth="1.8" />
          <circle cx="10" cy="18" r="2.6" fill="#fef9c3" />
        </svg>
      );
    case 'lightning':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path
            d="M18.5 3L7 17.5H15L13 29L25 14H17L18.5 3Z"
            fill="#38bdf8"
            stroke="#e0f2fe"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M17.2 7L10.5 16H16.2L14.8 24.5L21.8 15.5H16.5L17.2 7Z" fill="#ffffff" opacity="0.8" />
        </svg>
      );
    case 'frost':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path
            d="M16 3V29M4.7 9.5L27.3 22.5M27.3 9.5L4.7 22.5"
            stroke="#7dd3fc"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <polygon points="16,9 21,16 16,23 11,16" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
        </svg>
      );
    case 'barrage':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="22" cy="10" r="5" fill="#4ade80" stroke="#14532d" strokeWidth="1.6" />
          <circle cx="11" cy="14" r="4.5" fill="#86efac" stroke="#14532d" strokeWidth="1.6" />
          <circle cx="17" cy="22" r="5.5" fill="#22c55e" stroke="#14532d" strokeWidth="1.6" />
          <circle cx="15.5" cy="20.5" r="1.8" fill="#ffffff" />
          <circle cx="20.8" cy="8.8" r="1.5" fill="#ffffff" />
        </svg>
      );
    case 'rage':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path
            d="M16 3C16 3 24 10 24 18C24 23 20.5 28 16 28C11.5 28 8 23 8 18C8 14 10.5 11 12 9C12 12 13.5 13 14.5 13C14 9 16 3 16 3Z"
            fill="#f43f5e"
            stroke="#881337"
            strokeWidth="1.8"
          />
          <path
            d="M16 13C16 13 20 16.5 20 20.5C20 23 18.2 25 16 25C13.8 25 12 23 12 20.5C12 18 14 15.5 16 13Z"
            fill="#fde047"
          />
        </svg>
      );
    case 'poison':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <path
            d="M12 5H20V9L25 21C26 24 24 27 20.8 27H11.2C8 27 6 24 7 21L12 9V5Z"
            fill="#a3e635"
            stroke="#365314"
            strokeWidth="1.8"
          />
          <rect x="11" y="3.5" width="10" height="3" rx="1.5" fill="#d9f99d" stroke="#365314" strokeWidth="1.4" />
          <circle cx="13" cy="20" r="2.2" fill="#ecfccb" />
          <circle cx="18.5" cy="22" r="1.6" fill="#ecfccb" />
        </svg>
      );
  }
}

export function SlimeMiniIcon({ id, size = 30 }: { id: SlimeId; size?: number }) {
  const palette: Partial<Record<SlimeId, { main: string; hi: string; rim: string }>> = {
    emerald: { main: '#4ade80', hi: '#bbf7d0', rim: '#14532d' },
    flame: { main: '#fb923c', hi: '#fed7aa', rim: '#7c2d12' },
    frost: { main: '#38bdf8', hi: '#e0f2fe', rim: '#0c4a6e' },
    thunder: { main: '#facc15', hi: '#fef9c3', rim: '#713f12' },
    shadow: { main: '#c084fc', hi: '#f3e8ff', rim: '#3b0764' },
  };
  const def = SLIME_CATALOG.find(s => s.id === id)!;
  const p = palette[id] ?? { main: '#' + def.auraColor.toString(16).padStart(6, '0'), hi: '#fff', rim: '#533943' };
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <path
        d="M5 25C4 15 10 6 18 6C26 6 32 15 31 25C30 30 24 31 18 31C12 31 6 30 5 25Z"
        fill={p.main}
        stroke={p.rim}
        strokeWidth="2.2"
      />
      <ellipse cx="13" cy="13" rx="4.5" ry="2.4" transform="rotate(-22 13 13)" fill={p.hi} opacity="0.9" />
      <circle cx="14.5" cy="20" r="2.2" fill="#1a1411" />
      <circle cx="22.5" cy="20" r="2.2" fill="#1a1411" />
      <circle cx="15.2" cy="19.2" r="0.8" fill="#fff" />
      <circle cx="23.2" cy="19.2" r="0.8" fill="#fff" />
      <path d="M16.5 23.5Q18.5 25.5 20.5 23.5" stroke="#1a1411" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function BlessingGlyph({ id, size = 16 }: { id: BlessingId; size?: number }) {
  if (id === 'atk') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path d="M18.5 3.5L20.5 5.5L9.5 16.5L7.5 14.5L18.5 3.5Z" fill="#fb923c" stroke="#fff7ed" strokeWidth="1.3" />
        <path d="M6 13L11 18M4.5 19.5L8 16" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'gold') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="8.5" fill="#facc15" stroke="#92400e" strokeWidth="1.6" />
        <circle cx="12" cy="12" r="5" stroke="#fef9c3" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M13 2L4 14H11L10 22L20 10H13L13 2Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.3" strokeLinejoin="round" />
    </svg>
  );
}

export function DungeonCrestIcon({ id, size = 26 }: { id: DungeonId; size?: number }) {
  if (id === 'boss_rush') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path d="M6 22L10 8L16 14L22 8L26 22H6Z" fill="#facc15" stroke="#7f1d1d" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="16" cy="19" r="2.2" fill="#ef4444" />
      </svg>
    );
  }
  if (id === 'gold_rush') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <circle cx="14" cy="18" r="8" fill="#facc15" stroke="#92400e" strokeWidth="2" />
        <circle cx="20" cy="14" r="7" fill="#fde047" stroke="#92400e" strokeWidth="2" />
        <circle cx="20" cy="14" r="3" fill="#fef9c3" />
      </svg>
    );
  }
  if (id === 'village_raid') {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
        <path d="M6 26V12H10V8H14V12H18V8H22V12H26V26H6Z" fill="#a7f3d0" stroke="#065f46" strokeWidth="2" />
        <rect x="13" y="18" width="6" height="8" rx="3" fill="#065f46" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path d="M7 11C11 6 21 6 25 11L21 15C18 12 14 12 11 15L7 11Z" fill="#e9d5ff" stroke="#4c1d95" strokeWidth="2" />
      <path d="M16 12V27" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
