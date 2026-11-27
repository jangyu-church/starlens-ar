import React, { useEffect, useRef, useState } from 'react';
import { Check, Palette } from 'lucide-react';
import { APP_THEMES, getThemeById } from '../data/themes';
import type { AppThemeId } from '../types/celestial';

interface ThemePopoverProps {
  themeId: AppThemeId;
  onSelectTheme: (themeId: AppThemeId) => void;
  variant?: 'hud' | 'page';
}

export const ThemePopover: React.FC<ThemePopoverProps> = ({
  themeId,
  onSelectTheme,
  variant = 'hud',
}) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const currentTheme = getThemeById(themeId);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <div className="theme-popover-wrap" ref={wrapRef}>
      <button
        type="button"
        className={variant === 'hud' ? `hud-btn ${open ? 'active' : ''}` : `page-theme-btn ${open ? 'active' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        title="디자인 · 색상 테마 변경"
      >
        <Palette size={15} />
        <span className={variant === 'hud' ? 'theme-trigger-label hide-sm' : 'theme-trigger-label'}>
          테마
        </span>
        <span className="trigger-swatches" aria-hidden="true">
          <i style={{ backgroundColor: currentTheme.swatches[1] }} />
          <i style={{ backgroundColor: currentTheme.swatches[2] }} />
        </span>
      </button>

      {open && (
        <div className="theme-popover" role="menu" aria-label="화면 테마 선택">
          <div className="theme-popover-header">
            <span>🎨 화면 테마 바꾸기 ({APP_THEMES.length}종)</span>
            <small>{currentTheme.badge}</small>
          </div>
          <div className="theme-popover-list">
            {APP_THEMES.map((theme) => {
              const isSelected = theme.id === currentTheme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  data-theme-choice={theme.id}
                  className={`theme-option ${isSelected ? 'active' : ''}`}
                  onClick={() => {
                    onSelectTheme(theme.id);
                    setOpen(false);
                  }}
                >
                  <span className="theme-swatches" aria-hidden="true">
                    {theme.swatches.map((hex, idx) => (
                      <i key={idx} style={{ backgroundColor: hex }} />
                    ))}
                  </span>
                  <span className="theme-option-copy">
                    <span className="theme-option-title">
                      <strong>{theme.nameKo}</strong>
                      <em className="theme-cat-badge">{theme.badge}</em>
                    </span>
                    <small>{theme.subtitle}</small>
                  </span>
                  {isSelected && (
                    <span className="theme-check-icon" aria-hidden="true">
                      <Check size={14} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
