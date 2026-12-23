import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { DEPARTMENTS, DOCTORS, HOSPITAL, LAB_PACKAGES, deptImage, doctorImage } from './data';
import { useStore } from './store';

const PATHS = {
  phone: 'M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  mail: 'M3 6h18v12H3z M3 7l9 6 9-6',
  pin: 'M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3.5 2',
  cal: 'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4',
  heart: 'M12 20s-7.5-4.6-9.3-9A5.2 5.2 0 0 1 12 6.4 5.2 5.2 0 0 1 21.3 11C19.5 15.4 12 20 12 20z M4 12h4l1.5-3 2.5 5L13.5 12H20',
  cross: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  doc: 'M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6',
  flask: 'M10 3h4 M11 3v6l-5.5 9A2.4 2.4 0 0 0 7.6 21h8.8a2.4 2.4 0 0 0 2.1-3.6L13 9V3 M8.5 15h7',
  scan: 'M4 8V5a1 1 0 0 1 1-1h3 M16 4h3a1 1 0 0 1 1 1v3 M20 16v3a1 1 0 0 1-1 1h-3 M8 20H5a1 1 0 0 1-1-1v-3 M4 12h16',
  baby: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M9 11h.01 M15 11h.01 M9.5 15.5a3.5 3.5 0 0 0 5 0',
  bone: 'M7 10a3 3 0 1 1 3-3l4 4a3 3 0 1 1 3 3 3 3 0 1 1-4.2 2.8L9 13a3 3 0 1 1-2-3z',
  brain: 'M9 4a3.5 3.5 0 0 0-3.4 4.4A4 4 0 0 0 7 16a3.6 3.6 0 0 0 5 3.4V7A3.6 3.6 0 0 0 9 4z M15 4a3.5 3.5 0 0 1 3.4 4.4A4 4 0 0 1 17 16a3.6 3.6 0 0 1-5 3.4V7a3.6 3.6 0 0 1 3-3z',
  eye: 'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  shield: 'M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z M9 12l2 2 4-4.5',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5 M16 4.6a3.5 3.5 0 0 1 0 6.8 M18.5 15.4c1.5.8 2.4 2.3 2.7 4.6',
  chat: 'M4 5h16v11H9l-5 4z',
  arrow: 'M4 12h15 M14 6l6 6-6 6',
  star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z',
  ambulance: 'M3 7h11v9H3z M14 10h4l3 3v3h-7 M6.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M17.5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M8.5 9.5v4 M6.5 11.5h4',
  drop: 'M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z',
  robot: 'M7 9h10v9H7z M12 9V5 M9 5h6 M10 13h.01 M14 13h.01 M10 16h4 M4 13v4 M20 13v4',
  ribbon: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8z M9.5 11L7 20l5-2.6L17 20l-2.5-9',
  search: 'M11 5a6 6 0 1 0 0 12 6 6 0 0 0 0-12z M15.5 15.5L21 21',
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z M5 11a7 7 0 0 0 14 0 M12 18v3',
  video: 'M3 7h12v10H3z M15 10.5l6-3.5v10l-6-3.5',
  volume: 'M4 10v4h4l5 4V6l-5 4z M16.5 9a4.5 4.5 0 0 1 0 6 M19 6.5a8 8 0 0 1 0 11',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l1.5 3h-15z M10 21a2.2 2.2 0 0 0 4 0',
  card: 'M3 6h18v12H3z M3 10h18 M7 15h4',
  send: 'M21 3L10 14 M21 3l-7 18-4-7-7-4z',
  grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M12 3v3 M12 18v3 M3 12h3 M18 12h3 M5.6 5.6l2.1 2.1 M16.3 16.3l2.1 2.1 M18.4 5.6l-2.1 2.1 M7.7 16.3l-2.1 2.1',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.8.3-.9 1-.9 1.7 M12 17h.01',
  download: 'M12 4v11 M7 11l5 5 5-5 M5 20h14',
  check: 'M4.5 12.5l5 5L19.5 7',
  x: 'M6 6l12 12 M18 6L6 18',
  menu: 'M4 7h16 M4 12h16 M4 17h16',
  activity: 'M3 12h4l2.5-6 4 12L16 12h5',
  home: 'M4 11l8-7 8 7 M6.5 9.5V20h11V9.5',
  trash: 'M4 7h16 M9 7V4h6v3 M6.5 7l1 13h9l1-13 M10 11v6 M14 11v6',
  plus: 'M12 5v14 M5 12h14',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4.5 20c1-3.6 4-5.4 7.5-5.4s6.5 1.8 7.5 5.4',
  chevL: 'M14.5 5.5L8 12l6.5 6.5',
  external: 'M14 4h6v6 M20 4L11 13 M9 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-4',
  inbox: 'M4 5h16v11h-5l-2 3h-2l-2-3H4z M4 13h5l2 3h2l2-3h5',
};
export const Icon = ({ name, size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name] || PATHS.cross} /></svg>
);
export const deptIcon = name => {
  const n = name.toLowerCase();
  if (n.includes('cardio') || n.includes('heart')) return 'heart';
  if (n.includes('robot')) return 'robot';
  if (n.includes('cancer') || n.includes('oncol')) return 'ribbon';
  if (n.includes('pediatr') || n.includes('neonat') || n.includes('women') || n.includes('obstet') || n.includes('gyne')) return 'baby';
  if (n.includes('ortho') || n.includes('spine')) return 'bone';
  if (n.includes('neuro') || n.includes('psych')) return 'brain';
  if (n.includes('ophthal') || n.includes('eye')) return 'eye';
  if (n.includes('radio') || n.includes('diagnos') || n.includes('imaging')) return 'scan';
  if (n.includes('lab') || n.includes('patho')) return 'flask';
  if (n.includes('emergency') || n.includes('ambulance')) return 'ambulance';
  if (n.includes('nephro') || n.includes('kidney') || n.includes('urolog')) return 'drop';
  if (n.includes('primary') || n.includes('internal')) return 'users';
  return 'cross';
};

const HUES = [['#e3f2e9', '#bfe3d2'], ['#e9f5ef', '#c8e8d8'], ['#eef7f1', '#d3ecdf'], ['#e6f3ec', '#b9dec9'], ['#f0f7f2', '#cfe9da']];
const hash = s => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);
export function Scene({ seed = 'DHMC', label = '', height = 210 }) {
  const [a, b] = HUES[hash(seed) % HUES.length];
  const gid = 'g' + hash(seed + label);
  return (
    <svg viewBox="0 0 640 360" style={{ width: '100%', height, objectFit: 'cover' }} role="img" aria-label={label || seed} preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width="640" height="360" fill={`url(#${gid})`} />
      <circle cx="540" cy="60" r="120" fill="rgba(255,255,255,.55)" /><circle cx="80" cy="320" r="140" fill="rgba(4,106,74,.10)" />
      <g fill="rgba(255,255,255,.88)" stroke="rgba(6,57,43,.14)"><rect x="90" y="150" width="150" height="180" rx="10" /><rect x="260" y="95" width="190" height="235" rx="10" /><rect x="470" y="175" width="110" height="155" rx="10" /></g>
      <g fill="rgba(4,106,74,.55)">{[0,1,2,3].map(r => [0,1,2,3,4].map(c => <rect key={r+'-'+c} x={282 + c * 34} y={150 + r * 42} width="18" height="24" rx="3" opacity={((r + c + hash(seed)) % 3) ? .9 : .35} />))}</g>
      <path d="M340 52h30v30h30v30h-30v30h-30v-30h-30V82h30z" fill="#046a4a" />
      <path d="M0 332 Q160 300 320 326 T640 318 V360 H0z" fill="rgba(6,57,43,.14)" />
      {label && <text x="320" y="322" textAnchor="middle" fill="#06392b" fontFamily="Plus Jakarta Sans,Inter,sans-serif" fontSize="27" fontWeight="650">{label}</text>}
    </svg>
  );
}
export function Avatar({ name, size = 96 }) {
  const initials = name.replace(/^Dr\.?\s*/i, '').split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const [a, b] = HUES[hash(name) % HUES.length];
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={name}>
      <defs><linearGradient id={'av' + hash(name)} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width="120" height="120" fill={`url(#av${hash(name)})`} />
      <circle cx="60" cy="46" r="21" fill="#06392b" opacity=".85" />
      <path d="M22 112c5-24 20-34 38-34s33 10 38 34z" fill="#06392b" opacity=".85" />
      <path d="M48 84h24l-4 28H52z" fill="#046a4a" />
      <text x="60" y="24" textAnchor="middle" fill="#03513a" fontSize="15" fontWeight="800" fontFamily="Inter,sans-serif">{initials}</text>
    </svg>
  );
}
export const SectionHead = ({ eyebrow, title, lead }) => (
  <div className="section-head"><div className="eyebrow">{eyebrow}</div><h2>{title}</h2>{lead && <p className="lead">{lead}</p>}</div>
);
export function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }), { threshold: .12 });
    io.observe(el); return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`rv ${className}`} style={{ transitionDelay: delay + 'ms' }}>{children}</div>;
}
export function Counter({ value }) {
  const ref = useRef(null); const [shown, setShown] = useState(value);
  useEffect(() => {
    const m = String(value).match(/^([\d,]+)(.*)$/); if (!m) return;
    const target = parseInt(m[1].replace(/,/g, ''), 10); if (!target || target < 20) return;
    const el = ref.current; let raf;
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return; io.disconnect();
      const t0 = performance.now();
      const tick = t => { const k = Math.min(1, (t - t0) / 1500); const e = 1 - Math.pow(1 - k, 3);
        setShown(Math.round(target * e).toLocaleString('en-US') + m[2]); if (k < 1) raf = requestAnimationFrame(tick); };
      raf = requestAnimationFrame(tick);
    }, { threshold: .4 });
    if (el) io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <b ref={ref}>{shown}</b>;
}
export const PageHero = ({ eyebrow, title, lead }) => (
  <section className="page-hero"><div className="wrap reveal"><div className="eyebrow" >{eyebrow}</div><h1 style={{ margin: '14px 0 12px' }}>{title}</h1>{lead && <p className="lead">{lead}</p>}</div></section>
);
export function FaqList({ items }) {
  const [open, setOpen] = useState(0);
  return <div>{items.map((f, i) => (
    <div className="faq" key={i}><button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>{f.q}<span>{open === i ? '−' : '+'}</span></button>
    {open === i && <p>{f.a}</p>}</div>))}</div>;
}
export const DoctorCard = ({ d }) => (
  <article className="card doc-card">
    {doctorImage(d) ? <img className="doc-photo" src={doctorImage(d)} alt={d.name} loading="lazy" width="560" height="700" />
      : <div className="avatar"><Avatar name={d.name} /></div>}
    <div className="spec">{d.department || d.specialty}</div>
    <h3 style={{ margin: '7px 0' }}>{d.name}</h3>
    {d.qualifications && <p className="qual">{d.qualifications}</p>}
    {d.timings && <p className="qual"><Icon name="clock" size={15} /> {d.timings}</p>}
    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
      <Link className="btn btn-pine btn-sm" to={`/doctors/${d.id}`}>View profile</Link>
      <Link className="btn btn-ghost btn-sm" to={`/book?doctor=${d.id}`}>Book visit</Link>
    </div>
  </article>
);

/* Compact horizontal doctor row — department sidebars / related lists.
   Small photo left, details right; never a giant avatar card. */
export const DoctorRow = ({ d }) => (
  <article className="doc-row">
    {doctorImage(d) ? <img className="doc-row-photo" src={doctorImage(d)} alt={d.name} loading="lazy" width="176" height="176" />
      : <span className="doc-row-photo avatar"><Avatar name={d.name} size={88} /></span>}
    <div className="doc-row-body">
      <div className="spec">{d.department || d.specialty}</div>
      <h4>{d.name}</h4>
      {d.qualifications && <p className="qual">{d.qualifications}</p>}
      {d.timings && <p className="qual"><Icon name="clock" size={14} /> {d.timings}</p>}
      <div className="doc-row-actions">
        <Link className="btn btn-pine btn-sm" to={`/doctors/${d.id}`}>View profile</Link>
        <Link className="btn btn-ghost btn-sm" to={`/book?doctor=${d.id}`}>Book visit</Link>
      </div>
    </div>
  </article>
);

export const DeptCard = ({ d }) => (
  <article className="card photo-card">
    <div className="ph"><img src={deptImage(d)} alt={d.name + ' at Doctors Hospital Lahore'} loading="lazy" width="1000" height="625" /><span className="tag">{d.name}</span></div>
    <div className="body">
      <div className="qicon"><Icon name={deptIcon(d.name)} /></div>
      <h3>{d.name}</h3><p>{d.summary}</p>
      <Link className="more" to={`/departments/${d.slug}`}>Explore department <Icon name="arrow" size={16} /></Link>
    </div>
  </article>
);

/* Shalamar-style navigation scene, mapped to DHMC real data:
   top utility bar -> white header -> dropdown sub-menus + Departments mega-menu */
export const DEPT_GROUPS = [
  ['Medical Specialties', ['internal-medicine', 'cardiology', 'neurology', 'gastroenterology', 'nephrology', 'pulmonology', 'diabetes-endocrinology', 'dermatology', 'psychiatry', 'psychology', 'rheumatology', 'clinical-hematology', 'infectious-disease-critical-care', 'medical-oncology', 'primary-care', 'clinical-nutrition']],
  ['Surgical Specialties', ['general-advanced-laparoscopic-surgery', 'cardiovascular-thoracic-surgery', 'neuro-surgery', 'orthopaedic-trauma-surgery', 'spine-surgery', 'plastic-reconstructive-surgery', 'dental-surgery', 'oral-maxillofacial-surgery', 'ophthalmology', 'ear-nose-throat-ent', 'urology', 'hepatobiliary-liver-transplant-surgery', 'kidney-transplant', 'surgical-oncology', 'robotic-surgery']],
  ['Women, Children & Allied', ['obstetrics-gynecology', 'women-s-health', 'pediatrics', 'physiotherapy', 'audiology', 'speech-therapy', 'interventional-pain-management', 'pain-regenerative-medicine']],
  ['Diagnostics, Centres & Support', ['emergency-care', 'cancer-center', 'oncology', 'radiology-diagnostic-imaging', 'interventional-radiology', 'surgical-radiology', 'diagnostics-laboratory-dhmc-lab', 'anesthesia']],
];
const MENUS = [
  { label: 'About Us', items: [
    ['Our story, mission & vision', '/about', 'Serving Lahore since 2000'],
    ['Facilities under one roof', '/about#facilities', 'ICU, theatres, wards, pharmacy & more'],
    ['Quality & safety', '/about#quality', 'Board-certified doctors, continuous improvement'],
    ['Farooq Hospital Group', '/about#group', 'Ownership & leadership since May 2024'],
    ['Contact & directions', '/contact', 'Canal Bank, Johar Town, Lahore'],
  ] },
  { label: 'Departments', mega: true },
  { label: 'Services & Facilities', wide: true, groups: [
    ['Critical care & in-patient', [
      ['Emergency & Ambulance', '/emergency'], ['ICU, CCU & PICU', '/about#facilities'],
      ['Dialysis Centre', '/departments/nephrology'], ['Robotic Surgery', '/departments/robotic-surgery'],
      ['Cancer Center', '/departments/cancer-center'],
    ]],
    ['Diagnostics & imaging', [
      ['Radiology & Diagnostic Imaging', '/departments/radiology-diagnostic-imaging'],
      ['Lab Health Packages', '/lab-packages'],
      ['Diagnostics & Laboratory', '/departments/diagnostics-laboratory-dhmc-lab'],
      ['640-Slice Cardiac CT & PET CT', '/about#facilities'],
    ]],
    ['Patient services', [
      ['Book Appointment', '/book'], ['Patient Portal', '/portal'],
      ['Emergency & Ambulance', '/emergency'], ['News & Health Articles', '/news'],
      ['FAQs', '/news#faqs'],
    ]],
  ] },
  { label: 'Doctors', alignRight: true, items: [
    ['Find a doctor', '/doctors', 'Search 132 consultants by name or specialty'],
    ['Consultants by department', '/departments', 'Browse every department and its doctors'],
    ['Book appointment', '/book', 'Request a consultant visit'],
    ['Patient Portal', '/portal', 'Track your appointment requests'],
  ] },
  { label: 'Patient Services', alignRight: true, items: [
    ['Book appointment', '/book', 'Department → doctor → date & time'],
    ['Patient Portal', '/portal', 'Appointments, messages & settings'],
    ['Lab packages & home sampling', '/lab-packages', 'Screening panels for the whole family'],
    ['Emergency & ambulance', '/emergency', '24/7 · ALS / BLS across Lahore'],
    ['FAQs', '/news#faqs', 'Common patient questions'],
    ['Contact us', '/contact', 'Phones, email & directions'],
  ] },
];

export function GlobalSearch({ onClose }) {
  const [q, setQ] = useState(''); const [idx, setIdx] = useState(0);
  const nav = useNavigate(); const inputRef = useRef(null);
  const { departments, doctors } = useStore();
  useEffect(() => { inputRef.current?.focus(); }, []);
  const query = q.trim().toLowerCase();
  const groups = query.length < 2 ? [] : [
    ['Doctors', doctors.filter(d => (d.name + d.department + d.specialty).toLowerCase().includes(query)).slice(0, 5)
      .map(d => ({ label: d.name, sub: d.department || d.specialty, to: `/doctors/${d.id}`, img: doctorImage(d) }))],
    ['Departments', departments.filter(d => (d.name + d.summary).toLowerCase().includes(query)).slice(0, 5)
      .map(d => ({ label: d.name, sub: 'Department', to: `/departments/${d.slug}`, img: deptImage(d) }))],
    ['Lab packages & services', [
      ...LAB_PACKAGES.filter(p => p.name.toLowerCase().includes(query)).slice(0, 3).map(p => ({ label: p.name, sub: p.tests.length + ' tests · Lab package', to: '/lab-packages' })),
      ...[['Book appointment', '/book'], ['Emergency & ambulance', '/emergency'], ['Patient portal', '/portal'], ['Lab packages', '/lab-packages']]
        .filter(([l]) => l.toLowerCase().includes(query)).map(([label, to]) => ({ label, sub: 'Service', to })),
    ]],
  ].filter(([, items]) => items.length);
  const flat = groups.flatMap(([, items]) => items);
  const go = item => { if (!item) return; onClose(); nav(item.to); };
  const onKey = e => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx(i => Math.min(flat.length - 1, i + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setIdx(i => Math.max(0, i - 1)); }
    if (e.key === 'Enter') go(flat[idx]);
  };
  let n = -1;
  return <div className="search-overlay" onClick={onClose}>
    <div className="search-box" role="dialog" aria-label="Search DHMC" onClick={e => e.stopPropagation()}>
      <div className="s-input"><Icon name="search" size={22} />
        <input ref={inputRef} value={q} onChange={e => { setQ(e.target.value); setIdx(0); }} onKeyDown={onKey}
          placeholder="Search doctors, departments, lab packages…" aria-label="Search doctors, departments and services" />
        <button className="search-btn" onClick={onClose} aria-label="Close search">✕</button></div>
      <div className="search-results">
        {query.length < 2 && <div className="s-empty">Try “cardiology”, a doctor’s name, or “executive checkup”.</div>}
        {query.length >= 2 && !flat.length && <div className="s-empty">No matches for “{q}”. Call {HOSPITAL.phone} for guidance.</div>}
        {groups.map(([title, items]) => <div key={title}><h6>{title}</h6>
          {items.map(item => { n++; const my = n; return (
            <button key={title + item.label} className={`s-result ${my === idx ? 'on' : ''}`} onMouseEnter={() => setIdx(my)} onClick={() => go(item)}>
              {item.img ? <img src={item.img} alt="" loading="lazy" /> : <span className="qicon" style={{ width: 44, height: 44 }}><Icon name="cross" size={19} /></span>}
              <span>{item.label}<small>{item.sub}</small></span>
            </button>); })}
        </div>)}
      </div>
    </div>
  </div>;
}
export function BackTop() {
  const [show, setShow] = useState(false);
  useEffect(() => { const f = () => setShow(window.scrollY > 700); window.addEventListener('scroll', f, { passive: true }); f(); return () => window.removeEventListener('scroll', f); }, []);
  return show ? <button className="back-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>↑</button> : null;
}

const Logo = ({ light = false }) => (
  <Link className="logo" to="/">
    <span className="logo-mark"><svg width="28" height="28" viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="#fff" /></svg></span>
    <span><b style={light ? { color: '#fff' } : undefined}>Doctors Hospital</b>
    <small style={light ? { color: '#a9cfba' } : undefined}>&amp; Medical Centre · Lahore</small></span>
  </Link>
);
export function Header() {
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState('');
  const [mOpen, setMOpen] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const { departments, site } = useStore();
  const { pathname } = useLocation();
  const headerRef = useRef(null);
  const closeTimer = useRef(null);
  const bySlug = Object.fromEntries(departments.map(d => [d.slug, d]));
  const closeAll = () => { setOpen(false); setOpenMenu(''); setMOpen(''); };
  /* Submenu behaviour: opens on hover/click/focus, closes when the mouse
     leaves (short grace delay + CSS hover bridge so moving into the menu
     doesn't flicker), on outside click, Escape, and route change. */
  const openNow = label => { clearTimeout(closeTimer.current); setOpenMenu(label); };
  const closeSoon = () => { clearTimeout(closeTimer.current); closeTimer.current = setTimeout(() => setOpenMenu(''), 220); };
  useEffect(() => { closeAll(); }, [pathname]);
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') closeAll(); };
    const onDown = e => { if (headerRef.current && !headerRef.current.contains(e.target)) setOpenMenu(''); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown); clearTimeout(closeTimer.current); };
  }, []);
  const deptGroups = DEPT_GROUPS.map(([title, slugs]) => [title, slugs.map(s => bySlug[s]).filter(Boolean)]);
  return <>
    {site?.announcementOn && site.announcement &&
      <div className="announce" role="status"><div className="wrap"><Icon name="bell" size={16} /> {site.announcement}</div></div>}
    <div className="topbar"><div className="wrap">
      {site?.emergencyOn !== false &&
        <a className="emg" href={HOSPITAL.phoneHref}><Icon name="phone" size={15} /> {site?.emergencyText || `24/7 Emergency ${HOSPITAL.phone}`}</a>}
      <a className="hide-m" href={`mailto:${HOSPITAL.email}`}><Icon name="mail" size={15} /> {HOSPITAL.email}</a>
      <span className="hide-m" style={{ gap: 7, alignItems: 'center' }}><Icon name="pin" size={15} /> Canal Bank, Johar Town, Lahore</span>
      <span className="sp" />
      <Link className="util" to="/portal">Patient Portal</Link>
      <Link className="util hide-m" to="/emergency">Emergency</Link>
      <Link className="util hide-m" to="/admin">Admin</Link>
    </div></div>
    <header className="nav" ref={headerRef}><div className="wrap">
      <Logo />
      <nav className="nav-links" aria-label="Main">
        <span className="nav-item"><NavLink to="/" end className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>Home</NavLink></span>
        {MENUS.map(menu => (
          <span className={`nav-item ${menu.mega ? 'mega-item' : ''} ${openMenu === menu.label ? 'open' : ''}`} key={menu.label}
            onMouseEnter={() => openNow(menu.label)} onMouseLeave={closeSoon}
            onFocus={() => openNow(menu.label)}
            onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) closeSoon(); }}>
            <button type="button" className="nav-link" aria-haspopup="true" aria-expanded={openMenu === menu.label}
              onClick={() => openNow(menu.label)}>
              {menu.label} <span className="chev">▾</span>
            </button>
            {menu.mega ? (
              <div className="mega" role="menu" aria-label="Departments">
                <div className="mega-grid">
                  {deptGroups.map(([title, depts]) => (
                    <div key={title}><h5>{title}</h5>
                      {depts.map(d => <Link key={d.slug} to={`/departments/${d.slug}`} onClick={closeAll}>{d.name}</Link>)}
                    </div>))}
                </div>
                <div className="mega-foot">
                  <p><b>{departments.length} departments</b> · 200+ specialities &amp; sub-specialties under one roof.</p>
                  <span style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <Link className="btn btn-ghost btn-sm" to="/departments" onClick={closeAll}>All departments</Link>
                    <Link className="btn btn-gold btn-sm" to="/book" onClick={closeAll}><Icon name="cal" size={16} /> Book appointment</Link>
                  </span>
                </div>
              </div>
            ) : (
              <div className={`drop ${menu.alignRight ? 'drop-right' : ''}`} role="menu" aria-label={menu.label} style={menu.wide ? { minWidth: 340 } : undefined}>
                {menu.groups ? menu.groups.map(([title, items]) => (
                  <div key={title}><div className="drop-head">{title}</div>
                    {items.map(([label, to]) => <Link key={title + label} to={to} onClick={closeAll}>{label}</Link>)}
                  </div>
                )) : menu.items.map(([label, to, sub]) => (
                  <Link key={label} to={to} onClick={closeAll}>{label}{sub && <small>{sub}</small>}</Link>
                ))}
              </div>
            )}
          </span>
        ))}
        <span className="nav-item"><NavLink to="/news" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>News</NavLink></span>
        <span className="nav-item"><NavLink to="/contact" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>Contact</NavLink></span>
      </nav>
      <button className="search-btn" aria-label="Search" onClick={() => setSearchOpen(true)}><Icon name="search" size={20} /></button>
      <Link className="btn btn-gold" to="/book"><Icon name="cal" size={18} /> Book appointment</Link>
      <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
    </div>
    <div className={`mobile-menu wrap ${open ? 'open' : ''}`}>
      <div className="m-acc"><Link className="m-top" to="/" onClick={closeAll}>Home</Link></div>
      {MENUS.map(menu => (
        <div className={`m-acc ${mOpen === menu.label ? 'open' : ''}`} key={menu.label}>
          <button type="button" aria-expanded={mOpen === menu.label} onClick={() => setMOpen(mOpen === menu.label ? '' : menu.label)}>
            {menu.label} <span className="chev">▾</span>
          </button>
          {mOpen === menu.label && <div className="m-sub">
            {menu.mega ? <>
              {deptGroups.map(([title, depts]) => (
                <div key={title}><h6>{title}</h6>
                  {depts.map(d => <Link key={d.slug} to={`/departments/${d.slug}`} onClick={closeAll}>{d.name}</Link>)}
                </div>))}
              <h6>Departments</h6>
              <Link to="/departments" onClick={closeAll}>All departments</Link>
            </> : menu.groups ? menu.groups.map(([title, items]) => (
              <div key={title}><h6>{title}</h6>
                {items.map(([label, to]) => <Link key={title + label} to={to} onClick={closeAll}>{label}</Link>)}
              </div>
            )) : menu.items.map(([label, to]) => <Link key={label} to={to} onClick={closeAll}>{label}</Link>)}
          </div>}
        </div>
      ))}
      <div className="m-acc"><Link className="m-top" to="/news" onClick={closeAll}>News &amp; Health Articles</Link></div>
      <div className="m-acc"><Link className="m-top" to="/contact" onClick={closeAll}>Contact</Link></div>
      <div className="m-acc"><Link className="m-top" to="/portal" onClick={closeAll}>Patient Portal</Link></div>
      <Link className="btn btn-gold" to="/book" onClick={closeAll} style={{ width: '100%', marginTop: 16 }}><Icon name="cal" size={18} /> Book appointment</Link>
    </div></header>
    {searchOpen && <GlobalSearch onClose={() => setSearchOpen(false)} />}
  </>;
}
export function Footer() {
  return <footer><div className="wrap">
    <div className="cols">
      <div>
        <div style={{ marginBottom: 16 }}><Logo light /></div>
        <p>Accessible, innovative, all-rounded medical care at par with international standards — serving Lahore since 2000.</p>
        <p><Icon name="pin" size={16} /> {HOSPITAL.address}</p>
        <p><Icon name="phone" size={16} /> {HOSPITAL.phone} · 042-35302701-14<br /><Icon name="mail" size={16} /> {HOSPITAL.email}</p>
      </div>
      <div><h4>Important links</h4><Link to="/about">About DHMC</Link><Link to="/about#facilities">Facilities</Link><Link to="/departments">Clinical departments</Link><Link to="/doctors">Find a doctor</Link><Link to="/news">News &amp; health articles</Link></div>
      <div><h4>Quick links</h4><Link to="/book">Book appointment</Link><Link to="/portal">Patient portal</Link><Link to="/lab-packages">Lab health packages</Link><Link to="/emergency">Emergency &amp; ambulance</Link><Link to="/contact">Contact &amp; directions</Link></div>
      <div><h4>Patient services</h4><Link to="/book">Request an appointment</Link><Link to="/portal">Track my requests</Link><Link to="/lab-packages">Home sampling</Link><Link to="/news#faqs">FAQs</Link><Link to="/admin">Hospital admin (demo)</Link></div>
      <div><h4>24/7 Emergency</h4><p>Our emergency department, pharmacy and ambulance service are open round the clock.</p>
        <a className="btn btn-gold" href={HOSPITAL.phoneHref} style={{ marginTop: 8 }}><Icon name="phone" size={18} /> {HOSPITAL.phone}</a>
        <p style={{ fontSize: '.88rem' }}>Robotic surgery: {HOSPITAL.roboticPhone}</p></div>
    </div>
    <div className="foot-bottom"><span>© {new Date().getFullYear()} Doctors Hospital &amp; Medical Centre, Lahore.</span><span>Demo website — data from doctorshospital.com.pk</span></div>
  </div></footer>;
}
export const MobileBar = () => (
  <div className="mobile-bar">
    <a className="call" href={HOSPITAL.phoneHref}><Icon name="phone" size={19} /> Emergency call</a>
    <Link className="book" to="/book"><Icon name="cal" size={19} /> Book appointment</Link>
  </div>
);

const REPLIES = [
  [/emergency|chest pain|breath|bleed|accident|unconscious/i, `This sounds urgent. Please call our 24/7 emergency line ${HOSPITAL.phone} right away, or come to the Emergency Department at Canal Bank, Johar Town, Lahore.`],
  [/video|telehealth|online consult/i, 'Video consultations are available: on the Book Appointment page choose “Video consultation”, pick your doctor and time, then join the call from the patient portal at your appointment time.'],
  [/appointment|book|visit|consult/i, 'You can request an appointment on the Book Appointment page — choose a department and doctor, pick a date, and the hospital will confirm your visit. Or call 042 111 223 377.'],
  [/robot/i, `DHMC is among the pioneers of robotic surgery in Pakistan. For robotic surgery consultations, call ${HOSPITAL.roboticPhone}.`],
  [/mri|ct scan|pet|scan|ultrasound|x-?ray/i, 'Our radiology department offers MRI, CT (including Punjab’s first 640-slice cardiac CT), PET scan, ultrasound, mammography, echocardiography and ETT. See Departments → Radiology & Diagnostic Imaging.'],
  [/lab|test|package|blood/i, 'We offer lab health packages including Executive, Basic, Cardiac, Metabolic and Well Women checkups. See the Lab Packages page for full test lists. Home sampling: 0316 4633 637.'],
  [/doctor|specialist|cardiolog|gyne|ortho/i, 'You can search 130+ consultants by name or specialty on the Doctors page, with qualifications and clinic timings.'],
  [/price|cost|charges|fee/i, 'For current charges please call 042 111 223 377 — the hospital will guide you accurately for your treatment or test.'],
  [/where|address|location|direction/i, `We are at ${HOSPITAL.address}. The Contact page has directions and phone numbers.`],
  [/timing|open|hours/i, 'The hospital, emergency department and pharmacy are open 24 hours, 7 days a week. Consultant clinic timings are listed on each doctor’s profile.'],
];
export function Chat() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('ai'); // 'ai' | 'live'
  const [msgs, setMsgs] = useState([{ from: 'bot', text: 'Assalam-o-Alaikum, I’m the DHMC AI assistant. Ask me about appointments, departments, doctors or lab packages. For emergencies call 042 111 223 377.' }]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const { chatThreads, startThread, sendChat, markThreadRead, settings, doctors: storeDoctors } = useStore();
  const [threadId, setThreadId] = useState(() => { try { return localStorage.getItem('dhmc-chat-thread') || ''; } catch { return ''; } });
  const [liveForm, setLiveForm] = useState({ name: settings?.name === 'Demo Patient' ? '' : settings?.name || '', phone: '' });
  const [liveText, setLiveText] = useState('');
  const bodyRef = useRef(null);
  const panelRef = useRef(null);
  const thread = chatThreads.find(t => t.id === threadId);
  /* Unread badge: the visitor's own thread, or the portal demo thread when
     no widget thread exists yet (admin replies there still badge the FAB). */
  const unread = thread ? (thread.unreadPatient || 0)
    : (chatThreads.find(t => t.id === 'thread-demo')?.unreadPatient || 0);
  useEffect(() => { bodyRef.current?.scrollTo({ top: 99999 }); }, [msgs, open, tab, thread?.messages.length]);
  useEffect(() => { if (open && tab === 'live' && threadId) markThreadRead(threadId, 'patient'); }, [open, tab, threadId, thread?.messages.length]);
  /* Escape closes; other UI (portal Messages) can open a tab via event. */
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    const onOpen = e => { setTab(e.detail?.tab === 'live' ? 'live' : 'ai'); setOpen(true); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('dhmc:open-chat', onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('dhmc:open-chat', onOpen); };
  }, []);
  useEffect(() => { if (open) panelRef.current?.querySelector('input')?.focus({ preventScroll: true }); }, [open, tab]);

  const resolve = t => {
    const low = t.toLowerCase();
    const doc = (storeDoctors?.length ? storeDoctors : DOCTORS).find(d => low.includes(d.name.replace(/^Dr\.?\s*/i, '').toLowerCase()));
    if (doc) return `${doc.name} — ${doc.department || doc.specialty}.${doc.qualifications ? ' ' + doc.qualifications + '.' : ''}${doc.timings ? ' Clinic timings: ' + doc.timings + '.' : ''} You can book a visit (in-person or video) from the Doctors page or call ${HOSPITAL.phone}.`;
    const dept = DEPARTMENTS.find(d => low.includes(d.name.toLowerCase().split(/[\s&]+/)[0]) && d.name.length > 4);
    if (dept && /(department|clinic|treatment|service|doctor|specialist|timing|book)/.test(low))
      return `${dept.name}: ${dept.summary} Request an appointment online or call ${HOSPITAL.phone}.`;
    const hit = REPLIES.find(([re]) => re.test(t));
    return hit ? hit[1] : 'I can help with appointments, departments, doctors, lab packages and directions. For anything medical or urgent, please call 042 111 223 377 — I can’t diagnose or prescribe. You can also switch to Live Chat to talk to our team.';
  };
  const sendAi = raw => {
    const t = (raw ?? text).trim(); if (!t) return;
    setText(''); setMsgs(m => [...m, { from: 'me', text: t }]); setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs(m => [...m, { from: 'bot', text: resolve(t) }]); }, 750);
  };
  const startLive = e => {
    e.preventDefault();
    const name = liveForm.name.trim() || 'Website visitor';
    const id = startThread(name, liveForm.phone.trim());
    try { localStorage.setItem('dhmc-chat-thread', id); } catch {}
    setThreadId(id);
    setTimeout(() => sendChat(id, 'team', `Assalam-o-Alaikum ${name}, you are connected to the DHMC team (demo). How can we help? For emergencies please call ${HOSPITAL.phone}.`), 600);
  };
  const sendLive = e => {
    e.preventDefault();
    const t = liveText.trim(); if (!t || !threadId) return;
    setLiveText(''); sendChat(threadId, 'patient', t);
  };
  return <>
    {open && <div className="chat-panel" role="dialog" aria-label="DHMC chat" ref={panelRef}>
      <div className="chat-head">
        <button className="chat-close" onClick={() => setOpen(false)} aria-label="Close chat"><Icon name="x" size={17} /></button>
        <b>Chat with DHMC</b><small><span className="online-dot" /> Team online · Emergency {HOSPITAL.phone}</small>
        <div className="chat-tabs" role="tablist" aria-label="Chat mode">
          <button role="tab" aria-selected={tab === 'ai'} className={tab === 'ai' ? 'on' : ''} onClick={() => setTab('ai')}>AI Assistant</button>
          <button role="tab" aria-selected={tab === 'live'} className={tab === 'live' ? 'on' : ''} onClick={() => setTab('live')}>
            Live Chat{unread > 0 && tab !== 'live' ? ` (${unread})` : ''}</button>
        </div>
      </div>
      {tab === 'ai' ? <>
        <div className="chat-body" ref={bodyRef}>{msgs.map((m, i) => <div key={i} className={`msg ${m.from === 'me' ? 'me' : ''}`}>{m.text}</div>)}{typing && <div className="msg typing" aria-label="Assistant is typing"><i /><i /><i /></div>}</div>
        <div className="suggest">{['Book appointment', 'Video consultation', 'Cardiology department', 'Lab packages', 'Emergency', 'Clinic timings'].map(s => <button key={s} onClick={() => sendAi(s)}>{s}</button>)}
          <button onClick={() => setTab('live')}>Talk to our team →</button></div>
        <form className="chat-foot" onSubmit={e => { e.preventDefault(); sendAi(); }}>
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Ask the AI assistant…" aria-label="AI chat message" />
          <button className="btn btn-pine btn-sm" type="submit">Send</button>
        </form>
      </> : !thread ? <>
        <div className="chat-body" ref={bodyRef}>
          <div className="msg">You are about to chat with the <b>DHMC hospital team</b> (demo). Share your name so we can help you. For emergencies, call <b>{HOSPITAL.phone}</b> instead of chatting.</div>
        </div>
        <form className="live-start" onSubmit={startLive}>
          <div className="field"><label>Your name</label>
            <input value={liveForm.name} onChange={e => setLiveForm({ ...liveForm, name: e.target.value })} placeholder="e.g. Muhammad Ahmad" required /></div>
          <div className="field"><label>Mobile number (optional)</label>
            <input value={liveForm.phone} onChange={e => setLiveForm({ ...liveForm, phone: e.target.value })} placeholder="03xx-xxxxxxx" /></div>
          <button className="btn btn-gold" type="submit" style={{ width: '100%' }}><Icon name="chat" size={18} /> Start live chat</button>
          <p className="live-note">Typically replies within a few minutes during hospital hours (demo — replies come from the admin inbox).</p>
        </form>
      </> : <>
        <div className="chat-body" ref={bodyRef}>
          {thread.messages.length === 0 && <div className="msg">Connected. Send your first message to the DHMC team.</div>}
          {thread.messages.map((m, i) => <div key={i} className={`msg ${m.from === 'patient' ? 'me' : ''}`}>{m.text}</div>)}
        </div>
        <form className="chat-foot" onSubmit={sendLive}>
          <input value={liveText} onChange={e => setLiveText(e.target.value)} placeholder="Message the hospital team…" aria-label="Live chat message" />
          <button className="btn btn-pine btn-sm" type="submit">Send</button>
        </form>
      </>}
    </div>}
    <button className="chat-fab" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close chat' : 'Open chat — AI assistant and live chat'}>
      <Icon name="chat" size={19} /> <span>{open ? 'Close' : 'Chat · AI + Live'}</span>
      {!open && unread > 0 && <span className="fab-badge" aria-label={`${unread} unread replies`}>{unread}</span>}
    </button>
  </>;
}
