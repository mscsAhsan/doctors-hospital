import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ABOUT, FAQS, FACILITIES, HOSPITAL, IMG, LAB_PACKAGES, MORE_STATS, NEWS, NEWS_IMAGES, STATS } from '../data';
import { FaqList, Icon, PageHero, SectionHead, deptIcon } from '../components';
import { useStore } from '../store';

export function About() {
  return <>
    <PageHero eyebrow="About DHMC" title={<>Serving Lahore <em>since 2000</em></>} lead="Founded by leading medical specialists who returned from the United States to bring world-class care home to Pakistan." />
    <section className="section"><div className="wrap split" style={{ alignItems: 'start' }}>
      <div>
        {ABOUT.map((p, i) => <p className="lead" key={i} style={{ marginTop: i ? 18 : 0 }}>{p}</p>)}
        <div className="stats" style={{ gridTemplateColumns: 'repeat(2,1fr)' }}>
          {[...STATS, ...MORE_STATS.slice(0, 2)].map(s => <div className="stat" key={s.label}><i /><b>{s.value}</b><span>{s.label}</span></div>)}
        </div>
      </div>
      <div>
        <div className="page-hero-img"><img src={IMG.aerial} alt="Aerial view of Doctors Hospital & Medical Centre, Johar Town, Lahore" width="720" height="450" /></div>
        <div className="card" id="quality" style={{ marginTop: 22 }}><div className="qicon"><Icon name="shield" /></div>
          <h3>Quality &amp; safety</h3><p>Continuous quality improvement, American &amp; British Board-Certified doctors, trained nurses and paramedical staff, and ongoing investment in new health technology.</p></div>
        <div className="card" id="group" style={{ marginTop: 18 }}><div className="qicon"><Icon name="users" /></div>
          <h3>Farooq Hospital Group</h3><p>Since May 2024, Doctors Hospital &amp; Medical Centre has been owned and operated by Farooq Hospitals, under the same ownership, management and corporate leadership.</p></div>
      </div>
    </div></section>
    <section className="section" id="facilities" style={{ background: 'var(--mint)' }}><div className="wrap">
      <SectionHead eyebrow="Our facilities" title={<>Everything under <em>one roof</em></>} />
      <div className="grid3">{FACILITIES.map(f => <article className="card" key={f.name}><div className="qicon"><Icon name={deptIcon(f.name)} /></div><h3>{f.name}</h3><p>{f.summary}</p></article>)}</div>
    </div></section>
  </>;
}

export function LabPackages() {
  const { addMessage, showToast } = useStore();
  const [q, setQ] = useState(''); const [open, setOpen] = useState('');
  const [sample, setSample] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', address: '', date: '' }); const [err, setErr] = useState('');
  const list = LAB_PACKAGES.filter(p => (p.name + p.tests.join(' ')).toLowerCase().includes(q.toLowerCase()));
  const submitSample = e => {
    e.preventDefault();
    if (form.name.trim().length < 3 || !/^[\d+\-\s]{10,}$/.test(form.phone) || form.address.trim().length < 8) {
      setErr('Please enter your name, a valid phone number and your home address.'); return;
    }
    addMessage({ from: form.name, kind: 'home-sampling', package: sample.name, phone: form.phone, date: form.date, address: form.address, text: `Home sampling request: ${sample.name} on ${form.date || 'earliest available'} at ${form.address} (Phone: ${form.phone})` });
    setSample(null); setErr(''); showToast('Home sampling requested — laboratory will call to confirm');
  };
  return <>
    <PageHero eyebrow="Laboratory services" title={<>Lab health <em>packages</em></>} lead="Health screening panels at better rates for your whole family. Regular screening helps catch health issues early. Home sampling: 0316 4633 637." />
    <section className="section"><div className="wrap">
      <div className="split" style={{ marginBottom: 44 }}>
        <div className="page-hero-img"><img src={IMG.lab} alt="DHMC laboratory samples ready for testing" loading="lazy" width="1200" height="900" /></div>
        <div>
          <SectionHead eyebrow="Home sampling" title={<>Tests at your <em>doorstep</em></>} lead="Request home sample collection for any package — our laboratory team will call to confirm your slot and fasting instructions." />
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: -14 }}>
            <a className="btn btn-gold" href="tel:+923164633637"><Icon name="phone" size={18} /> 0316 4633 637</a>
            <Link className="btn btn-ghost" to="/book">Book a visit instead</Link>
          </div>
        </div>
      </div>
      <div className="searchbar"><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search packages or tests — e.g. executive, CBC, thyroid…" aria-label="Search lab packages" /></div>
      {list.length ? <div className="grid3">{list.map(p => <article className="card pkg" key={p.name}>
        <div className="qicon"><Icon name="flask" /></div><h3>{p.name}</h3>
        <p style={{ margin: '6px 0 0' }}>{p.tests.length} tests included</p>
        <div className="tests" style={{ maxHeight: open === p.name ? 640 : 118 }}>
          <ul>{p.tests.map(t => <li key={t}>{t}</li>)}</ul>
        </div>
        <button className="more" style={{ background: 'none', border: 0, padding: 0 }} onClick={() => setOpen(open === p.name ? '' : p.name)}>
          {open === p.name ? 'Show fewer tests' : 'See full test list'}</button>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
          <button className="btn btn-gold btn-sm" onClick={() => { setSample(p); setErr(''); }}>Book home sampling</button>
          <Link className="btn btn-ghost btn-sm" to="/book">Visit hospital</Link>
        </div>
      </article>)}</div>
      : <div className="notice">No package matches “{q}”. Call {HOSPITAL.phone} for individual tests.</div>}
      <div className="notice" style={{ marginTop: 28 }}>Package prices are confirmed by the laboratory — call <b>{HOSPITAL.phone}</b> for current rates and fasting instructions before your test.</div>
    </div></section>
    {sample && <div className="modal-overlay" onClick={() => setSample(null)}>
      <form className="modal" onClick={e => e.stopPropagation()} onSubmit={submitSample} aria-label="Book home sampling">
        <div className="eyebrow">Home sampling</div>
        <h3 style={{ fontSize: '1.55rem', margin: '12px 0 6px' }}>{sample.name}</h3>
        <p style={{ color: 'var(--slate)', marginTop: 0 }}>{sample.tests.length} tests · Laboratory will call to confirm. Or call 0316 4633 637.</p>
        {[['name', 'Patient full name', 'e.g. Muhammad Ahmad'], ['phone', 'Mobile number', '03xx-xxxxxxx'], ['address', 'Home address', 'House, street, area, Lahore']].map(([k, label, ph]) => (
          <div className="field" key={k}><label>{label}</label>
            <input value={form[k]} placeholder={ph} onChange={e => setForm({ ...form, [k]: e.target.value })} /></div>))}
        <div className="field"><label>Preferred date</label>
          <input type="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></div>
        {err && <p className="field"><span className="err">{err}</span></p>}
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 8 }}>
          <button className="btn btn-gold" type="submit">Request home sampling</button>
          <button className="btn btn-ghost" type="button" onClick={() => setSample(null)}>Cancel</button>
        </div>
      </form>
    </div>}
  </>;
}

export function Emergency() {
  return <>
    <PageHero eyebrow="24/7 Emergency" title={<>Health crisis waits for no one. <em>Neither should you.</em></>} lead="Our 24/7 emergency department provides immediate care with advanced technology, specialist doctors and trained staff." />
    <section className="section"><div className="wrap">
      <div className="notice red" style={{ fontSize: '1.05rem', marginBottom: 30 }}>
        <b>In an emergency call <a href={HOSPITAL.phoneHref} style={{ textDecoration: 'underline' }}>{HOSPITAL.phone}</a></b> or come directly to {HOSPITAL.address}.
      </div>
      <div className="grid3">
        {[['ambulance', 'Rapid emergency response', 'Our rapid response team is available 24/7 — quick coordination when every second matters.'],
          ['cross', 'Advanced ambulance services', 'Fully equipped ALS and BLS ambulances with trained paramedics for emergency, trauma and critical-care patients.'],
          ['heart', 'Expert critical care', 'Compassionate, specialised critical care during transfer and emergency response.']].map(([icon, t, s]) => (
          <article className="card" key={t}><div className="qicon" style={{ background: 'var(--redsoft)', color: 'var(--red)' }}><Icon name={icon} /></div><h3>{t}</h3><p>{s}</p></article>))}
      </div>
      <div className="split" style={{ marginTop: 54 }}>
        <div><SectionHead eyebrow="Ambulance services" title={<>Fast, reliable response <em>across Lahore</em></>} />
          <ul className="checks" style={{ marginTop: -18 }}>
            {['24/7 emergency ambulance services', 'Advanced Life Support (ALS) ambulances', 'Basic Life Support (BLS) ambulances', 'Critical care patient transfers', 'Inter-hospital transfer services', 'Trained paramedics & emergency staff'].map(x => <li key={x}>{x}</li>)}
          </ul>
          <a className="btn btn-gold" href={HOSPITAL.phoneHref}><Icon name="phone" size={18} /> Call {HOSPITAL.phone}</a>
        </div>
        <div className="page-hero-img"><img src={IMG.emergency} alt="DHMC emergency care nurse preparing treatment" loading="lazy" width="1000" height="625" /></div>
      </div>
    </div></section>
  </>;
}

export function News() {
  return <>
    <PageHero eyebrow="Health & wellness" title={<>News &amp; <em>health articles</em></>} lead="Health guidance from Doctors Hospital specialists — because taking care of a problem early beats dealing with complications later." />
    <section className="section"><div className="wrap">
      {NEWS.length ? <div className="grid3">{NEWS.map((n, i) => <article className="card photo-card" key={n.title}>
        <div className="ph"><img src={NEWS_IMAGES[i % NEWS_IMAGES.length]} alt="" loading="lazy" width="1000" height="625" /><span className="tag">DHMC article</span></div>
        <div className="body"><h3>{n.title}</h3><p>{n.summary}</p></div></article>)}</div>
        : <div className="notice">Articles are being updated. Visit doctorshospital.com.pk for the latest.</div>}
      <div id="faqs" style={{ marginTop: 60 }}><SectionHead eyebrow="Common questions" title={<>Frequently asked <em>questions</em></>} />
        <FaqList items={FAQS} /></div>
    </div></section>
  </>;
}

export function Contact() {
  const { addMessage, showToast } = useStore();
  const [form, setForm] = useState({ name: '', phone: '', message: '' }); const [err, setErr] = useState('');
  const submit = e => {
    e.preventDefault();
    if (form.name.trim().length < 3 || !/^[\d+\-\s]{10,}$/.test(form.phone) || form.message.trim().length < 5) { setErr('Please enter your name, a valid phone number and a short message.'); return; }
    addMessage({ from: form.name, text: `${form.message} (Phone: ${form.phone})` });
    setForm({ name: '', phone: '', message: '' }); setErr(''); showToast('Message sent — we will get back to you');
  };
  return <>
    <PageHero eyebrow="Contact" title={<>At the heart of <em>Lahore</em></>} lead="Easy access from every part of the city. Open 24 hours, every day." />
    <section className="section"><div className="wrap split" style={{ alignItems: 'start' }}>
      <div>
        <div className="page-hero-img"><img src={IMG.map} alt="Map showing Doctors Hospital at Canal Bank, Johar Town, Lahore" loading="lazy" width="546" height="409" /></div>
        <div className="grid2" style={{ marginTop: 22 }}>
          <article className="card"><div className="qicon"><Icon name="pin" /></div><h3>Address</h3><p>{HOSPITAL.address}</p></article>
          <article className="card"><div className="qicon"><Icon name="phone" /></div><h3>Phone</h3><p>{HOSPITAL.phone}<br />042-35302701-14<br />Robotic surgery: {HOSPITAL.roboticPhone}</p></article>
          <article className="card"><div className="qicon"><Icon name="mail" /></div><h3>Email</h3><p>{HOSPITAL.email}<br />Complaints: complaint@dhmc.com.pk</p></article>
          <article className="card"><div className="qicon"><Icon name="clock" /></div><h3>Hours</h3><p>Hospital, emergency &amp; pharmacy: 24 hours, 7 days a week.</p></article>
        </div>
      </div>
      <form className="panel" onSubmit={submit}>
        <h3 style={{ marginBottom: 18 }}>Send us a message</h3>
        {[['name', 'Your name'], ['phone', 'Mobile number']].map(([k, label]) => (
          <div className="field" key={k}><label>{label}</label><input value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} /></div>))}
        <div className="field"><label>Message</label><textarea rows="5" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="How can we help?" /></div>
        {err && <p className="field"><span className="err">{err}</span></p>}
        <button className="btn btn-pine" type="submit">Send message</button>
        <p style={{ color: 'var(--slate)', fontSize: '.9rem' }}>For emergencies do not wait for a reply — call {HOSPITAL.phone}.</p>
      </form>
    </div></section>
  </>;
}

export const NotFound = () => (
  <section className="section"><div className="wrap" style={{ textAlign: 'center', maxWidth: 640 }}>
    <h1>Page <em>not found</em></h1>
    <p className="lead" style={{ margin: '18px 0 26px' }}>The page you are looking for has moved. For urgent care call {HOSPITAL.phone}.</p>
    <Link className="btn btn-pine" to="/">Back to home</Link>
  </div></section>
);
