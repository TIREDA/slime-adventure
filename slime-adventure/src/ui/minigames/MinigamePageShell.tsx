import type { ReactNode } from 'react';
import { BackArrowIcon } from './MinigameArt';

export interface ResourceChip {
  key: string;
  icon: ReactNode;
  label: string;
  value: string | number;
}

interface MinigamePageShellProps {
  title: string;
  badge?: string;
  themeClass?: string;
  resources: ResourceChip[];
  headerRight?: ReactNode;
  feedbackBanner?: string | null;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function MinigamePageShell({
  title,
  badge,
  themeClass = '',
  resources,
  headerRight,
  feedbackBanner,
  onClose,
  children,
  footer,
}: MinigamePageShellProps) {
  return (
    <div className={`minigame-page ${themeClass}`} role="dialog" aria-label={title}>
      <header className="minigame-header">
        <button type="button" className="minigame-back-btn" onClick={onClose}>
          <BackArrowIcon size={15} />
          <span>返回</span>
        </button>

        <div className="minigame-title-wrap">
          <h2 className="minigame-title">{title}</h2>
          {badge && <span className="gacha-lv-badge">{badge}</span>}
        </div>

        <div className="minigame-header-right">{headerRight}</div>
      </header>

      <div className="minigame-resource-bar">
        {resources.map((r) => (
          <div key={r.key} className="minigame-res-chip">
            {r.icon}
            <span className="minigame-res-label">{r.label}</span>
            <strong className="minigame-res-val">{r.value}</strong>
          </div>
        ))}
      </div>

      {feedbackBanner && (
        <div className="minigame-feedback-banner" role="status">
          {feedbackBanner}
        </div>
      )}

      <div className="minigame-stage">{children}</div>

      {footer && <footer className="minigame-footer">{footer}</footer>}
    </div>
  );
}
