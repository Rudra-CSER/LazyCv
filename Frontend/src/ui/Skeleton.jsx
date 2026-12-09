/** Grey placeholder shapes that shimmer while content loads, so the layout doesn't jump. */
export const Skeleton = ({ w = "100%", h = 14, round = false, className = "", style }) => (
  <span className={`skel${round ? " skel--circle" : ""} ${className}`} style={{ width: w, height: h, ...style }} aria-hidden="true" />
);

export const SkeletonLines = ({ lines = 3, last = "60%" }) => (
  <span className="skel-lines" aria-hidden="true">
    {Array.from({ length: lines }, (_, i) => (
      <Skeleton key={i} className="skel--text" w={i === lines - 1 ? last : "100%"} h="0.9em" />
    ))}
  </span>
);

/** A card-shaped list of rows, for lists that are still loading. */
export const SkeletonList = ({ rows = 3, label = "Loading" }) => (
  <div role="status" aria-label={label} className="stack" style={{ gap: 14, marginTop: 12 }}>
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="row" style={{ flexWrap: "nowrap" }}>
        <Skeleton w={42} h={42} style={{ borderRadius: 12, flex: "none" }} />
        <div style={{ flex: 1 }}><SkeletonLines lines={2} last="40%" /></div>
      </div>
    ))}
  </div>
);
