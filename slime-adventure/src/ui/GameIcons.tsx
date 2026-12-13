import type { CSSProperties, ReactNode } from 'react';

type IconProps = {
  size?: number;
  className?: string;
  color?: string;
  opacity?: number;
  style?: CSSProperties;
  'aria-label'?: string;
};

function badge(shape: ReactNode, tint = '#ffd161') {
  return function Badge({ size = 15, style, color = tint, ...props }: IconProps) {
    const label = props['aria-label'];
    return (
      <svg viewBox="0 0 24 24" width={size} height={size} fill={color}
        stroke="#513047" strokeWidth={1.8} strokeLinejoin="round" strokeLinecap="round"
        style={{ verticalAlign: 'middle', flexShrink: 0, ...style }}
        role={label ? 'img' : undefined} aria-hidden={!label} {...props}>
        {shape}
      </svg>
    );
  };
}

function hud(id: 'coin' | 'gem' | 'trophy' | 'atk' | 'gold' | 'aspd') {
  return function Hud({ size = 15, style, 'aria-label': label, ...props }: IconProps) {
    return <img src={`/assets/icons/hud-${id}.png`} width={size} height={size}
      alt={label ?? ''} style={{ verticalAlign: 'middle', flexShrink: 0, ...style }} {...props} />;
  };
}

export const Coins = hud('coin');
export const Gem = hud('gem');
export const Trophy = hud('trophy');
export const blessings = { atk: hud('atk'), gold: hud('gold'), aspd: hud('aspd') };

const clasp = <>
  <path d="M4 10Q12 8 20 10L21 19Q12 24 3 19Z"/>
  <path d="M12 14v3" strokeWidth="3"/>
  <path d="M6 12h3" stroke="white"/>
</>;
export const Lock = badge(<><path d="M7 10V8C7 0 17 0 17 8V10" fill="none" strokeWidth="3"/>{clasp}</>);
export const Unlock = badge(<><path d="M4 6C5 0 15 0 15 8V10" fill="none" strokeWidth="3"/>{clasp}</>, '#78edba');
export const Music = badge(<path d="M8 7L21 2V16C21 21 13 22 13 17Q13 13 18 14V9L11 11V18C11 23 2 24 2 19Q2 15 8 16Z"/>, '#ff91ae');
const horn = <path d="M2 9L6 8L13 3V21L6 16L2 15Z"/>;
export const Volume2 = badge(<>{horn}<path d="M16 9Q19 12 16 15M19 6Q25 12 19 18" fill="none" strokeWidth="2.4"/></>);
export const VolumeX = badge(<>{horn}<path d="M16 9L22 15M16 15L22 9" strokeWidth="2.6"/></>, '#ff837e');
export const Download = badge(<><path d="M9 2H15V10H20L12 18L4 10H9Z"/><path d="M3 17V21H21V17" fill="none" strokeWidth="2.5"/></>, '#86eafa');
export const FastForward = badge(<path d="M2 4L11 10V4L23 12L11 20V14L2 20Z"/>);
const turn = <path d="M6 6C16 -4 29 13 17 20Q10 24 4 17L8 14C14 21 22 9 13 7L10 8L13 12H2L3 2Z"/>;
export const RotateCcw = badge(turn, '#ff9981');
export const RefreshCw = badge(<g transform="translate(24) scale(-1 1)">{turn}</g>, '#86edc6');
export const Check = badge(<path d="M2 12L6 8L10 12L19 3L23 7L10 21Z"/>, '#77ef98');
export const Play = badge(<path d="M5 3Q8 2 21 12Q9 22 5 21Z"/>, '#80edaf');
export const Zap = badge(<path d="M11 2H20L14 10H21L6 23L10 14H3Z"/>);
export const KeyRound = badge(<><path d="M11 10C7 1 22 -2 22 8Q22 16 14 13L7 21H2V16Z"/><circle cx="16" cy="8" r="2"/></>);
export const Sparkles = badge(<path d="M10 3Q11 12 20 13Q12 14 10 23Q8 14 1 13Q9 11 10 3ZM19 1L20 4L23 5L20 6L19 9L18 6L15 5L18 4Z"/>);
export const Wand2 = badge(<><path fill="#cd9eff" d="M2 19L14 7L17 10L5 22Z"/><path d="M13 2L17 5L22 4L20 9L21 13L16 12L12 15V10L8 7L13 6Z"/></>);
export const Gift = badge(<><path fill="#fe809d" d="M4 9H20V21H4ZM12 8C-3 6 9 -4 12 8C15 -4 27 6 12 8Z"/><path d="M2 8H22V12H14V21H10V12H2Z"/></>);
export const Dices = badge(<g transform="rotate(-13 12 12)"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 8h.1M12 12h.1M16 16h.1" strokeWidth="3.5"/></g>, '#ff94ba');
export const Pickaxe = badge(<><path d="M2 19L15 5L19 9L5 22Z"/><path fill="#ace9fc" d="M4 3Q22 1 21 20Q16 9 4 3Z"/></>);
export const Bomb = badge(<><circle cx="10" cy="14" r="8" fill="#76638d"/><path d="M6 12L8 10" stroke="white"/><path d="M13 7L18 2L22 6L19 9Z"/></>);
export const Drill = badge(<><path d="M4 3H20V9H4Z"/><path fill="#b3ddff" d="M5 9H19L12 23ZM8 14L17 11M10 18L15 16"/></>);
export const Fork = badge(<path d="M5 2H8L9 8H10L11 2H13L14 8H15L16 2H19V10L14 13L15 22H9L10 13L5 10Z"/>);
export const Crystal = badge(<><path d="M12 1L20 8L17 19L12 23L6 19L4 8Z"/><path d="M12 3L10 9L6 8M10 9L12 18" fill="none" stroke="white"/></>, '#83efbd');
export const Ore = badge(<><path d="M1 12L7 5L18 4L23 15L17 21H5Z"/><path fill="#a5f5ff" d="M1 12L7 5L18 4L12 12Z"/><path d="M12 12L17 21"/></>, '#509dff');
export const Rock = badge(<path d="M1 20L5 9L13 3L19 9L23 20ZM13 3L11 12L15 15L13 20"/>, '#a59489');
export const Chest = badge(<><rect x="2" y="5" width="20" height="16" rx="5" fill="#e98045"/><path d="M2 10H22V14H15V17H9V14H2Z"/></>);
export const Stone = badge(<><path d="M3 9L9 3H17L22 11L16 21H7Z"/><path d="M7 10L11 6H15" stroke="white" fill="none"/></>, '#c887ff');
export const Flask = badge(<><path d="M8 2H16L15 10L22 19L20 22H4L2 19L9 10Z"/><path d="M9 14H15L18 18H6Z" fill="white" stroke="none"/></>, '#77ebd0');
