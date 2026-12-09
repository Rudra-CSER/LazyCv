/** A small spinner with an optional label. `screen` centres it on an empty page. */
const Spinner = ({ label, screen = false, large = false }) => {
  const el = (
    <div className={`row${screen ? " spinner-screen" : ""}`} role="status" aria-live="polite">
      <div className={`spinner${large || screen ? " spinner--lg" : ""}`} />
      {label && <span className="muted small">{label}</span>}
    </div>
  );
  return screen ? <div className="center-screen">{el}</div> : el;
};
export default Spinner;
