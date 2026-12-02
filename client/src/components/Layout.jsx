import { useEffect } from 'react';
import { Link, NavLink, Outlet, matchPath, useLocation, useNavigate } from 'react-router-dom';
import { siteMap, breadcrumb } from '../siteMap.js';

const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/closet', label: 'Closet' },
  { to: '/outfits', label: 'Outfits' },
  { to: '/planner', label: 'Planner' },
  { to: '/usage', label: 'Usage' },
];

function currentPage(pathname) {
  const exact = siteMap.filter((p) => matchPath({ path: p.path, end: true }, pathname));
  return exact.sort((a, b) => b.path.split('/').length - a.path.split('/').length)[0];
}

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const page = currentPage(location.pathname);
  const crumbs = page ? breadcrumb(page.id) : [];
  const flash = location.state?.flash;

  useEffect(() => {
    document.title = page ? `${page.title} · ClosetMatch` : 'ClosetMatch';
    window.scrollTo(0, 0);
  }, [page]);

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand-row">
          {page && page.id !== 'home' ? (
            <button type="button" className="back" onClick={() => navigate(-1)} aria-label="Go back">←</button>
          ) : (
            <span className="logo" aria-hidden="true">CM</span>
          )}
          <Link to="/" className="brand">ClosetMatch</Link>
        </div>
        {crumbs.length > 1 && (
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <span key={c.id}>
                {i > 0 && ' › '}
                {i < crumbs.length - 1 ? <Link to={c.path}>{c.title}</Link> : c.title}
              </span>
            ))}
          </nav>
        )}
      </header>
      <main className="app-main">
        <h1 className="page-title">{page ? page.title : 'Page not found'}</h1>
        {flash && <p className="flash" role="status">{flash}</p>}
        {page ? <Outlet /> : <p>That page does not exist. <Link to="/">Go to ClosetMatch Home</Link></p>}
      </main>
      <nav className="app-nav" aria-label="Main">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end}>{item.label}</NavLink>
        ))}
      </nav>
    </div>
  );
}
