/** A circular 0-100 score. `ghost` draws a second value (the what-if score) behind it. */
const ScoreRing = ({ value, ghost = null, size = 120, label = "match" }) => {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  const g = ghost === null ? null : Math.max(0, Math.min(100, Number(ghost) || 0));
  const tone = v >= 70 ? "ok" : v >= 45 ? "warn" : "bad";
  return (
    <div className={`score-ring score-ring--${tone}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="score-ring__track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" />
        {g !== null && g > v && (
          <circle
            className="score-ring__ghost"
            cx={size / 2}
            cy={size / 2}
            r={r}
            strokeWidth={stroke}
            fill="none"
            strokeDasharray={`${(g / 100) * c} ${c}`}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
        <circle
          className="score-ring__value"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${(v / 100) * c} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="score-ring__text">
        <strong>{v}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
};
export default ScoreRing;
