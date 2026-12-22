import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DOCTORS, HOSPITAL, docById } from '../data';
import { Avatar, DoctorCard, Icon, PageHero } from '../components';

const specialties = [...new Set(DOCTORS.map(d => d.department).filter(Boolean))].sort();

export function Doctors() {
  const [q, setQ] = useState(''); const [spec, setSpec] = useState('All');
  const list = useMemo(() => DOCTORS.filter(d =>
    (spec === 'All' || d.department === spec) &&
    (d.name + d.specialty + d.department + d.qualifications).toLowerCase().includes(q.toLowerCase())), [q, spec]);
  return <>
    <PageHero eyebrow="Our consultants" title={<>Find a <em>doctor</em></>} lead={`Search ${DOCTORS.length} DHMC consultants by name, specialty or qualification. Clinic timings are shown where published.`} />
    <section className="section"><div className="wrap">
      <div className="searchbar">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by doctor name or specialty…" aria-label="Search doctors" />
        <select value={spec} onChange={e => setSpec(e.target.value)} aria-label="Filter by specialty">
          <option>All</option>{specialties.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      <p style={{ color: 'var(--slate)', fontWeight: 600 }}>{list.length} consultant{list.length !== 1 ? 's' : ''} found</p>
      {list.length ? <div className="grid4">{list.slice(0, 60).map(d => <DoctorCard key={d.id} d={d} />)}</div>
        : <div className="notice">No consultant matches your search. Call {HOSPITAL.phone} for guidance.</div>}
      {list.length > 60 && <p className="lead" style={{ marginTop: 22 }}>Showing first 60 — refine your search to see more.</p>}
    </div></section>
  </>;
}

export function DoctorProfile() {
  const { id } = useParams(); const d = docById(id);
  if (!d) return <section className="section"><div className="wrap"><h2>Doctor not found</h2><Link className="btn btn-pine" to="/doctors">All doctors</Link></div></section>;
  const related = DOCTORS.filter(x => x.id !== d.id && x.department === d.department).slice(0, 4);
  return <>
    <PageHero eyebrow={d.department || 'Consultant'} title={d.name} lead={d.specialty} />
    <section className="section"><div className="wrap split" style={{ alignItems: 'start' }}>
      <div className="panel" style={{ textAlign: 'center' }}>
        <div className="avatar" style={{ width: 168, height: 168, margin: '0 auto 20px', borderRadius: 32 }}><Avatar name={d.name} size={168} /></div>
        <h3>{d.name}</h3><p style={{ color: 'var(--emerald)', fontWeight: 800 }}>{d.department}</p>
        {d.qualifications && <p className="lead" style={{ fontSize: '1rem' }}>{d.qualifications}</p>}
        <Link className="btn btn-gold" to={`/book?doctor=${d.id}`} style={{ marginTop: 12 }}><Icon name="cal" size={18} /> Book appointment</Link>
      </div>
      <div>
        <h3 style={{ marginBottom: 16 }}>Clinic information</h3>
        <div className="table-wrap"><table><tbody>
          <tr><th>Specialty</th><td>{d.specialty || '—'}</td></tr>
          <tr><th>Department</th><td>{d.department || '—'}</td></tr>
          <tr><th>Qualifications</th><td>{d.qualifications || 'Available on request'}</td></tr>
          <tr><th>Clinic timings</th><td>{d.timings || `Please call ${HOSPITAL.phone} for the current schedule`}</td></tr>
          <tr><th>Location</th><td>{HOSPITAL.address}</td></tr>
        </tbody></table></div>
        <div className="notice" style={{ marginTop: 20 }}>Appointment requests are confirmed by the hospital before your visit. For urgent care, call the 24/7 emergency line <b>{HOSPITAL.phone}</b>.</div>
        {related.length > 0 && <><h3 style={{ margin: '34px 0 18px' }}>More in {d.department}</h3>
          <div className="grid2">{related.map(r => <DoctorCard key={r.id} d={r} />)}</div></>}
      </div>
    </div></section>
  </>;
}
