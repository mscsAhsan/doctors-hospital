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
      <rect x={40 + i * 120} y={180 - h} width="64" height={h} rx="10" fill={['#0e7c86', '#0b3556', '#5b9bd5', '#c0392b'][i]} />
      <text x={72 + i * 120} y={168 - h} textAnchor="middle" fontWeight="800" fill="#0b3556">{d.v}</text>
      <text x={72 + i * 120} y="205" textAnchor="middle" fontSize="13" fill="#4d665f">{d.label}</text></g>; })}
  </svg>;
}

export default function Admin() {
  const { appointments, setStatus, messages, markRead, allDepartments, hiddenDepts, toggleDept, showToast } = useStore();
  const [tab, setTab] = useState('overview');
  const counts = useMemo(() => STATUSES.map(s => ({ label: s, v: appointments.filter(a => a.status === s).length })), [appointments]);
  const tabs = [['overview', 'Overview', 'scan'], ['appointments', 'Appointments', 'cal'], ['departments', 'Departments', 'cross'], ['messages', 'Inbox', 'chat']];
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
          <div className="table-wrap"><table><thead><tr><th>Reference</th><th>Patient</th><th>Department / Doctor</th><th>Visit</th><th>Status</th></tr></thead>
            <tbody>{appointments.map(a => <tr key={a.ref}><td><b>{a.ref}</b></td>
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
          <p style={{ color: 'var(--slate)' }}>Toggle visibility — hidden departments disappear from the public site immediately.</p>
          <div className="table-wrap"><table><thead><tr><th>Department</th><th>Public</th><th /></tr></thead>
            <tbody>{allDepartments.map(d => <tr key={d.slug}><td><b>{d.name}</b></td>
              <td><span className={hiddenDepts.includes(d.slug) ? 'badge red' : 'badge'}>{hiddenDepts.includes(d.slug) ? 'Hidden' : 'Visible'}</span></td>
              <td><button className="btn btn-ghost btn-sm" onClick={() => toggleDept(d.slug)}>{hiddenDepts.includes(d.slug) ? 'Show' : 'Hide'}</button></td></tr>)}</tbody></table></div>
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
