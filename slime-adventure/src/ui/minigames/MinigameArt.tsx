import type { CSSProperties } from 'react';

type ArtProps = {
  size?: number;
  className?: string;
  style?: CSSProperties;
};

export function BackArrowIcon({ size = 16, style, className }: ArtProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="#513047"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ verticalAlign: 'middle', flexShrink: 0, ...style }}
      aria-hidden
    >
      <path d="M15 5L8 12L15 19" />
      <path d="M9 12H20" />
    </svg>
  );
}

export function MonopolyPawnIcon({ size = 22, style, className }: ArtProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      className={className}
      style={{ verticalAlign: 'middle', flexShrink: 0, ...style }}
      aria-hidden
    >
      <ellipse cx="16" cy="28" rx="9" ry="2.5" fill="rgba(74,53,39,0.2)" />
      <path
        d="M6 21C6 12 10 8 16 8C22 8 26 12 26 21C26 25 22 27 16 27C10 27 6 25 6 21Z"
        fill="#4be382"
        stroke="#513047"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M10 13C11.5 11 14 10.5 16 10.5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="12.5" cy="18" r="1.7" fill="#513047" />
      <circle cx="19.5" cy="18" r="1.7" fill="#513047" />
      <path d="M14 21Q16 23 18 21" stroke="#513047" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M12 8L14 4L16 7L18 4L20 8Z" fill="#ffd161" stroke="#513047" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

const DICE_PIPS: Record<number, Array<[number, number]>> = {
  1: [[16, 16]],
  2: [[10, 10], [22, 22]],
  3: [[10, 10], [16, 16], [22, 22]],
  4: [[10, 10], [22, 10], [10, 22], [22, 22]],
  5: [[10, 10], [22, 10], [16, 16], [10, 22], [22, 22]],
  6: [[10, 9], [22, 9], [10, 16], [22, 16], [10, 23], [22, 23]],
};

export function DiceFaceIcon({ value, size = 38 }: { value: number; size?: number }) {
  const pips = DICE_PIPS[Math.max(1, Math.min(6, value))] ?? DICE_PIPS[1];
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} style={{ flexShrink: 0 }} aria-hidden>
      <rect
        x="2.5"
        y="2.5"
        width="27"
        height="27"
        rx="7"
        fill="#fffdf7"
        stroke="#513047"
        strokeWidth="2.4"
      />
      <rect x="4.5" y="4.5" width="23" height="4" rx="2" fill="#ffe7a3" opacity="0.55" />
      {pips.map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={value === 1 ? 3.5 : 2.3}
          fill={value === 1 ? '#e0486c' : '#513047'}
        />
      ))}
    </svg>
  );
}

export function DeepSeaShellIcon({ size = 34, style }: ArtProps) {
  return (
    <svg viewBox="0 0 36 36" width={size} height={size} style={style} aria-hidden>
      <path
        d="M6 22C6 12 12 7 18 7C24 7 30 12 30 22L25 28H11L6 22Z"
        fill="#8be0ff"
        stroke="#274b69"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M18 8V27M12 11L15 27M24 11L21 27" stroke="#274b69" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="10" y="27" width="16" height="4" rx="2" fill="#ffd161" stroke="#274b69" strokeWidth="1.8" />
    </svg>
  );
}

export function DragonEggArt({ progress, resonanceFlash }: { progress: number; resonanceFlash?: boolean }) {
  const stage = progress >= 75 ? 3 : progress >= 50 ? 2 : progress >= 25 ? 1 : 0;
  return (
    <svg
      viewBox="0 0 120 140"
      width={126}
      height={146}
      style={{
        filter: resonanceFlash ? 'drop-shadow(0 0 14px rgba(255, 165, 56, 0.85))' : 'drop-shadow(0 8px 14px rgba(74,53,39,0.18))',
        transition: 'filter 0.25s ease',
      }}
      aria-hidden
    >
      <ellipse cx="60" cy="126" rx="34" ry="8" fill="rgba(74,53,39,0.18)" />
      {/* 巢穴光环 */}
      <path
        d="M24 116C34 108 86 108 96 116C90 126 30 126 24 116Z"
        fill="#f2b866"
        stroke="#513047"
        strokeWidth="2.4"
      />
      {/* 龙蛋主体 */}
      <path
        d="M60 16C84 16 96 52 96 84C96 108 80 120 60 120C40 120 24 108 24 84C24 52 36 16 60 16Z"
        fill={stage >= 3 ? '#ff9d76' : stage >= 2 ? '#ffb978' : '#ffd89b'}
        stroke="#513047"
        strokeWidth="3"
      />
      {/* 龙鳞斑纹 */}
      <circle cx="44" cy="48" r="7" fill="#ff7c6b" opacity="0.45" />
      <circle cx="75" cy="64" r="9" fill="#ff7c6b" opacity="0.45" />
      <circle cx="46" cy="92" r="6" fill="#ff7c6b" opacity="0.45" />
      {/* 高光 */}
      <path d="M44 30C38 40 36 52 36 62" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
      {/* 阶段裂纹与火焰光纹 */}
      {stage >= 1 && (
        <path
          d="M58 46L52 58L62 66L56 76"
          stroke="#513047"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )}
      {stage >= 2 && (
        <path
          d="M72 42L66 54L76 62"
          stroke="#ff4b4b"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )}
      {stage >= 3 && (
        <>
          <path d="M42 74L52 82L46 94" stroke="#ffeb75" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M22 66L14 58M98 66L106 58M60 8V2" stroke="#ff9f43" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function GoldenGoblinArt({ critFlash }: { critFlash?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 110"
      width={118}
      height={108}
      style={{
        filter: critFlash ? 'drop-shadow(0 0 14px rgba(255, 200, 40, 0.9))' : 'drop-shadow(0 6px 12px rgba(74,53,39,0.16))',
      }}
      aria-hidden
    >
      <ellipse cx="60" cy="98" rx="34" ry="7" fill="rgba(74,53,39,0.16)" />
      {/* 尖耳朵 */}
      <path d="M26 48L10 38L24 58Z" fill="#ffd25a" stroke="#513047" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M94 48L110 38L96 58Z" fill="#ffd25a" stroke="#513047" strokeWidth="2.4" strokeLinejoin="round" />
      {/* 金色身躯与金币袋 */}
      <circle cx="60" cy="56" r="32" fill="#ffd75e" stroke="#513047" strokeWidth="2.8" />
      <path d="M44 36L52 42M76 36L68 42" stroke="#513047" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="48" cy="50" r="4.2" fill="#513047" />
      <circle cx="72" cy="50" r="4.2" fill="#513047" />
      <circle cx="49" cy="49" r="1.4" fill="#ffffff" />
      <circle cx="73" cy="49" r="1.4" fill="#ffffff" />
      <path d="M46 66Q60 76 74 66" stroke="#513047" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* 皇冠金币 */}
      <path d="M44 26L50 14L60 22L70 14L76 26Z" fill="#ff9f43" stroke="#513047" strokeWidth="2.2" strokeLinejoin="round" />
    </svg>
  );
}
