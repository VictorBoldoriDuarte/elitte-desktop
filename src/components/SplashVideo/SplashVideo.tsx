import { useEffect, useRef, useState } from 'react';

interface Props {
  onDone: () => void;
}

export default function SplashVideo({ onDone }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [fading, setFading] = useState(false);
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setFading(true);
    setTimeout(onDone, 600);
  };

  useEffect(() => {
    const v = videoRef.current;
    if (!v) { finish(); return; }
    v.play().catch(() => finish());

    const onKey = () => finish();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div
      onClick={finish}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: '#000',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        opacity: fading ? 0 : 1,
        transition: 'opacity 0.6s ease',
        pointerEvents: fading ? 'none' : 'auto',
      }}
    >
      <video
        ref={videoRef}
        src="./video.mp4"
        onEnded={finish}
        onError={finish}
        preload="none"
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        playsInline
      />
      {/* Version overlay */}
      <div style={{
        position: 'absolute', bottom: 24, right: 32,
        color: 'rgba(255,255,255,0.3)', fontSize: 11, fontFamily: 'monospace',
        letterSpacing: '0.05em',
      }}>
        v{typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '2.0.0'}
      </div>
      <div style={{
        position: 'absolute', bottom: 24, left: 32,
        color: 'rgba(255,255,255,0.2)', fontSize: 10,
      }}>
        Clique ou pressione qualquer tecla para pular
      </div>
    </div>
  );
}
