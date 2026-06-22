export default function Watermark() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 2,
      }}
    >
      <svg
        viewBox="0 0 420 420"
        xmlns="http://www.w3.org/2000/svg"
        style={{ width: 320, height: 320, opacity: 0.055 }}
      >
        {/* Outer decorative ring */}
        <circle cx="210" cy="210" r="200" fill="none" stroke="#8B0000" strokeWidth="5" />
        <circle cx="210" cy="210" r="188" fill="none" stroke="#8B0000" strokeWidth="1.5" />
        <circle cx="210" cy="210" r="150" fill="none" stroke="#8B0000" strokeWidth="1" />

        {/* Circular text path */}
        <defs>
          <path
            id="wm-circle"
            d="M 210,210 m -172,0 a 172,172 0 1,1 344,0 a 172,172 0 1,1 -344,0"
          />
        </defs>
        <text
          fontSize="20"
          fontWeight="900"
          fill="#8B0000"
          fontFamily="Georgia, serif"
          letterSpacing="9"
        >
          <textPath href="#wm-circle" startOffset="0%">
            • BRIGADA DE INCÊNDIO • ELITTE EXTINTORES •
          </textPath>
        </text>

        {/* Flame icon */}
        <path
          d="M210 90
             C196 108 178 130 183 155
             C186 170 195 180 210 183
             C225 180 234 170 237 155
             C242 130 224 108 210 90Z"
          fill="#8B0000"
        />
        <path
          d="M210 115
             C204 125 198 138 201 150
             C202 157 206 162 210 163
             C214 162 218 157 219 150
             C222 138 216 125 210 115Z"
          fill="white"
          opacity="0.4"
        />

        {/* Center text */}
        <text
          x="210"
          y="210"
          textAnchor="middle"
          fontSize="30"
          fontWeight="900"
          fill="#8B0000"
          fontFamily="Georgia, serif"
          letterSpacing="2"
        >
          BRIGADA
        </text>
        <text
          x="210"
          y="242"
          textAnchor="middle"
          fontSize="22"
          fontWeight="700"
          fill="#8B0000"
          fontFamily="Georgia, serif"
          letterSpacing="1"
        >
          DE INCÊNDIO
        </text>

        <line x1="130" y1="252" x2="290" y2="252" stroke="#8B0000" strokeWidth="1.5" />

        <text
          x="210"
          y="272"
          textAnchor="middle"
          fontSize="20"
          fontWeight="700"
          fill="#8B0000"
          fontFamily="Georgia, serif"
          letterSpacing="4"
        >
          ELITTE
        </text>

        {/* Star decorations */}
        {[0, 90, 180, 270].map((angle) => {
          const rad = (angle * Math.PI) / 180;
          const x = 210 + 158 * Math.cos(rad);
          const y = 210 + 158 * Math.sin(rad);
          return (
            <text
              key={angle}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="12"
              fill="#8B0000"
              fontFamily="Georgia, serif"
            >
              ✦
            </text>
          );
        })}
      </svg>
    </div>
  );
}
