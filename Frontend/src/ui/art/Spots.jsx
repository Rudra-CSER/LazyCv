// Small drawings in one style: ink outlines, paper white, highlighter yellow and red pen.
// They are decoration, so screen readers skip them.

const INK = "#15172b";
const PAPER = "#ffffff";
const MARK = "#ffd43b";
const PEN = "#e5483b";
const SKY = "#c9d3f2";

const common = { fill: "none", stroke: INK, strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" };

/** A job post with one requirement circled in red pen. */
export const JobPostArt = ({ className = "" }) => (
  <svg className={`art ${className}`} viewBox="0 0 220 160" aria-hidden="true">
    <ellipse cx="112" cy="148" rx="78" ry="7" fill={INK} opacity=".08" />
    <g transform="rotate(-4 110 80)">
      <rect x="42" y="18" width="136" height="120" rx="10" fill={PAPER} {...common} />
      <path d="M42 40h136" {...common} />
      <circle cx="54" cy="29" r="3" fill={PEN} stroke="none" />
      <circle cx="64" cy="29" r="3" fill={MARK} stroke="none" />
      <circle cx="74" cy="29" r="3" fill={SKY} stroke="none" />
      <rect x="56" y="52" width="70" height="9" rx="3" fill={INK} />
      <path d="M56 74h88M56 88h100M56 102h76M56 116h92" {...common} strokeWidth="2" opacity=".35" />
      <path d="M50 96c22-14 92-12 112 0 8 6-6 14-50 14-38 0-66-3-64-12" fill="none" stroke={PEN} strokeWidth="2.8" strokeLinecap="round" />
    </g>
    <g transform="rotate(32 178 120)">
      <rect x="150" y="113" width="56" height="13" rx="6" fill={PEN} {...common} strokeWidth="2.2" />
      <path d="M150 119.5l-12 0" {...common} strokeWidth="2.2" />
      <path d="M150 113.5l-10 6 10 6" fill={PAPER} {...common} strokeWidth="2.2" />
    </g>
  </svg>
);

/** A resume page with two lines in highlighter and a tick. */
export const ResumeArt = ({ className = "" }) => (
  <svg className={`art ${className}`} viewBox="0 0 220 160" aria-hidden="true">
    <ellipse cx="110" cy="150" rx="66" ry="7" fill={INK} opacity=".08" />
    <g transform="rotate(3 110 80)">
      <path d="M62 12h72l24 24v104a4 4 0 0 1-4 4H62a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4z" fill={PAPER} {...common} />
      <path d="M134 12v24h24" {...common} />
      <rect x="70" y="26" width="46" height="9" rx="3" fill={INK} />
      <path d="M70 44h34" {...common} strokeWidth="2" opacity=".35" />
      <rect x="68" y="60" width="72" height="11" rx="2" fill={MARK} transform="skewX(-10)" />
      <path d="M72 66h66M72 84h76M72 102h58" {...common} strokeWidth="2" opacity=".5" />
      <rect x="86" y="113" width="58" height="11" rx="2" fill={MARK} transform="skewX(-10)" />
      <path d="M72 119h70M72 136h44" {...common} strokeWidth="2" opacity=".5" />
    </g>
    <circle cx="160" cy="40" r="17" fill="#8fe0b0" {...common} />
    <path d="M152 40l6 6 10-12" {...common} strokeWidth="3" />
  </svg>
);

/** A microphone and a question in a speech bubble. */
export const PracticeArt = ({ className = "" }) => (
  <svg className={`art ${className}`} viewBox="0 0 220 160" aria-hidden="true">
    <ellipse cx="96" cy="150" rx="40" ry="6" fill={INK} opacity=".08" />
    <path d="M120 14h70a12 12 0 0 1 12 12v34a12 12 0 0 1-12 12h-36l-18 14 4-14h-20a12 12 0 0 1-12-12V26a12 12 0 0 1 12-12z" fill={PAPER} {...common} />
    <path d="M146 33c2-8 18-8 18 1 0 7-9 7-9 14" fill="none" stroke={PEN} strokeWidth="3.4" strokeLinecap="round" />
    <circle cx="155" cy="57" r="2.6" fill={PEN} />
    <rect x="76" y="40" width="40" height="66" rx="20" fill={MARK} {...common} />
    <path d="M84 58h24M84 70h24M84 82h24" {...common} strokeWidth="2" opacity=".55" />
    <path d="M64 82c0 22 14 36 32 36s32-14 32-36" {...common} />
    <path d="M96 118v24M78 144h36" {...common} />
    <path d="M28 64c-6 8-6 22 0 30M40 70c-3 5-3 13 0 18" {...common} strokeWidth="2.2" opacity=".5" />
  </svg>
);

/** A day planner with the interview day circled. */
export const PlanArt = ({ className = "" }) => (
  <svg className={`art ${className}`} viewBox="0 0 220 160" aria-hidden="true">
    <ellipse cx="110" cy="150" rx="70" ry="7" fill={INK} opacity=".08" />
    <rect x="44" y="22" width="132" height="118" rx="10" fill={PAPER} {...common} />
    <path d="M44 48h132" {...common} />
    <rect x="45.25" y="23.25" width="129.5" height="23.5" rx="9" fill={SKY} />
    <path d="M44 48h132" {...common} />
    <path d="M72 14v18M148 14v18" {...common} />
    {[0, 1, 2, 3, 4].map((c) =>
      [0, 1, 2].map((r) => <rect key={`${c}-${r}`} x={58 + c * 22} y={60 + r * 24} width="12" height="10" rx="2" fill={INK} opacity={c === 3 && r === 2 ? 0 : 0.15} />)
    )}
    <rect x="124" y="108" width="12" height="10" rx="2" fill={INK} />
    <path d="M114 112c4-12 30-12 32 0 2 10-12 15-22 13-10-1-14-6-10-14" fill="none" stroke={PEN} strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);

/** A small stack of papers and a mug, for empty lists. */
export const StackArt = ({ className = "" }) => (
  <svg className={`art ${className}`} viewBox="0 0 220 150" aria-hidden="true">
    <ellipse cx="110" cy="138" rx="86" ry="7" fill={INK} opacity=".08" />
    <rect x="46" y="44" width="110" height="80" rx="6" fill={SKY} {...common} transform="rotate(-6 100 84)" />
    <rect x="52" y="36" width="110" height="86" rx="6" fill={PAPER} {...common} transform="rotate(3 106 80)" />
    <g transform="rotate(3 106 80)">
      <rect x="64" y="50" width="40" height="8" rx="3" fill={INK} />
      <rect x="62" y="68" width="64" height="9" rx="2" fill={MARK} />
      <path d="M66 72h56M66 90h70M66 106h48" {...common} strokeWidth="2" opacity=".45" />
    </g>
    <path d="M168 84h10a10 10 0 0 1 0 20h-10" {...common} />
    <path d="M144 70h26v40a12 12 0 0 1-12 12h-2a12 12 0 0 1-12-12z" fill={PEN} {...common} />
    <path d="M150 58c-3-5 3-8 0-13M160 58c-3-5 3-8 0-13" {...common} strokeWidth="2" opacity=".4" />
  </svg>
);
