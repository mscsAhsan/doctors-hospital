import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DOCTORS, HOSPITAL } from '../data';
import { DeptCard, DoctorCard, Icon, PageHero, Scene } from '../components';
import { useStore } from '../store';

export function Departments() {
  const { departments } = useStore();
  const [q, setQ] = useState('');
  const list = useMemo(() => departments.filter(d => (d.name + d.summary).toLowerCase().includes(q.toLowerCase())), [departments, q]);
  return <>
    <PageHero eyebrow="Centres of excellence" title={<>Departments &amp; <em>specialities</em></>} lead={`${departments.length} medical, surgical and allied departments under one roof in Johar Town, Lahore.`} />
    <section className="section"><div className="wrap">
      <div className="searchbar"><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search departments — e.g. cardiology, robotic, dialysis…" aria-label="Search departments" /></div>
      {list.length ? <div className="grid3">{list.map(d => <DeptCard key={d.slug} d={d} />)}</div>
        : <div className="notice">No department matches “{q}”. Call {HOSPITAL.phone} and we will guide you.</div>}
    </div></section>
  </>;
}

export function DepartmentDetail() {
  const { slug } = useParams();
  const { departments } = useStore();
  const d = departments.find(x => x.slug === slug);
  if (!d) return <section className="section"><div className="wrap"><h2>Department not found</h2><p className="lead">It may have been renamed.</p><Link className="btn btn-pine" to="/departments">All departments</Link></div></section>;
  const key = d.name.toLowerCase().split(/[\s&]+/)[0];
  const docs = DOCTORS.filter(doc => (doc.department + doc.specialty).toLowerCase().includes(key)).slice(0, 8);
  return <>
    <PageHero eyebrow="Department" title={d.name} lead={d.summary} />
    <section className="section"><div className="wrap split" style={{ alignItems: 'start' }}>
      <div>
        <div className="scene" style={{ margin: 0 }}><Scene seed={d.name} label={d.name} height={300} /></div>
        {d.services?.length > 0 && <><h3 style={{ margin: '30px 0 6px' }}>Services &amp; treatments</h3>
          <ul className="checks">{d.services.map(s => <li key={s}>{s}</li>)}</ul></>}
        <div className="notice">For appointments in {d.name}, request a visit online or call <b>{HOSPITAL.phone}</b>. In an emergency, our department is open 24/7.</div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 22 }}>
          <Link className="btn btn-gold" to={`/book?dept=${d.slug}`}><Icon name="cal" size={18} /> Book appointment</Link>
          <Link className="btn btn-ghost" to="/departments">All departments</Link>
        </div>
      </div>
      <div>
        <h3 style={{ marginBottom: 18 }}>Consultants in this area</h3>
        {docs.length ? <div style={{ display: 'grid', gap: 18 }}>{docs.map(doc => <DoctorCard key={doc.id} d={doc} />)}</div>
          : <div className="card"><p>Consultant listings for this department are being updated. Please call {HOSPITAL.phone} for the current clinic schedule.</p>
            <Link className="btn btn-pine btn-sm" to="/doctors">Search all doctors</Link></div>}
      </div>
    </div></section>
  </>;
}
