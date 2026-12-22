import { useMemo, useState } from 'react';
import { DOCTORS } from '../data';
import { Icon, PageHero } from '../components';
import { useStore } from '../store';

const STATUSES = ['Requested', 'Scheduled', 'Completed', 'Cancelled'];
const badge = s => s === 'Scheduled' ? 'badge' : s === 'Requested' ? 'badge gold' : s === 'Cancelled' ? 'badge red' : 'badge grey';

function Chart({ data }) {
  const max = Math.max(...data.map(d => d.v), 1);
  return <svg viewBox="0 0 520 220" style={{ width: '100%' }} role="img" aria-label="Appointments by status">
    {data.map((d, i) => { const h = (d.v / max) * 140; return <g key={d.label}>
      <rect x={40 + i * 120} y={180 - h} width="64" height={h} rx="10" fill={['#f59e0b', '#046a4a', '#06392b', '#e4572e'][i]} />
      <text x={72 + i * 120} y={168 - h} textAnchor="middle" fontWeight="800" fill="#06392b">{d.v}</text>
      <text x={72 + i * 120} y="205" textAnchor="middle" fontSize="13" fill="#4d665f">{d.label}</text></g>; })}
  </svg>;
}

export default function Admin() {
  const { appointments, setStatus, messages, markRead, allDepartments, hiddenDepts, toggleDept, allDoctors, hiddenDoctors, toggleDoctor, showToast } = useStore();
  const [tab, setTab] = useState('overview');
  const [q, setQ] = useState(''); const [statusFilter, setStatusFilter] = useState('All');
  const [deptQ, setDeptQ] = useState(''); const [docQ, setDocQ] = useState('');
  const filteredAppts = appointments.filter(a => (statusFilter === 'All' || a.status === statusFilter) &&
    (a.ref + a.patient + a.department + a.doctor).toLowerCase().includes(q.toLowerCase()));
  const counts = useMemo(() => STATUSES.map(s => ({ label: s, v: appointments.filter(a => a.status === s).length })), [appointments]);
  const tabs = [['overview', 'Overview', 'scan'], ['appointments', 'Appointments', 'cal'], ['departments', 'Departments', 'cross'], ['doctors', 'Doctors', 'users'], ['messages', 'Inbox', 'chat']];
  return <>
    <PageHero eyebrow="Hospital admin · demo" title={<>DHMC <em>operations</em></>} lead="Demo dashboard — changes here reflect in the patient portal and public department pages." />
    <section className="section"><div className="wrap dash">
      <aside className="side">{tabs.map(([id, label, icon]) => <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}><Icon name={icon} size={18} /> {label}{id === 'messages' && messages.some(m => !m.read) ? ` (${messages.filter(m => !m.read).length})` : ''}</button>)}</aside>
      <div>
        {tab === 'overview' && <>
          <div className="kpis">
            <div className="kpi"><b>{appointments.length}</b><span>Appointment requests</span></div>
            <div className="kpi"><b>{counts[0].v}</b><span>Awaiting confirmation</span></div>
            <div className="kpi"><b>{DOCTORS.length}</b><span>Consultants listed</span></div>
            <div className="kpi"><b>{allDepartments.length - hiddenDepts.length}</b><span>Departments public</span></div>
          </div>
          <div className="panel"><h3 style={{ marginBottom: 14 }}>Appointments by status</h3><Chart data={counts} /></div>
        </>}
        {tab === 'appointments' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 18 }}>Appointment pipeline</h3>
          <div className="searchbar">
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search reference, patient, department, doctor…" aria-label="Search appointments" />
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} aria-label="Filter by status" style={{ flex: '0 1 200px' }}>
              <option>All</option>{STATUSES.map(st => <option key={st}>{st}</option>)}
            </select>
          </div>
          <p style={{ color: 'var(--slate)', fontWeight: 600 }}>{filteredAppts.length} appointment{filteredAppts.length !== 1 ? 's' : ''}</p>
          <div className="table-wrap"><table><thead><tr><th>Reference</th><th>Patient</th><th>Department / Doctor</th><th>Visit</th><th>Status</th></tr></thead>
            <tbody>{filteredAppts.map(a => <tr key={a.ref}><td><b>{a.ref}</b></td>
              <td>{a.patient}<br /><span style={{ color: 'var(--slate)' }}>{a.phone}</span></td>
              <td>{a.department}<br /><span style={{ color: 'var(--slate)' }}>{a.doctor}</span></td>
              <td>{a.date}<br />{a.time}</td>
              <td><span className={badge(a.status)} style={{ marginBottom: 8 }}>{a.status}</span><br />
                <select value={a.status} aria-label={`Status for ${a.ref}`} onChange={e => { setStatus(a.ref, e.target.value); showToast(`${a.ref} → ${e.target.value}`); }}
                  style={{ border: '1.5px solid var(--line)', borderRadius: 10, padding: '8px 10px', background: '#fff' }}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table></div>
        </>}
        {tab === 'departments' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Departments</h3>
          <p style={{ color: 'var(--slate)' }}>Toggle visibility — hidden departments disappear from the public site and mega-menu immediately.</p>
          <div className="searchbar"><input value={deptQ} onChange={e => setDeptQ(e.target.value)} placeholder="Search departments…" aria-label="Search departments" /></div>
          <div className="table-wrap"><table><thead><tr><th>Department</th><th>Public</th><th /></tr></thead>
            <tbody>{allDepartments.filter(d => d.name.toLowerCase().includes(deptQ.toLowerCase())).map(d => <tr key={d.slug}><td><b>{d.name}</b></td>
              <td><span className={hiddenDepts.includes(d.slug) ? 'badge red' : 'badge'}>{hiddenDepts.includes(d.slug) ? 'Hidden' : 'Visible'}</span></td>
              <td><button className="btn btn-ghost btn-sm" onClick={() => toggleDept(d.slug)}>{hiddenDepts.includes(d.slug) ? 'Show' : 'Hide'}</button></td></tr>)}</tbody></table></div>
        </>}
        {tab === 'doctors' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Doctors</h3>
          <p style={{ color: 'var(--slate)' }}>Toggle visibility — hidden consultants disappear from the directory, search and booking immediately.</p>
          <div className="searchbar"><input value={docQ} onChange={e => setDocQ(e.target.value)} placeholder="Search consultants…" aria-label="Search consultants" /></div>
          <div className="table-wrap"><table><thead><tr><th>Consultant</th><th>Department</th><th>Public</th><th /></tr></thead>
            <tbody>{allDoctors.filter(d => (d.name + d.department).toLowerCase().includes(docQ.toLowerCase())).slice(0, 40).map(d => <tr key={d.id}><td><b>{d.name}</b></td>
              <td>{d.department}</td>
              <td><span className={hiddenDoctors.includes(d.id) ? 'badge red' : 'badge'}>{hiddenDoctors.includes(d.id) ? 'Hidden' : 'Visible'}</span></td>
              <td><button className="btn btn-ghost btn-sm" onClick={() => toggleDoctor(d.id)}>{hiddenDoctors.includes(d.id) ? 'Show' : 'Hide'}</button></td></tr>)}</tbody></table></div>
        </>}
        {tab === 'messages' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 18 }}>Inbox</h3>
          <div style={{ display: 'grid', gap: 12 }}>{messages.map(m => <div className="card" key={m.id} style={{ padding: 18, opacity: m.read ? .72 : 1 }}>
            <b>{m.from}</b>{!m.read && <span className="badge gold" style={{ marginLeft: 8 }}>new</span>}
            <p style={{ margin: '6px 0 12px' }}>{m.text}</p>
            {!m.read && <button className="btn btn-pine btn-sm" onClick={() => markRead(m.id)}>Mark read</button>}</div>)}</div>
        </>}
      </div>
    </div></section>
  </>;
}
