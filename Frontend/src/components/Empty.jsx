/** A friendly empty state: an icon in a soft badge, a title, a line of help and an optional action. */
const Empty = ({ icon, title, children, action }) => {
  const Icon = icon;
  return (
    <div className="empty">
      {Icon && (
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
