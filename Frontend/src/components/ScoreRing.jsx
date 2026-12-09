import { useEffect, useState } from "react";
import { useCountUp } from "../ui/hooks";

/** A circular 0-100 score that draws itself in. `ghost` shows a second value (the what-if score) behind it. */
const ScoreRing = ({ value, ghost = null, size = 120, label = "match" }) => {
  const small = size < 64;
  const stroke = small ? 4 : 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, Number(value) || 0));
  const g = ghost === null ? null : Math.max(0, Math.min(100, Number(ghost) || 0));
  const tone = v >= 70 ? "ok" : v >= 45 ? "warn" : "bad";

  // Start empty, then let the CSS transition draw the arc on the next frame.
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setDrawn(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const shown = useCountUp(v, 1100);
  const dash = (n) => `${((drawn ? n : 0) / 100) * c} ${c}`;
  const mid = size / 2;

  return (
    <div
      className={`score-ring score-ring--${tone}${small ? " score-ring--sm" : ""}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${v} out of 100 ${label}${g !== null && g > v ? `, ${g} with what you've ticked` : ""}`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle className="score-ring__track" cx={mid} cy={mid} r={r} strokeWidth={stroke} fill="none" />
        {g !== null && g > v && (
          <circle className="score-ring__ghost" cx={mid} cy={mid} r={r} strokeWidth={stroke} fill="none" strokeDasharray={dash(g)} transform={`rotate(-90 ${mid} ${mid})`} />
        )}
        <circle className="score-ring__value" cx={mid} cy={mid} r={r} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={dash(v)} transform={`rotate(-90 ${mid} ${mid})`} />
      </svg>
      <div className="score-ring__text" aria-hidden="true">
        <strong className="num">{shown}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
};
export default ScoreRing;
