import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { HOSPITAL } from './data';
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

const HUES = [['#0b4a41', '#0e7c66'], ['#123c5c', '#1d6f8e'], ['#5c3a10', '#c98f1f'], ['#3c2a5c', '#6b4fa1'], ['#5c1f2e', '#a13d55']];
const hash = s => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);
export function Scene({ seed = 'DHMC', label = '', height = 210 }) {
  const [a, b] = HUES[hash(seed) % HUES.length];
  const gid = 'g' + hash(seed + label);
  return (
    <svg viewBox="0 0 640 360" style={{ width: '100%', height, objectFit: 'cover' }} role="img" aria-label={label || seed} preserveAspectRatio="xMidYMid slice">
      <defs><linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
      <rect width="640" height="360" fill={`url(#${gid})`} />
      <circle cx="540" cy="60" r="120" fill="rgba(255,255,255,.10)" /><circle cx="80" cy="320" r="140" fill="rgba(0,0,0,.14)" />
      <g fill="rgba(255,255,255,.16)"><rect x="90" y="150" width="150" height="180" rx="10" /><rect x="260" y="95" width="190" height="235" rx="10" /><rect x="470" y="175" width="110" height="155" rx="10" /></g>
      <g fill="rgba(255,217,138,.85)">{[0,1,2,3].map(r => [0,1,2,3,4].map(c => <rect key={r+'-'+c} x={282 + c * 34} y={150 + r * 42} width="18" height="24" rx="3" opacity={((r + c + hash(seed)) % 3) ? .9 : .35} />))}</g>
      <path d="M340 52h30v30h30v30h-30v30h-30v-30h-30V82h30z" fill="#e8b34b" />
      <path d="M0 332 Q160 300 320 326 T640 318 V360 H0z" fill="rgba(0,0,0,.22)" />
      {label && <text x="320" y="322" textAnchor="middle" fill="#fff" fontFamily="Fraunces,Georgia,serif" fontSize="27" fontWeight="650">{label}</text>}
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
      <circle cx="60" cy="46" r="21" fill="rgba(255,255,255,.88)" />
      <path d="M22 112c5-24 20-34 38-34s33 10 38 34z" fill="rgba(255,255,255,.88)" />
      <path d="M48 84h24l-4 28H52z" fill="#e8b34b" opacity=".9" />
      <text x="60" y="24" textAnchor="middle" fill="#ffd98a" fontSize="15" fontWeight="800" fontFamily="Inter,sans-serif">{initials}</text>
    </svg>
  );
}
export const SectionHead = ({ eyebrow, title, lead }) => (
  <div className="section-head"><div className="eyebrow">{eyebrow}</div><h2>{title}</h2>{lead && <p className="lead">{lead}</p>}</div>
);
export const PageHero = ({ eyebrow, title, lead }) => (
  <section className="page-hero"><div className="wrap reveal"><div className="eyebrow" style={{ color: '#ffd98a' }}>{eyebrow}</div><h1 style={{ margin: '14px 0 12px' }}>{title}</h1>{lead && <p className="lead">{lead}</p>}</div></section>
);
export function FaqList({ items }) {
  const [open, setOpen] = useState(0);
  return <div>{items.map((f, i) => (
    <div className="faq" key={i}><button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>{f.q}<span>{open === i ? '−' : '+'}</span></button>
    {open === i && <p>{f.a}</p>}</div>))}</div>;
}
export const DoctorCard = ({ d }) => (
  <article className="card doc-card">
    <div className="avatar"><Avatar name={d.name} /></div>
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
export const DeptCard = ({ d }) => (
  <article className="card">
    <div className="qicon"><Icon name={deptIcon(d.name)} /></div>
    <h3>{d.name}</h3><p>{d.summary}</p>
    <Link className="more" to={`/departments/${d.slug}`}>Explore department <Icon name="arrow" size={16} /></Link>
  </article>
);

const LINKS = [['/', 'Home'], ['/departments', 'Departments'], ['/doctors', 'Doctors'], ['/lab-packages', 'Lab Packages'], ['/about', 'About'], ['/news', 'News'], ['/contact', 'Contact']];
export function Header() {
  const [open, setOpen] = useState(false);
  return <>
    <div className="topbar"><div className="wrap">
      <a className="emg" href={HOSPITAL.phoneHref}><Icon name="phone" size={15} /> 24/7 Emergency&nbsp;{HOSPITAL.phone}</a>
      <a className="hide-m" href={`mailto:${HOSPITAL.email}`}><Icon name="mail" size={15} /> {HOSPITAL.email}</a>
      <span className="hide-m" style={{ display: 'inline-flex', gap: 7, alignItems: 'center' }}><Icon name="pin" size={15} /> Canal Bank, Johar Town, Lahore</span>
      <span className="sp" />
      <Link to="/portal">Patient Portal</Link><Link className="hide-m" to="/admin">Admin</Link><Link className="hide-m" to="/emergency">Emergency</Link>
    </div></div>
    <header className="nav"><div className="wrap">
      <Link className="logo" to="/">
        <span className="logo-mark"><svg width="28" height="28" viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="#e8b34b" /></svg></span>
        <span><b>Doctors Hospital</b><small>&amp; Medical Centre · Lahore</small></span>
      </Link>
      <nav className="nav-links">{LINKS.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'active' : ''}>{label}</NavLink>)}</nav>
      <Link className="btn btn-gold" to="/book" style={{ marginLeft: 8 }}><Icon name="cal" size={18} /> Book appointment</Link>
      <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
    </div>
    <div className={`mobile-menu wrap ${open ? 'open' : ''}`}>
      {[...LINKS, ['/book', 'Book appointment'], ['/portal', 'Patient Portal'], ['/emergency', 'Emergency & Ambulance']].map(([to, label]) =>
        <Link key={to} to={to} onClick={() => setOpen(false)}>{label}</Link>)}
    </div></header>
  </>;
}
export function Footer() {
  return <footer><div className="wrap">
    <div className="cols">
      <div>
        <div className="logo" style={{ marginBottom: 16 }}><span className="logo-mark"><svg width="28" height="28" viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="#e8b34b" /></svg></span>
        <span><b style={{ color: '#fff' }}>Doctors Hospital</b><small style={{ color: '#9db8ad' }}>&amp; Medical Centre · Lahore</small></span></div>
        <p>Accessible, innovative, all-rounded medical care at par with international standards — serving Lahore since 2000.</p>
        <p><Icon name="pin" size={16} /> {HOSPITAL.address}</p>
        <p><Icon name="phone" size={16} /> {HOSPITAL.phone} · 042-35302701-14<br /><Icon name="mail" size={16} /> {HOSPITAL.email}</p>
      </div>
      <div><h4>Important links</h4><Link to="/about">About DHMC</Link><Link to="/departments">Departments</Link><Link to="/doctors">Find a doctor</Link><Link to="/emergency">Emergency &amp; ambulance</Link><Link to="/news">News &amp; health articles</Link></div>
      <div><h4>Quick links</h4><Link to="/book">Book appointment</Link><Link to="/portal">Patient portal</Link><Link to="/lab-packages">Lab health packages</Link><Link to="/contact">Contact &amp; directions</Link><Link to="/admin">Hospital admin (demo)</Link></div>
      <div><h4>Emergency</h4><p>Our emergency department, pharmacy and ambulance service are open round the clock.</p>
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
  const [msgs, setMsgs] = useState([{ from: 'bot', text: 'Assalam-o-Alaikum, I’m the DHMC assistant. Ask me about appointments, departments, doctors or lab packages. For emergencies call 042 111 223 377.' }]);
  const [text, setText] = useState('');
  const nav = useNavigate(); const { addMessage, showToast } = useStore();
  const bodyRef = useRef(null);
  useEffect(() => { bodyRef.current?.scrollTo({ top: 99999 }); }, [msgs, open]);
  const send = raw => {
    const t = (raw ?? text).trim(); if (!t) return;
    setText(''); setMsgs(m => [...m, { from: 'me', text: t }]);
    const hit = REPLIES.find(([re]) => re.test(t));
    setTimeout(() => setMsgs(m => [...m, { from: 'bot', text: hit ? hit[1] : 'I can help with appointments, departments, doctors, lab packages and directions. For anything medical or urgent, please call 042 111 223 377 — I can’t diagnose or prescribe.' }]), 450);
  };
  const handoff = () => { addMessage({ from: 'Website visitor (live chat)', text: msgs.filter(m => m.from === 'me').map(m => m.text).join(' | ') || 'Requested live chat' }); showToast('Connected — our team will reply in the portal inbox (demo)'); nav('/portal'); };
  return <>
    {open && <div className="chat-panel" role="dialog" aria-label="DHMC assistant">
      <div className="chat-head"><b>DHMC Assistant</b><small>Appointments · Departments · Doctors</small></div>
      <div className="chat-body" ref={bodyRef}>{msgs.map((m, i) => <div key={i} className={`msg ${m.from === 'me' ? 'me' : ''}`}>{m.text}</div>)}</div>
      <div className="suggest">{['Book appointment', 'Find a doctor', 'Lab packages', 'Emergency'].map(s => <button key={s} onClick={() => send(s)}>{s}</button>)}
        <button onClick={handoff}>Talk to our team</button></div>
      <form className="chat-foot" onSubmit={e => { e.preventDefault(); send(); }}>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Type your question…" aria-label="Chat message" />
        <button className="btn btn-pine btn-sm" type="submit">Send</button>
      </form>
    </div>}
    <button className="chat-fab" onClick={() => setOpen(!open)} aria-expanded={open}><Icon name="chat" size={19} /> {open ? 'Close' : 'Ask DHMC'}</button>
  </>;
}
