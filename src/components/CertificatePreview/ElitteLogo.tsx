interface Props {
  size?: number;
  darkBg?: boolean;
}

export default function ElitteLogo({ size = 60, darkBg = false }: Props) {
  const textColor = darkBg ? '#FFFFFF' : '#1A1A1A';
  const accentColor = '#CC0000';
  const goldColor = '#C9A84C';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer circle */}
      <circle cx="50" cy="50" r="48" fill={darkBg ? '#1A1A1A' : '#FFFFFF'} stroke={goldColor} strokeWidth="2" />
      <circle cx="50" cy="50" r="43" fill="none" stroke={accentColor} strokeWidth="1" />

      {/* Extinguisher silhouette */}
      <rect x="38" y="25" width="14" height="30" rx="3" fill={accentColor} />
      <rect x="36" y="53" width="18" height="22" rx="2" fill={accentColor} />
      {/* Valve */}
      <rect x="44" y="19" width="6" height="8" rx="1" fill={goldColor} />
      <rect x="40" y="20" width="14" height="3" rx="1.5" fill={goldColor} />
      {/* Hose */}
      <path d="M52 32 Q62 28 64 36 Q66 44 58 48" stroke={goldColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="57" cy="49" r="2.5" fill={goldColor} />

      {/* ELITTE text */}
      <text
        x="50"
        y="84"
        textAnchor="middle"
        fontSize="9"
        fontWeight="bold"
        fill={textColor}
        fontFamily="Georgia, serif"
        letterSpacing="2"
      >
        ELITTE
      </text>
    </svg>
  );
}
