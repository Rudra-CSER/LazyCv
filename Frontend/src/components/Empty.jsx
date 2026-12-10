/** A friendly empty state: a small drawing or an icon, a title, a line of help and an optional action. */
const Empty = ({ icon, art, title, children, action }) => {
  const Icon = icon;
  return (
    <div className="empty">
      {art ? <div className="empty__art">{art}</div> : Icon && (
        <span className="empty__icon">
          <Icon aria-hidden="true" />
        </span>
      )}
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
};
export default Empty;
