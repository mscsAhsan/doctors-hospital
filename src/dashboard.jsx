import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { HOSPITAL } from './data';
import { Icon } from './components';

/* ============================================================
   v6 shared dashboard shell — used by Patient Portal + Admin.
   Full dark-emerald sidebar (grouped nav, badges, collapse to
   icon rail, mobile drawer), topbar (search, notifications,
   profile), cards/tables/drawers/modals/pagination helpers.
   Section lives in the URL (?s=section) so refresh + deep
   links keep the exact section.
   ============================================================ */

export const fmtDate = iso => {
  try { return new Date(iso + (iso.length === 10 ? 'T00:00:00' : '')).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  catch { return iso; }
};
export const fmtDateTime = iso => {
  try { return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); }
  catch { return iso; }
};
export const statusBadge = s =>
  s === 'Scheduled' || s === 'booked' || s === 'Ready' ? 'badge'
  : s === 'Requested' || s === 'new' || s === 'Pending' ? 'badge gold'
  : s === 'Cancelled' ? 'badge red'
  : s === 'Completed' || s === 'completed' ? 'badge sky' : 'badge grey';
export const statusLabel = s => ({ new: 'New', booked: 'Booked', completed: 'Completed' }[s] || s);
export const initials = name => (name || '?').replace(/^Dr\.?\s*/i, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
/* Deterministic demo amount per reference (labelled demo in UI). */
export const demoAmount = ref => 2500 + ([...String(ref)].reduce((a, c) => a + c.charCodeAt(0) * 37, 0) % 6000);
export const rs = n => 'Rs ' + n.toLocaleString('en-PK');

export function downloadText(filename, lines) {
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 400);
}

/* Section state synced to ?s= — refresh/deep-link safe. */
export function useSection(validIds, fallback = 'overview') {
  const [params, setParams] = useSearchParams();
  const raw = params.get('s');
  const section = validIds.includes(raw) ? raw : fallback;
  const go = id => { setParams({ s: id }); window.scrollTo(0, 0); };
  return [section, go];
}

export function Sparkline({ data = [], color = '#046a4a', w = 96, h = 34 }) {
  if (!data.length) return null;
  const max = Math.max(...data, 1), min = Math.min(...data, 0);
  const pts = data.map((v, i) => `${(i / Math.max(data.length - 1, 1)) * (w - 6) + 3},${h - 4 - ((v - min) / Math.max(max - min, 1)) * (h - 10)}`).join(' ');
  return <svg className="db-spark" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
    <polyline points={pts} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={pts.split(' ').pop().split(',')[0]} cy={pts.split(' ').pop().split(',')[1]} r="3.2" fill={color} />
  </svg>;
}

export function Kpi({ icon, label, value, sub, trend, spark, tone }) {
  return <div className="db-kpi">
    <div className="db-kpi-top">
      <span className={`db-kpi-icon ${tone || ''}`}><Icon name={icon} size={20} /></span>
      {spark && <Sparkline data={spark} color={tone === 'amber' ? '#d97706' : tone === 'sky' ? '#0284c7' : '#046a4a'} />}
    </div>
    <b>{value}</b><span className="db-kpi-label">{label}</span>
    {(sub || trend) && <small>{trend && <em className={trend.startsWith('-') ? 'down' : 'up'}>{trend}</em>} {sub}</small>}
  </div>;
}

export function BarChart({ data }) {
  const max = Math.max(...data.map(d => d.v), 1);
  return <svg viewBox="0 0 520 230" className="db-chart" role="img" aria-label="Bar chart">
    {[0, 1, 2, 3].map(i => <line key={i} x1="34" x2="500" y1={40 + i * 47} y2={40 + i * 47} stroke="rgba(4,80,56,.10)" strokeWidth="1" />)}
    {data.map((d, i) => {
      const h = (d.v / max) * 140, x = 52 + i * 118;
      return <g key={d.label}>
        <rect x={x} y={182 - h} width="62" height={Math.max(h, 4)} rx="10" fill={d.color} />
        <text x={x + 31} y={170 - h} textAnchor="middle" fontWeight="800" fontSize="17" fill="#06392b">{d.v}</text>
        <text x={x + 31} y="208" textAnchor="middle" fontSize="13" fontWeight="600" fill="#4d6157">{d.label}</text>
      </g>;
    })}
  </svg>;
}

export function Donut({ data, centerLabel }) {
  const total = Math.max(data.reduce((a, d) => a + d.v, 0), 1);
  const R = 62, C = 2 * Math.PI * R;
  let acc = 0;
  return <div className="db-donut-wrap">
    <svg viewBox="0 0 160 160" className="db-donut" role="img" aria-label="Donut chart">
      <circle cx="80" cy="80" r={R} fill="none" stroke="#e9f5ef" strokeWidth="20" />
      {data.filter(d => d.v > 0).map(d => {
        const frac = d.v / total, dash = `${Math.max(frac * C - 3, 0)} ${C}`;
        const el = <circle key={d.label} cx="80" cy="80" r={R} fill="none" stroke={d.color} strokeWidth="20"
          strokeDasharray={dash} strokeDashoffset={-acc * C} transform="rotate(-90 80 80)" strokeLinecap="round" />;
        acc += frac; return el;
      })}
      <text x="80" y="76" textAnchor="middle" fontWeight="800" fontSize="26" fill="#06392b">{total}</text>
      <text x="80" y="98" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#4d6157">{centerLabel}</text>
    </svg>
    <ul className="db-legend">
      {data.map(d => <li key={d.label}><i style={{ background: d.color }} /> {d.label} <b>{d.v}</b>
        <span>{Math.round(d.v / total * 100)}%</span></li>)}
    </ul>
  </div>;
}

export function Card({ title, sub, action, children, className = '', pad = true }) {
  return <section className={`db-card ${pad ? '' : 'db-card-flush'} ${className}`}>
    {(title || action) && <div className="db-card-head">
      <div>{title && <h3>{title}</h3>}{sub && <p>{sub}</p>}</div>
      {action}
    </div>}
    {children}
  </section>;
}

export function Empty({ icon = 'inbox', title, sub, action }) {
  return <div className="db-empty">
    <span className="db-empty-icon"><Icon name={icon} size={26} /></span>
    <b>{title}</b>{sub && <p>{sub}</p>}{action}
  </div>;
}

export function Pagination({ page, pages, onPage, total, perPage }) {
  if (pages <= 1) return total != null
    ? <div className="db-pager"><span>{total} record{total !== 1 ? 's' : ''}</span></div> : null;
  const nums = [...new Set([1, page - 1, page, page + 1, pages].filter(n => n >= 1 && n <= pages))].sort((a, b) => a - b);
  return <div className="db-pager">
    <span>{total != null ? `${Math.min((page - 1) * perPage + 1, total)}–${Math.min(page * perPage, total)} of ${total}` : `Page ${page} of ${pages}`}</span>
    <div className="db-pager-btns">
      <button disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">‹</button>
      {nums.map((n, i) => <span key={n} style={{ display: 'contents' }}>
        {i > 0 && nums[i - 1] < n - 1 && <em>…</em>}
        <button className={n === page ? 'on' : ''} onClick={() => onPage(n)} aria-current={n === page ? 'page' : undefined}>{n}</button>
      </span>)}
      <button disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page">›</button>
    </div>
  </div>;
}

export function Drawer({ title, sub, onClose, children }) {
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return <div className="db-drawer-wrap">
    <div className="db-drawer-overlay" onClick={onClose} />
    <aside className="db-drawer" role="dialog" aria-label={title}>
      <div className="db-drawer-head">
        <div><h3>{title}</h3>{sub && <p>{sub}</p>}</div>
        <button className="db-icon-btn" onClick={onClose} aria-label="Close panel"><Icon name="x" size={18} /></button>
      </div>
      <div className="db-drawer-body">{children}</div>
    </aside>
  </div>;
}

export function Modal({ title, onClose, children }) {
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return <div className="modal-overlay" onClick={onClose}>
    <div className="modal db-modal" role="dialog" aria-label={title} onClick={e => e.stopPropagation()}>
      <div className="db-drawer-head" style={{ padding: 0, marginBottom: 16 }}>
        <h3 style={{ fontSize: '1.25rem' }}>{title}</h3>
        <button className="db-icon-btn" onClick={onClose} aria-label="Close dialog"><Icon name="x" size={18} /></button>
      </div>
      {children}
    </div>
  </div>;
}

/* ---------------- the shell ---------------- */
export function DashShell({
  role, userName, userSub, groups, section, onSection, title,
  searchItems = [], onSearchJump, bellItems = [], bellAction, profileLinks = [], children,
}) {
  const [collapsed, setCollapsed] = useState(() => typeof window !== 'undefined' && window.innerWidth <= 1100 && window.innerWidth > 820);
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(''); // 'bell' | 'profile' | 'search'
  const [q, setQ] = useState('');
  const topRef = useRef(null);
  const flatNav = groups.flatMap(g => g.items);
  const current = flatNav.find(i => i.id === section);
  const unreadBell = bellItems.filter(b => b.unread).length;

  const allSearch = useMemo(() => [
    ...flatNav.map(i => ({ label: i.label, sub: `${role} section`, icon: i.icon, section: i.id })),
    ...searchItems,
  ], [groups, searchItems]); // eslint-disable-line react-hooks/exhaustive-deps
  const results = q.trim().length >= 2
    ? allSearch.filter(i => (i.label + ' ' + (i.sub || '')).toLowerCase().includes(q.trim().toLowerCase())).slice(0, 8)
    : [];

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') { setMenu(''); setDrawer(false); } };
    const onDown = e => { if (topRef.current && !topRef.current.contains(e.target)) setMenu(''); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown); };
  }, []);

  const jump = item => {
    setMenu(''); setQ(''); setDrawer(false);
    if (onSearchJump && item.q != null) onSearchJump(item);
    onSection(item.section);
  };
  const goSection = id => { setDrawer(false); setMenu(''); onSection(id); };
  const burger = () => { if (window.innerWidth <= 820) setDrawer(d => !d); else setCollapsed(c => !c); };

  return <div className={`db-shell ${collapsed ? 'collapsed' : ''} ${drawer ? 'drawer-open' : ''}`}>
    <aside className="db-side" aria-label={`${role} navigation`}>
      <Link className="db-logo" to="/" aria-label="Doctors Hospital home">
        <span className="logo-mark"><svg width="26" height="26" viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="#fff" /></svg></span>
        <span className="db-logo-text"><b>Doctors Hospital</b><small>{role}</small></span>
      </Link>
      <div className="db-user">
        <span className="db-avatar">{initials(userName)}<i className="db-online" /></span>
        <span className="db-user-text"><b>{userName}</b><small>{userSub}</small></span>
      </div>
      <nav className="db-nav">
        {groups.map(g => <div className="db-nav-group" key={g.label}>
          <h6>{g.label}</h6>
          {g.items.map(item => (
            <button key={item.id} title={item.label} aria-current={section === item.id ? 'page' : undefined}
              className={`db-nav-item ${section === item.id ? 'on' : ''}`} onClick={() => goSection(item.id)}>
              <Icon name={item.icon} size={19} />
              <span className="db-nav-label">{item.label}</span>
              {item.badge > 0 && <span className="db-nav-badge">{item.badge}</span>}
            </button>))}
        </div>)}
      </nav>
      <div className="db-side-foot">
        <a className="db-emg" href={HOSPITAL.phoneHref} title={`24/7 Emergency ${HOSPITAL.phone}`}>
          <Icon name="ambulance" size={19} />
          <span className="db-nav-label"><b>24/7 Emergency</b><small>{HOSPITAL.phone}</small></span>
        </a>
        <Link className="db-nav-item" to="/" title="View website">
          <Icon name="external" size={18} /><span className="db-nav-label">View website</span>
        </Link>
        <button className="db-nav-item db-collapse-btn" onClick={() => setCollapsed(c => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          <span style={{ transform: collapsed ? 'rotate(180deg)' : undefined, display: 'grid' }}><Icon name="chevL" size={18} /></span>
          <span className="db-nav-label">Collapse</span>
        </button>
      </div>
    </aside>
    {drawer && <div className="db-overlay" onClick={() => setDrawer(false)} />}

    <div className="db-main">
      <header className="db-top" ref={topRef}>
        <button className="db-icon-btn db-burger" onClick={burger} aria-label="Toggle sidebar menu"><Icon name="menu" size={20} /></button>
        <div className="db-title">
          <h1>{title || current?.label || role}</h1>
          <p>{role} <span aria-hidden="true">›</span> {current?.label || 'Overview'}</p>
        </div>
        <div className="db-search">
          <Icon name="search" size={17} />
          <input value={q} placeholder="Search sections, records…"
            aria-label={`Search ${role.toLowerCase()}`}
            onChange={e => { setQ(e.target.value); setMenu('search'); }}
            onFocus={() => q.trim().length >= 2 && setMenu('search')}
            onKeyDown={e => { if (e.key === 'Enter' && results[0]) jump(results[0]); }} />
          {menu === 'search' && q.trim().length >= 2 && (
            <div className="db-menu db-search-menu" role="listbox" aria-label="Search results">
              {results.length ? results.map((r, i) => (
                <button key={i} className="db-menu-item" onClick={() => jump(r)}>
                  <span className="db-menu-icon"><Icon name={r.icon || 'search'} size={16} /></span>
                  <span><b>{r.label}</b><small>{r.sub}</small></span>
                </button>))
                : <p className="db-menu-empty">No matches for “{q}”.</p>}
            </div>)}
        </div>
        <Link className="db-view-site" to="/"><Icon name="home" size={17} /> <span>Website</span></Link>
        <div className="db-top-rel">
          <button className="db-icon-btn" aria-label={`Notifications${unreadBell ? `, ${unreadBell} unread` : ''}`}
            aria-expanded={menu === 'bell'} onClick={() => setMenu(menu === 'bell' ? '' : 'bell')}>
            <Icon name="bell" size={19} />
            {unreadBell > 0 && <span className="db-dot-badge">{unreadBell}</span>}
          </button>
          {menu === 'bell' && <div className="db-menu db-bell-menu" role="menu" aria-label="Notifications">
            <div className="db-menu-head"><b>Notifications</b>{unreadBell > 0 && <span className="badge gold">{unreadBell} new</span>}</div>
            {bellItems.length ? bellItems.slice(0, 8).map(b => (
              <button key={b.id} className={`db-menu-item ${b.unread ? 'unread' : ''}`}
                onClick={() => { b.onClick?.(); if (b.section) goSection(b.section); else setMenu(''); }}>
                <span className="db-menu-icon"><Icon name={b.icon || 'bell'} size={16} /></span>
                <span><b>{b.text}</b>{b.sub && <small>{b.sub}</small>}</span>
              </button>))
              : <p className="db-menu-empty">Nothing new right now.</p>}
            {bellAction && <button className="db-menu-foot" onClick={() => { bellAction.onClick(); }}>{bellAction.label}</button>}
          </div>}
        </div>
        <div className="db-top-rel">
          <button className="db-profile" aria-expanded={menu === 'profile'} aria-label="Profile menu"
            onClick={() => setMenu(menu === 'profile' ? '' : 'profile')}>
            <span className="db-avatar sm">{initials(userName)}</span>
            <span className="db-profile-text"><b>{userName}</b><small>{userSub}</small></span>
            <span className="db-chev">▾</span>
          </button>
          {menu === 'profile' && <div className="db-menu db-profile-menu" role="menu" aria-label="Profile">
            <div className="db-menu-head"><span className="db-avatar sm">{initials(userName)}</span>
              <span><b>{userName}</b><small style={{ display: 'block', color: 'var(--slate)' }}>{userSub}</small></span></div>
            {profileLinks.map((l, i) => l.to
              ? <Link key={i} className="db-menu-item" to={l.to} onClick={() => setMenu('')}>
                  <span className="db-menu-icon"><Icon name={l.icon} size={16} /></span><span><b>{l.label}</b>{l.sub && <small>{l.sub}</small>}</span></Link>
              : l.href
                ? <a key={i} className="db-menu-item" href={l.href} onClick={() => setMenu('')}>
                    <span className="db-menu-icon"><Icon name={l.icon} size={16} /></span><span><b>{l.label}</b>{l.sub && <small>{l.sub}</small>}</span></a>
                : <button key={i} className="db-menu-item" onClick={() => goSection(l.section)}>
                    <span className="db-menu-icon"><Icon name={l.icon} size={16} /></span><span><b>{l.label}</b>{l.sub && <small>{l.sub}</small>}</span></button>)}
          </div>}
        </div>
      </header>
      <main className="db-content">{children}
        <p className="db-foot-note">Doctors Hospital &amp; Medical Centre, Lahore · Demo dashboard — data is stored locally in this browser.
          Emergency: <a href={HOSPITAL.phoneHref}>{HOSPITAL.phone}</a></p>
      </main>
    </div>
  </div>;
}
