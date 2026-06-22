import { useEffect, useState } from 'react';
import logo from '../../assets/elitte-logo.png';

const drag:   React.CSSProperties = { WebkitAppRegion: 'drag'    } as React.CSSProperties;
const noDrag: React.CSSProperties = { WebkitAppRegion: 'no-drag' } as React.CSSProperties;

interface BtnProps {
  onClick: () => void;
  title: string;
  isClose?: boolean;
  children: React.ReactNode;
}

function WinBtn({ onClick, title, isClose, children }: BtnProps) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...noDrag,
        width: 46,
        height: 36,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: hovered
          ? isClose ? '#CC0000' : 'rgba(255,255,255,0.08)'
          : 'transparent',
        border: 'none',
        color: hovered && isClose ? '#fff' : 'rgba(255,255,255,0.6)',
        cursor: 'pointer',
        transition: 'background 0.12s, color 0.12s',
        flexShrink: 0,
      }}
    >
      {children}
    </button>
  );
}

export default function TitleBar() {
  const [maximized, setMaximized] = useState(false);
  const api = window.electronAPI?.window;

  useEffect(() => {
    api?.isMaximized().then(setMaximized);
    api?.onMaximizedChange(setMaximized);
  }, []);

  return (
    <div
      style={{
        ...drag,
        height: 36,
        flexShrink: 0,
        background: '#111111',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(201,168,76,0.12)',
        userSelect: 'none',
      }}
    >
      {/* Left: logo + name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 12 }}>
        <img
          src={logo}
          alt=""
          draggable={false}
          style={{ width: 18, height: 18, objectFit: 'contain', opacity: 0.9 }}
        />
        <span style={{ color: '#C9A84C', fontSize: 11, fontWeight: 700, letterSpacing: '0.07em' }}>
          ELITTE EXTINTORES
        </span>
        <span style={{ color: 'rgba(255,255,255,0.18)', fontSize: 11, lineHeight: 1 }}>|</span>
        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 10, letterSpacing: '0.04em' }}>
          Gerador de Certificados
        </span>
      </div>

      {/* Right: window controls */}
      <div style={{ display: 'flex', height: '100%' }}>
        <WinBtn onClick={() => api?.minimize()} title="Minimizar">
          {/* Minimize ─ */}
          <svg width="10" height="1" viewBox="0 0 10 1">
            <rect width="10" height="1" fill="currentColor" />
          </svg>
        </WinBtn>

        <WinBtn onClick={() => api?.toggleMaximize()} title={maximized ? 'Restaurar' : 'Maximizar'}>
          {maximized ? (
            /* Restore icon */
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
              <rect x="2.5" y="0.5" width="8" height="8" rx="0.5" stroke="currentColor" strokeWidth="1" />
              <rect x="0.5" y="2.5" width="8" height="8" rx="0.5" fill="#111111" stroke="currentColor" strokeWidth="1" />
            </svg>
          ) : (
            /* Maximize icon */
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <rect x="0.5" y="0.5" width="9" height="9" rx="0.5" stroke="currentColor" strokeWidth="1" />
            </svg>
          )}
        </WinBtn>

        <WinBtn onClick={() => api?.close()} title="Fechar" isClose>
          {/* Close ✕ */}
          <svg width="10" height="10" viewBox="0 0 10 10">
            <line x1="0.5" y1="0.5" x2="9.5" y2="9.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <line x1="9.5" y1="0.5" x2="0.5" y2="9.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </WinBtn>
      </div>
    </div>
  );
}
