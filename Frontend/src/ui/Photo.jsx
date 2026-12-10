import { useState } from "react";

const WIDTHS = [640, 960, 1280, 1600];

/**
 * A responsive photo that fills its box. The blurred placeholder shows first,
 * and the photo fades in over it once it has loaded.
 */
const Photo = ({ photo, sizes = "100vw", className = "", eager = false }) => {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`photo ${loaded ? "is-loaded" : ""} ${className}`}
      style={{ backgroundImage: `url("${photo.placeholder}")` }}
    >
      {!failed && (
        <img
          src={`${photo.src}&w=1280`}
          srcSet={WIDTHS.map((w) => `${photo.src}&w=${w} ${w}w`).join(", ")}
          sizes={sizes}
          alt={photo.alt}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          decoding="async"
          style={{ objectPosition: photo.position }}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
      {failed && <span className="sr-only">{photo.alt}</span>}
    </div>
  );
};

export default Photo;
