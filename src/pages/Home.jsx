import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ABOUT, DOCTORS, FAQS, FEATURED_DEPTS, HOSPITAL, IMG, LAB_PACKAGES, MORE_STATS, NEWS, NEWS_IMAGES, STATS, doctorImage } from '../data';
import { Counter, DeptCard, DoctorCard, FaqList, Icon, Reveal, SectionHead, deptIcon } from '../components';
import { useStore } from '../store';

const FACILITY_CARDS = [
  [IMG.icu, 'ICU, CCU & PICU', 'Advanced medical, surgical and paediatric intensive care with round-the-clock specialist cover.'],
  [IMG.imaging, 'Radiology & 640-Slice CT', 'MRI, PET CT, mammography, echocardiography — and Punjab’s first 640-slice cardiac CT in a private hospital.'],
  [IMG.theatre, 'Advanced operating theatres', 'Modern surgical suites supporting complex procedures across every specialty.'],
  [IMG.room, 'Private rooms & suites', 'Comfortable wards and well-furnished private rooms for patients and attendants.'],
  [IMG.pharmacy, '24/7 pharmacy', 'In-house pharmacy open round the clock, alongside the emergency department.'],
  [IMG.bloodBank, 'Blood bank & laboratory', 'In-house blood bank and diagnostic laboratory for fast, reliable results.'],
];
const GALLERY = [
  [IMG.aerial, 'Doctors Hospital, Johar Town', true],
  [IMG.icu, 'Intensive care unit', false],
  [IMG.theatre, 'Operation theatres', false],
  [IMG.lab, 'Diagnostic laboratory', false],
  [IMG.room, 'Patient rooms', false],
  [IMG.pediatrics, 'Paediatrics & neonatal care', false],
  [IMG.aerial2, 'At the heart of Lahore', true],
];

export default function Home() {
  const { departments, doctors } = useStore();
  const nav = useNavigate();
  const [heroQ, setHeroQ] = useState('');
  const carRef = useRef(null);
  const featured = FEATURED_DEPTS.map(n => departments.find(d => d.name === n)).filter(Boolean);
  const consultants = doctors.filter(d => doctorImage(d) && d.qualifications).slice(0, 10);
  const scrollCar = dir => carRef.current?.scrollBy({ left: dir * 350, behavior: 'smooth' });
  return <>
    <section className="hero"><div className="wrap">
      <div className="reveal">
        <span className="since"><b>2000</b> Serving Lahore since</span>
        <h1>Specialist care, <em>under one roof</em> in Lahore</h1>
        <p className="lead" style={{ marginTop: 20 }}>Doctors Hospital &amp; Medical Centre is a tertiary-care multi-specialty hospital in Johar Town — 200+ specialities, robotic surgery, advanced imaging and a 24/7 emergency department.</p>
        <form className="hero-search" onSubmit={e => { e.preventDefault(); nav('/doctors?q=' + encodeURIComponent(heroQ)); }}>
          <input value={heroQ} onChange={e => setHeroQ(e.target.value)} placeholder="Search a doctor or specialty — e.g. cardiology" aria-label="Search a doctor or specialty" />
          <button className="btn btn-gold" type="submit"><Icon name="search" size={18} /> Find care</button>
        </form>
        <div className="hero-cta">
          <Link className="btn btn-pine" to="/book"><Icon name="cal" size={19} /> Book appointment</Link>
          <a className="btn btn-white" href={HOSPITAL.phoneHref}><Icon name="phone" size={19} /> {HOSPITAL.phone}</a>
        </div>
        <div className="hero-trust"><span>✓ 24/7 Emergency &amp; ambulance</span><span>✓ {DOCTORS.length}+ consultants</span><span>✓ Canal Bank, Johar Town</span></div>
      </div>
      <div className="hero-photo reveal">
        <img className="main" src={IMG.hero} srcSet={`${IMG.heroSm} 760w, ${IMG.hero} 1400w`} sizes="(max-width:860px) 94vw, 620px"
          alt="DHMC medical team caring for a patient in the intensive care unit" width="1400" height="1050" fetchPriority="high" />
        <img className="inset" src={IMG.aerial} alt="Aerial view of Doctors Hospital & Medical Centre, Johar Town, Lahore" width="720" height="450" />
        <div className="hero-badge"><span className="dot" /><span>Emergency open now<small>24/7 · {HOSPITAL.phone}</small></span></div>
      </div>
    </div></section>

    <div className="wrap quick"><div className="quick-card">
      {[['/book', 'cal', 'Book appointment', 'Request a consultant visit'], ['/doctors', 'users', 'Find a doctor', `${DOCTORS.length} consultants listed`], ['/lab-packages', 'flask', 'Lab packages', 'Health screening panels'], ['/emergency', 'ambulance', 'Emergency', '24/7 · ALS / BLS ambulance']].map(([to, icon, t, s]) => (
        <Link key={to} to={to}><span className="qicon"><Icon name={icon} /></span><span>{t}<small>{s}</small></span></Link>))}
    </div></div>

    <section className="section"><div className="wrap split">
      <Reveal>
        <SectionHead eyebrow="About the hospital" title={<>A multi-disciplinary <em>tertiary care</em> hospital</>} />
        <p className="lead" style={{ marginTop: -22 }}>{ABOUT[0] || 'DHMC has provided comprehensive healthcare in Lahore since 2000.'}</p>
        <p className="lead">{ABOUT[1]}</p>
        <ul className="checks">
          <li>American &amp; British Board-Certified consultants</li>
          <li>Sub-specialised medical, surgical, obstetrics &amp; paediatric departments</li>
          <li>State-of-the-art anaesthesia, radiology and laboratory services</li>
        </ul>
        <Link className="btn btn-pine" to="/about">Our story, mission &amp; vision <Icon name="arrow" size={17} /></Link>
      </Reveal>
      <Reveal delay={120}>
        <div className="page-hero-img"><img src={IMG.aerial2} alt="Doctors Hospital campus on Canal Bank, Johar Town, Lahore" loading="lazy" width="720" height="450" /></div>
        <div className="stats" style={{ marginTop: 20 }}>
          {STATS.map(s => <div className="stat" key={s.label}><i /><Counter value={s.value} /><span>{s.label}</span></div>)}
        </div>
      </Reveal>
    </div></section>

    <section className="section" style={{ background: 'var(--mint)', paddingTop: 70 }}>
      <div className="wrap">
        <div className="head-row">
          <SectionHead eyebrow="Centres of excellence" title={<>Specialised centres, <em>one roof</em></>} lead={`${departments.length} departments and allied specialties — from cardiology and robotic surgery to cancer care and paediatrics.`} />
          <Link className="btn btn-pine" to="/departments">All departments <Icon name="arrow" size={17} /></Link>
        </div>
        <div className="grid3">{featured.slice(0, 6).map((d, i) => <Reveal key={d.slug} delay={i * 70}><DeptCard d={d} /></Reveal>)}</div>
      </div>
    </section>

    <section className="section band"><div className="wrap">
      <div className="head-row">
        <SectionHead eyebrow="Advanced services & facilities" title={<>Critical care and comfort, <em>round the clock</em></>} />
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>{MORE_STATS.map(s => <span className="chip" key={s.label} style={{ background: '#fff', border: '1px solid var(--line)' }}><b>{s.value}</b> {s.label}</span>)}</div>
      </div>
      <div className="grid3">{FACILITY_CARDS.map(([img, t, s], i) => (
        <Reveal key={t} delay={i * 60}><article className="card photo-card">
          <div className="ph"><img src={img} alt={t + ' at Doctors Hospital Lahore'} loading="lazy" width="1000" height="750" /><span className="tag">{t}</span></div>
          <div className="body"><div className="qicon"><Icon name={deptIcon(t)} /></div><h3>{t}</h3><p>{s}</p></div>
        </article></Reveal>))}
      </div>
    </div></section>

    <section className="section"><div className="wrap">
      <div className="head-row">
        <SectionHead eyebrow="Our consultants" title={<>Meet the doctors <em>leading our care</em></>} lead="Board-certified consultants across medical, surgical, obstetrics and paediatric specialties." />
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="car-btns">
            <button className="car-btn" aria-label="Previous consultants" onClick={() => scrollCar(-1)}>←</button>
            <button className="car-btn" aria-label="Next consultants" onClick={() => scrollCar(1)}>→</button>
          </div>
          <Link className="btn btn-pine" to="/doctors">Search all doctors <Icon name="arrow" size={17} /></Link>
        </div>
      </div>
      <div className="carousel"><div className="car-track" ref={carRef}>
        {consultants.map(d => <DoctorCard key={d.id} d={d} />)}
      </div></div>
    </div></section>

    <section className="section" style={{ paddingTop: 10 }}><div className="wrap">
      <div className="head-row">
        <SectionHead eyebrow="Inside DHMC" title={<>A hospital built <em>around patients</em></>} lead="Real photographs from Doctors Hospital & Medical Centre, Johar Town." />
      </div>
      <div className="gallery">
        {GALLERY.map(([img, cap, wide]) => (
          <figure key={cap} className={wide ? 'wide' : ''}>
            <img src={img} alt={cap} loading="lazy" width="1000" height="750" /><figcaption>{cap}</figcaption>
          </figure>))}
      </div>
    </div></section>

    <section className="section" style={{ background: 'var(--mint)' }}><div className="wrap split">
      <Reveal>
        <SectionHead eyebrow="Patient portal" title={<>Your care, <em>in your pocket</em></>} lead="Book appointments, track your visit requests, message the hospital and manage your details from the DHMC patient portal." />
        <ul className="checks" style={{ marginTop: -16 }}>
          <li>Request consultant appointments in minutes</li>
          <li>Track request status — Requested, Scheduled, Completed</li>
          <li>Reschedule or cancel from the portal</li>
          <li>Lab packages and home sampling guidance</li>
        </ul>
        <Link className="btn btn-gold" to="/portal">Open patient portal <Icon name="arrow" size={17} /></Link>
      </Reveal>
      <Reveal delay={120}><div className="phone" aria-hidden="true"><div className="phone-screen">
        <span className="chip">DHMC Portal</span><h4>Assalam-o-Alaikum</h4>
        <p style={{ color: 'var(--slate)', margin: 0, fontSize: '.9rem' }}>Your next visit</p>
        <div className="mini"><b>Cardiology consultation</b><span>Requested · Hospital will confirm</span></div>
        <div className="mini"><b>Lab health package</b><span>Executive checkup · 11 tests</span></div>
        <div className="mini"><b>Emergency</b><span>24/7 · {HOSPITAL.phone}</span></div>
        <div className="btn btn-pine" style={{ width: '100%', marginTop: 16 }}>Book appointment</div>
      </div></div></Reveal>
    </div></section>

    <section className="section"><div className="wrap split">
      <Reveal><div className="page-hero-img"><img src={IMG.lab} alt="Laboratory scientist handling blood samples at DHMC" loading="lazy" width="1200" height="900" /></div></Reveal>
      <Reveal delay={100}>
        <SectionHead eyebrow="Laboratory services" title={<>Health packages for <em>the whole family</em></>} lead="Regular screening helps catch health issues early. Home sampling available on 0316 4633 637." />
        <div style={{ display: 'grid', gap: 12, marginTop: -14 }}>
          {LAB_PACKAGES.slice(0, 3).map(p => (
            <Link key={p.name} to="/lab-packages" className="card" style={{ padding: '18px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14 }}>
              <span><b style={{ color: 'var(--pine)' }}>{p.name}</b><small style={{ display: 'block', color: 'var(--slate)' }}>{p.tests.length} tests included</small></span>
              <Icon name="arrow" size={18} />
            </Link>))}
        </div>
        <Link className="btn btn-pine" to="/lab-packages" style={{ marginTop: 20 }}>All lab packages <Icon name="arrow" size={17} /></Link>
      </Reveal>
    </div></section>

    {NEWS.length > 0 && <section className="section" style={{ background: 'var(--paper)', borderTop: '1px solid var(--line)' }}><div className="wrap">
      <div className="head-row">
        <SectionHead eyebrow="Health & wellness" title={<>News and <em>health articles</em></>} />
        <Link className="btn btn-ghost" to="/news">All articles <Icon name="arrow" size={17} /></Link>
      </div>
      <div className="grid3">{NEWS.slice(0, 3).map((n, i) => (
        <Reveal key={n.title} delay={i * 70}><article className="card photo-card">
          <div className="ph"><img src={NEWS_IMAGES[i % NEWS_IMAGES.length]} alt="" loading="lazy" width="1000" height="750" /><span className="tag">Health article</span></div>
          <div className="body"><h3>{n.title}</h3><p>{n.summary}</p>
          <Link className="more" to="/news">Read more <Icon name="arrow" size={15} /></Link></div>
        </article></Reveal>))}
      </div>
    </div></section>}

    <section className="section" style={{ paddingTop: 20 }}><div className="wrap split" style={{ alignItems: 'start' }}>
      <Reveal>
        <SectionHead eyebrow="Common questions" title={<>Frequently asked <em>questions</em></>} lead="Anything else on your mind? Call us any time — the hospital is open 24 hours." />
        <a className="btn btn-gold" href={HOSPITAL.phoneHref}><Icon name="phone" size={18} /> {HOSPITAL.phone}</a>
      </Reveal>
      <Reveal delay={100}><FaqList items={FAQS.slice(0, 5)} /></Reveal>
    </div></section>
  </>;
}
