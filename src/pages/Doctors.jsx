import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { HOSPITAL, docById, doctorImage } from '../data';
import { Avatar, DoctorCard, DoctorRow, Icon, PageHero } from '../components';
import { useStore } from '../store';

export function Doctors() {
  const { doctors } = useStore();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [spec, setSpec] = useState('All');
  const [sort, setSort] = useState('featured');
  const [shown, setShown] = useState(24);
  const specialties = useMemo(() => [...new Set(doctors.map(d => d.department).filter(Boolean))].sort(), [doctors]);
  const list = useMemo(() => {
    const out = doctors.filter(d =>
      (spec === 'All' || d.department === spec) &&
      (d.name + d.specialty + d.department + d.qualifications).toLowerCase().includes(q.toLowerCase()));
    if (sort === 'az') out.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'dept') out.sort((a, b) => (a.department || '').localeCompare(b.department || '') || a.name.localeCompare(b.name));
    else out.sort((a, b) => (doctorImage(b) ? 1 : 0) - (doctorImage(a) ? 1 : 0));
    return out;
  }, [doctors, q, spec, sort]);
  return <>
    <PageHero eyebrow="Our consultants" title={<>Find a <em>doctor</em></>} lead={`Search ${doctors.length} DHMC consultants by name, specialty or qualification. Clinic timings are shown where published.`} />
    <section className="section"><div className="wrap">
      <div className="searchbar">
        <input value={q} onChange={e => { setQ(e.target.value); setShown(24); }} placeholder="Search by doctor name or specialty…" aria-label="Search doctors" />
        <select value={spec} onChange={e => { setSpec(e.target.value); setShown(24); }} aria-label="Filter by department">
          <option value="All">All departments</option>{specialties.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort doctors" style={{ flex: '0 1 210px' }}>
          <option value="featured">Featured first</option>
          <option value="az">Name A–Z</option>
          <option value="dept">By department</option>
        </select>
      </div>
      <p style={{ color: 'var(--slate)', fontWeight: 600 }}>{list.length} consultant{list.length !== 1 ? 's' : ''} found{spec !== 'All' ? ` in ${spec}` : ''}</p>
      {list.length ? <div className="grid4">{list.slice(0, shown).map(d => <DoctorCard key={d.id} d={d} />)}</div>
        : <div className="notice">No consultant matches your search. Call {HOSPITAL.phone} for guidance.</div>}
      {list.length > shown && <div style={{ textAlign: 'center', marginTop: 34 }}>
        <button className="btn btn-pine" onClick={() => setShown(shown + 24)}>Show more consultants ({list.length - shown} remaining)</button>
      </div>}
    </div></section>
  </>;
}

export function DoctorProfile() {
  const { id } = useParams();
  const { doctors } = useStore();
  /* Store doctor (admin-edited timings + visibility), not static data. */
  const d = doctors.find(x => x.id === id);
  if (!d) return <section className="section"><div className="wrap"><h2>Doctor not found</h2><Link className="btn btn-pine" to="/doctors">All doctors</Link></div></section>;
  const related = doctors.filter(x => x.id !== d.id && x.department === d.department).slice(0, 4);
  const photo = doctorImage(d);
  return <>
    <PageHero eyebrow={d.department || 'Consultant'} title={d.name} lead={d.specialty} />
    <section className="section"><div className="wrap split" style={{ alignItems: 'start' }}>
      <div className="panel" style={{ textAlign: 'center' }}>
        {photo
          ? <img src={photo} alt={d.name} width="560" height="700" style={{ width: 'min(320px,100%)', aspectRatio: '4/5', objectFit: 'cover', objectPosition: '50% 16%', borderRadius: 26, margin: '0 auto 20px' }} />
          : <div className="avatar" style={{ width: 168, height: 168, margin: '0 auto 20px', borderRadius: 32 }}><Avatar name={d.name} size={168} /></div>}
        <h3>{d.name}</h3><p style={{ color: 'var(--emerald)', fontWeight: 800 }}>{d.department}</p>
        {d.qualifications && <p className="lead" style={{ fontSize: '1rem' }}>{d.qualifications}</p>}
        <Link className="btn btn-gold" to={`/book?doctor=${d.id}`} style={{ marginTop: 12 }}><Icon name="cal" size={18} /> Book with this doctor</Link>
        <p style={{ color: 'var(--slate)', fontSize: '.88rem', marginTop: 14 }}>Or call <a href={HOSPITAL.phoneHref} style={{ fontWeight: 800, color: 'var(--tealdark)' }}>{HOSPITAL.phone}</a></p>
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
          <div className="grid2 doc-row-grid">{related.map(r => <DoctorRow key={r.id} d={r} />)}</div></>}
      </div>
    </div></section>
  </>;
}
