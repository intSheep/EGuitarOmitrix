export function StageArt({
  stage,
  className = "detail-art",
}: {
  stage: number;
  className?: string;
}) {
  return (
    <svg
      key={stage}
      className={`${className} stage-art-svg`}
      viewBox="0 0 96 84"
      fill="none"
      aria-hidden="true"
    >
      {stage === 1 && (
        /* W1: 基础动作与识谱 — open strings + geometric downstroke pick */
        <>
          <rect
            x="6"
            y="10"
            width="84"
            height="64"
            rx="16"
            fill="#ffffff"
            stroke="#d6e0ff"
            strokeWidth="2"
          />
          <line x1="18" y1="26" x2="78" y2="26" stroke="#cbd5f5" strokeWidth="2" strokeLinecap="round" />
          <line x1="18" y1="38" x2="78" y2="38" stroke="#cbd5f5" strokeWidth="2" strokeLinecap="round" />
          <line x1="18" y1="50" x2="78" y2="50" stroke="#99afff" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="18" y1="62" x2="78" y2="62" stroke="#cbd5f5" strokeWidth="2" strokeLinecap="round" />
          {/* Geometric pick */}
          <path
            d="M48 16C58 16 64 23 62 33C60 44 52 55 48 59C44 55 36 44 34 33C32 23 38 16 48 16Z"
            fill="#3f5cf0"
            stroke="#1e34a8"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M48 26V44M42 38L48 45L54 38"
            stroke="#ffffff"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="50" r="4.5" fill="#f5b82e" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="72" cy="50" r="4.5" fill="#161b26" stroke="#ffffff" strokeWidth="1.5" />
        </>
      )}

      {stage === 2 && (
        /* W2: 交替拨弦与视奏 — alternating down/up chevrons over position grid */
        <>
          <rect
            x="6"
            y="10"
            width="84"
            height="64"
            rx="16"
            fill="#ffffff"
            stroke="#d6e0ff"
            strokeWidth="2"
          />
          <path
            d="M34 18V66M62 18V66"
            stroke="#e5ebfb"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line x1="16" y1="42" x2="80" y2="42" stroke="#cbd5f5" strokeWidth="2" strokeLinecap="round" />
          {/* Downstroke triangle */}
          <path
            d="M22 24H44L33 43L22 24Z"
            fill="#3f5cf0"
            stroke="#1e34a8"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Upstroke triangle */}
          <path
            d="M52 60H74L63 41L52 60Z"
            fill="#f5b82e"
            stroke="#c78a0a"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="33" cy="56" r="5" fill="#161b26" />
          <circle cx="63" cy="28" r="5" fill="#a6b5ff" />
        </>
      )}

      {stage === 3 && (
        /* W3: 连贯演奏与节奏 — smooth legato slide arc connecting fret nodes */
        <>
          <rect
            x="6"
            y="10"
            width="84"
            height="64"
            rx="16"
            fill="#ffffff"
            stroke="#d6e0ff"
            strokeWidth="2"
          />
          <line x1="16" y1="30" x2="80" y2="30" stroke="#e2e8fa" strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="44" x2="80" y2="44" stroke="#cbd5f5" strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="58" x2="80" y2="58" stroke="#e2e8fa" strokeWidth="2" strokeLinecap="round" />
          {/* Legato arc + echo ribbon */}
          <path
            d="M26 56C35 28 58 22 70 30"
            stroke="#dbe4ff"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M26 56C35 28 58 22 70 30"
            stroke="#3f5cf0"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="26" cy="56" r="7.5" fill="#161b26" stroke="#ffffff" strokeWidth="2" />
          <circle cx="48" cy="33" r="4.5" fill="#a6b5ff" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="70" cy="30" r="8" fill="#3f5cf0" stroke="#1e34a8" strokeWidth="2" />
          <circle cx="70" cy="30" r="3" fill="#f5b82e" />
        </>
      )}

      {stage === 4 && (
        /* W4: 击弦与调性 — hammer-on arc onto geometric triplet steps */
        <>
          <rect
            x="6"
            y="10"
            width="84"
            height="64"
            rx="16"
            fill="#ffffff"
            stroke="#d6e0ff"
            strokeWidth="2"
          />
          {/* Triplet beam */}
          <rect x="20" y="52" width="14" height="12" rx="4" fill="#dbe4ff" />
          <rect x="41" y="42" width="14" height="22" rx="4" fill="#8ea4ff" />
          <rect x="62" y="30" width="14" height="34" rx="4" fill="#3f5cf0" />
          {/* Hammer-on trajectory */}
          <path
            d="M27 42C34 20 56 16 68 25"
            stroke="#161b26"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="4 4"
          />
          <circle cx="27" cy="44" r="5" fill="#ffffff" stroke="#3f5cf0" strokeWidth="2.5" />
          <circle cx="69" cy="25" r="6.5" fill="#f5b82e" stroke="#ffffff" strokeWidth="2" />
        </>
      )}

      {stage === 5 && (
        /* W5: 勾弦与扫弦 — sweeping diagonal strum across power-chord blocks */
        <>
          <rect
            x="6"
            y="10"
            width="84"
            height="64"
            rx="16"
            fill="#ffffff"
            stroke="#d6e0ff"
            strokeWidth="2"
          />
          {/* Chord fret bars */}
          <rect x="18" y="22" width="22" height="10" rx="5" fill="#161b26" />
          <rect x="34" y="37" width="24" height="10" rx="5" fill="#3f5cf0" />
          <rect x="50" y="52" width="26" height="10" rx="5" fill="#8ea4ff" />
          {/* Diagonal sweep arrow */}
          <path
            d="M66 19L30 62"
            stroke="#f5b82e"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M56 19H67V30"
            stroke="#f5b82e"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="29" cy="27" r="3" fill="#ffffff" />
          <circle cx="46" cy="42" r="3" fill="#ffffff" />
        </>
      )}

      {stage === 6 && (
        /* W6: 揉弦与和弦 — precision vibrato sine wave + triad triangle */
        <>
          <rect
            x="6"
            y="10"
            width="84"
            height="64"
            rx="16"
            fill="#ffffff"
            stroke="#d6e0ff"
            strokeWidth="2"
          />
          {/* Subtle triad polygon */}
          <path
            d="M48 20L72 58H24L48 20Z"
            fill="#eef2ff"
            stroke="#c5d2ff"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Vibrato sine wave */}
          <path
            d="M16 44C22 30 28 30 34 44C40 58 46 58 52 44C58 30 64 30 70 44C74 52 78 52 81 44"
            stroke="#3f5cf0"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="48" cy="22" r="5" fill="#f5b82e" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="24" cy="58" r="5" fill="#161b26" stroke="#ffffff" strokeWidth="1.5" />
          <circle cx="72" cy="58" r="5" fill="#3f5cf0" stroke="#ffffff" strokeWidth="1.5" />
        </>
      )}

      {stage >= 7 && (
        /* W7: 推弦与歌曲应用 — upward target-pitch bend reaching golden pinnacle */
        <>
          <rect
            x="6"
            y="10"
            width="84"
            height="64"
            rx="16"
            fill="#ffffff"
            stroke="#d6e0ff"
            strokeWidth="2"
          />
          {/* Target pitch line */}
          <line
            x1="18"
            y1="25"
            x2="78"
            y2="25"
            stroke="#cbd5f5"
            strokeWidth="2"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
          <line
            x1="18"
            y1="57"
            x2="78"
            y2="57"
            stroke="#e2e8fa"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Bend curve */}
          <path
            d="M24 57C44 57 52 50 58 27"
            stroke="#3f5cf0"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M51 32L58 24L64 33"
            stroke="#3f5cf0"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="57" r="6.5" fill="#161b26" stroke="#ffffff" strokeWidth="2" />
          {/* Golden target spark */}
          <path
            d="M72 19L74.2 24.8L80 27L74.2 29.2L72 35L69.8 29.2L64 27L69.8 24.8L72 19Z"
            fill="#f5b82e"
          />
          <rect x="64" y="45" width="14" height="12" rx="4" fill="#dbe4ff" />
        </>
      )}
    </svg>
  );
}
