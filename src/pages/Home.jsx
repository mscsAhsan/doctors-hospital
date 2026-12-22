import { Link } from 'react-router-dom';
import { ABOUT, DEPARTMENTS, DOCTORS, FACILITIES, FEATURED_DEPTS, HOSPITAL, LAB_PACKAGES, MORE_STATS, NEWS, STATS } from '../data';
import { DeptCard, DoctorCard, Icon, Scene, SectionHead, deptIcon } from '../components';
import { useStore } from '../store';

export default function Home() {
  const { departments } = useStore();
  const featured = FEATURED_DEPTS.map(n => departments.find(d => d.name === n)).filter(Boolean);
  const consultants = DOCTORS.filter(d => d.qualifications && d.timings).slice(0, 4);
  return <>
    <section className="hero"><div className="wrap">
      <div className="reveal">
        <span className="since"><b>2000</b> Serving Lahore since</span>
        <h1>Specialist care, <em>under one roof</em> in Lahore</h1>
        <p className="lead" style={{ marginTop: 20 }}>Doctors Hospital &amp; Medical Centre is a tertiary-care multi-specialty hospital in Johar Town — 200+ specialities, robotic surgery, advanced imaging and a 24/7 emergency department.</p>
        <div className="hero-cta">
          <Link className="btn btn-gold" to="/book"><Icon name="cal" size={19} /> Book appointment</Link>
          <a className="btn btn-white" href={HOSPITAL.phoneHref}><Icon name="phone" size={19} /> {HOSPITAL.phone}</a>
        </div>
        <div className="hero-trust"><span>✓ 24/7 Emergency &amp; ambulance</span><span>✓ {DOCTORS.length}+ consultants</span><span>✓ Canal Bank, Johar Town</span></div>
      </div>
      <div className="hero-art reveal"><Scene seed="DHMC hero" label="Doctors Hospital, Lahore" height={420} /></div>
    </div></section>

    <div className="wrap quick"><div className="quick-card">
      {[['/book', 'cal', 'Book appointment', 'Request a consultant visit'], ['/doctors', 'users', 'Find a doctor', `${DOCTORS.length} consultants listed`], ['/lab-packages', 'flask', 'Lab packages', 'Health screening panels'], ['/emergency', 'ambulance', 'Emergency', '24/7 · ALS / BLS ambulance']].map(([to, icon, t, s]) => (
        <Link key={to} to={to}><span className="qicon"><Icon name={icon} /></span><span>{t}<small>{s}</small></span></Link>))}
    </div></div>

    <section className="section"><div className="wrap split">
      <div>
        <SectionHead eyebrow="About the hospital" title={<>A multi-disciplinary <em>tertiary care</em> hospital</>} />
        <p className="lead" style={{ marginTop: -22 }}>{ABOUT[0] || 'DHMC has provided comprehensive healthcare in Lahore since 2000.'}</p>
        <p className="lead">{ABOUT[1]}</p>
        <Link className="btn btn-pine" to="/about" style={{ marginTop: 10 }}>Our story, mission &amp; vision <Icon name="arrow" size={17} /></Link>
      </div>
      <div>
        <div className="scene" style={{ margin: 0 }}><Scene seed="about DHMC" label="Johar Town, Lahore" height={300} /></div>
        <div className="stats" style={{ marginTop: 20 }}>
          {STATS.map(s => <div className="stat" key={s.label}><i /><b>{s.value}</b><span>{s.label}</span></div>)}
        </div>
      </div>
    </div></section>

    <section className="section" style={{ background: 'var(--mint)', paddingTop: 70 }}>
      <div className="wrap">
        <div className="head-row">
          <SectionHead eyebrow="Centres of excellence" title={<>Specialised centres, <em>one roof</em></>} lead={`${departments.length} departments and allied specialties — from cardiology and robotic surgery to cancer care and paediatrics.`} />
          <Link className="btn btn-pine" to="/departments">All departments <Icon name="arrow" size={17} /></Link>
        </div>
        <div className="grid3">{featured.slice(0, 6).map(d => <DeptCard key={d.slug} d={d} />)}</div>
      </div>
    </section>

    <section className="section band"><div className="wrap">
      <div className="head-row">
        <SectionHead eyebrow="Advanced services & facilities" title={<>Critical care and comfort, <em>round the clock</em></>} />
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>{MORE_STATS.map(s => <span className="chip" key={s.label} style={{ background: 'rgba(255,255,255,.12)', color: '#ffd98a' }}><b>{s.value}</b> {s.label}</span>)}</div>
      </div>
      <div className="grid3">{FACILITIES.slice(0, 6).map(f => (
        <article className="card" key={f.name}><div className="qicon" style={{ background: 'rgba(232,179,75,.2)', color: '#ffd98a' }}><Icon name={deptIcon(f.name)} /></div>
        <h3>{f.name}</h3><p>{f.summary}</p></article>))}
      </div>
    </div></section>

    <section className="section"><div className="wrap">
      <div className="head-row">
        <SectionHead eyebrow="Our consultants" title={<>Meet the doctors <em>leading our care</em></>} lead="American & British Board-Certified consultants across medical, surgical, obstetrics and paediatric specialties." />
        <Link className="btn btn-pine" to="/doctors">Search all doctors <Icon name="arrow" size={17} /></Link>
      </div>
      <div className="grid4">{consultants.map(d => <DoctorCard key={d.id} d={d} />)}</div>
    </div></section>

    <section className="section" style={{ background: 'var(--mint)' }}><div className="wrap split">
      <div>
        <SectionHead eyebrow="Patient portal" title={<>Your care, <em>in your pocket</em></>} lead="Book appointments, track your visit requests, message the hospital and manage your details from the DHMC patient portal." />
        <ul className="checks" style={{ marginTop: -16 }}>
          <li>Request consultant appointments in minutes</li>
          <li>Track request status — Requested, Scheduled, Completed</li>
          <li>Lab packages and home sampling guidance</li>
          <li>Message the hospital team directly</li>
        </ul>
        <Link className="btn btn-gold" to="/portal">Open patient portal <Icon name="arrow" size={17} /></Link>
      </div>
      <div className="phone" aria-hidden="true"><div className="phone-screen">
        <span className="chip">DHMC Portal</span><h4>Assalam-o-Alaikum</h4>
        <p style={{ color: 'var(--slate)', margin: 0, fontSize: '.9rem' }}>Your next visit</p>
        <div className="mini"><b>Cardiology consultation</b><span>Requested · Hospital will confirm</span></div>
        <div className="mini"><b>Lab health package</b><span>Executive checkup · 11 tests</span></div>
        <div className="mini"><b>Emergency</b><span>24/7 · {HOSPITAL.phone}</span></div>
        <div className="btn btn-pine" style={{ width: '100%', marginTop: 16 }}>Book appointment</div>
      </div></div>
    </div></section>

    <section className="section"><div className="wrap">
      <div className="head-row">
        <SectionHead eyebrow="Laboratory services" title={<>Health packages for <em>the whole family</em></>} lead="Regular screening helps catch health issues early. Home sampling available on 0316 4633 637." />
        <Link className="btn btn-pine" to="/lab-packages">All lab packages <Icon name="arrow" size={17} /></Link>
      </div>
      <div className="grid3">{LAB_PACKAGES.slice(0, 3).map(p => (
        <article className="card pkg" key={p.name}><div className="qicon"><Icon name="flask" /></div><h3>{p.name}</h3>
          <ul>{p.tests.slice(0, 6).map(t => <li key={t}>{t}</li>)}</ul>
          {p.tests.length > 6 && <p style={{ fontWeight: 700, color: 'var(--emerald)' }}>+ {p.tests.length - 6} more tests</p>}
        </article>))}
      </div>
    </div></section>

    {NEWS.length > 0 && <section className="section" style={{ background: 'var(--paper)', borderTop: '1px solid var(--line)' }}><div className="wrap">
      <div className="head-row">
        <SectionHead eyebrow="Health & wellness" title={<>News and <em>health articles</em></>} />
        <Link className="btn btn-ghost" to="/news">All articles <Icon name="arrow" size={17} /></Link>
      </div>
      <div className="grid3">{NEWS.slice(0, 3).map(n => (
        <article className="card" key={n.title}><div className="scene"><Scene seed={n.title} height={170} /></div>
          <span className="chip">Health article</span><h3 style={{ marginTop: 14 }}>{n.title}</h3><p>{n.summary}</p></article>))}
      </div>
    </div></section>}
  </>;
}
