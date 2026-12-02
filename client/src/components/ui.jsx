import { Link } from 'react-router-dom';

export function ItemThumb({ item, size = 'md' }) {
  return (
    <img
      className={`thumb thumb-${size}`}
      src={item.image_url}
      alt={item.name}
      onError={(e) => {
        e.currentTarget.src = '/images/placeholder.svg';
      }}
    />
  );
}

export function ClothingCard({ item, to, selected, onClick, children }) {
  const body = (
    <>
      <ItemThumb item={item} />
      <div className="card-body">
        <strong>{item.name}</strong>
        <span className="muted">
          {item.color} · {item.category} · Size {item.size}
        </span>
        {children}
      </div>
    </>
  );
  if (to) return <Link className="card clothing-card" to={to}>{body}</Link>;
  if (onClick)
    return (
      <button type="button" className={`card clothing-card${selected ? ' selected' : ''}`} onClick={onClick} aria-pressed={!!selected}>
        {body}
      </button>
    );
  return <div className="card clothing-card">{body}</div>;
}

export function OutfitCard({ outfit, children }) {
  return (
    <div className="card outfit-card">
      <div className="outfit-head">
        <strong>{outfit.name}</strong>
        <span className="muted">{outfit.items.length} {outfit.items.length === 1 ? 'item' : 'items'}</span>
      </div>
      <div className="outfit-items">
        {outfit.items.length === 0 && <span className="muted">No items yet</span>}
        {outfit.items.map((item) => (
          <figure key={item.clothing_id}>
            <ItemThumb item={item} size="sm" />
            <figcaption>{item.name}</figcaption>
          </figure>
        ))}
      </div>
      {children && <div className="card-actions">{children}</div>}
    </div>
  );
}

export function Field({ label, htmlFor, error, hint, children }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && !error && <small className="muted">{hint}</small>}
      {error && <small className="error" role="alert">{error}</small>}
    </div>
  );
}

export function EmptyState({ message, to, action }) {
  return (
    <div className="empty">
      <p>{message}</p>
      {to && <Link className="btn" to={to}>{action}</Link>}
    </div>
  );
}

export function HubLinks({ links }) {
  return (
    <div className="hub">
      {links.map((l) => (
        <Link key={l.to} to={l.to} className="hub-link">
          <strong>{l.title}</strong>
          <span className="muted">{l.description}</span>
        </Link>
      ))}
    </div>
  );
}

export function Async({ state, children }) {
  if (state.loading && !state.data) return <p className="muted">Loading…</p>;
  if (state.error) return <p className="error" role="alert">Something went wrong: {state.error.message}</p>;
  return children(state.data);
}

export function Stat({ label, value }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="muted">{label}</span>
    </div>
  );
}
