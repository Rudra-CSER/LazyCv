const Empty = ({ icon: Icon, title, children, action }) => (
  <div className="empty">
    {Icon && <Icon aria-hidden="true" />}
    <h3>{title}</h3>
    {children && <p>{children}</p>}
    {action}
  </div>
);
export default Empty;
