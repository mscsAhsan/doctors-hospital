import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { DOCTORS } from '../data';
import { Icon, PageHero } from '../components';
import { useStore } from '../store';

const STATUSES = ['Requested', 'Scheduled', 'Completed', 'Cancelled'];
const badge = s => s === 'Scheduled' ? 'badge' : s === 'Requested' ? 'badge gold' : s === 'Cancelled' ? 'badge red' : 'badge grey';
const fmtDate = iso => { try { return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return iso; } };

function Chart({ data }) {
  const max = Math.max(...data.map(d => d.v), 1);
  return <svg viewBox="0 0 520 220" style={{ width: '100%' }} role="img" aria-label="Appointments by status">
    {data.map((d, i) => { const h = (d.v / max) * 140; return <g key={d.label}>
      <rect x={40 + i * 120} y={180 - h} width="64" height={Math.max(h, 3)} rx="10" fill={['#f59e0b', '#046a4a', '#06392b', '#e4572e'][i]} />
      <text x={72 + i * 120} y={168 - h} textAnchor="middle" fontWeight="800" fill="#06392b">{d.v}</text>
      <text x={72 + i * 120} y="205" textAnchor="middle" fontSize="13" fill="#4d665f">{d.label}</text></g>; })}
  </svg>;
}

export default function Admin() {
  const store = useStore();
  const { appointments, setStatus, updateAppointment, messages, markRead, replyMessage,
    allDepartments, hiddenDepts, toggleDept, allDoctors, hiddenDoctors, toggleDoctor, setDoctorTiming,
    chatThreads, sendChat, markThreadRead, site, saveSite, activity, showToast } = store;
  const [tab, setTab] = useState('overview');
  const [q, setQ] = useState(''); const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All'); const [typeFilter, setTypeFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [deptQ, setDeptQ] = useState(''); const [docQ, setDocQ] = useState(''); const [patientQ, setPatientQ] = useState('');
  const [timingDraft, setTimingDraft] = useState({});
  const [replyDraft, setReplyDraft] = useState({});
  const [threadId, setThreadId] = useState('');
  const [chatText, setChatText] = useState('');
  const [siteForm, setSiteForm] = useState(site);
  const [resched, setResched] = useState(null); const [rDate, setRDate] = useState(''); const [rTime, setRTime] = useState('11:30 AM');
  const chatRef = useRef(null);
  const today = new Date().toISOString().slice(0, 10);
  const weekEnd = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);

  const filteredAppts = appointments.filter(a =>
    (statusFilter === 'All' || a.status === statusFilter) &&
    (deptFilter === 'All' || a.department === deptFilter) &&
    (typeFilter === 'All' || (a.type || 'in-person') === typeFilter) &&
    (!dateFilter || a.date === dateFilter) &&
    (a.ref + a.patient + a.department + a.doctor + a.phone).toLowerCase().includes(q.toLowerCase()));
  const counts = useMemo(() => STATUSES.map(s => ({ label: s, v: appointments.filter(a => a.status === s).length })), [appointments]);
  const deptLoad = useMemo(() => {
    const map = {};
    appointments.filter(a => a.status !== 'Cancelled').forEach(a => { map[a.department] = (map[a.department] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [appointments]);
  const patients = useMemo(() => {
    const map = {};
    appointments.forEach(a => {
      const key = a.patient + '|' + a.phone;
      map[key] = map[key] || { name: a.patient, phone: a.phone, visits: 0, video: 0, last: a.date, demo: a.demo };
      map[key].visits++; if (a.type === 'video') map[key].video++;
      if (a.date > map[key].last) map[key].last = a.date;
    });
    return Object.values(map).filter(p => (p.name + p.phone).toLowerCase().includes(patientQ.toLowerCase()));
  }, [appointments, patientQ]);
  const labRequests = messages.filter(m => m.kind === 'home-sampling');
  const inbox = messages.filter(m => m.kind !== 'home-sampling');
  const unreadChats = chatThreads.reduce((n, t) => n + (t.unreadTeam || 0), 0);
  const thread = chatThreads.find(t => t.id === threadId) || chatThreads[0];
  useEffect(() => { chatRef.current?.scrollTo({ top: 99999 }); }, [tab, thread?.id, thread?.messages.length]);
  useEffect(() => { if (tab === 'inbox' && thread) markThreadRead(thread.id, 'team'); }, [tab, thread?.id, thread?.messages.length]);
  useEffect(() => { setSiteForm(site); }, [site.announcementOn]);

  const tabs = [
    ['overview', 'Overview', 'scan'], ['appointments', 'Appointments', 'cal'],
    ['patients', 'Patients', 'users'], ['doctors', 'Doctors', 'heart'],
    ['departments', 'Departments', 'cross'], ['lab', `Lab requests${labRequests.some(m => !m.read) ? ` (${labRequests.filter(m => !m.read).length})` : ''}`, 'flask'],
    ['inbox', `Live chat & inbox${unreadChats + inbox.filter(m => !m.read).length ? ` (${unreadChats + inbox.filter(m => !m.read).length})` : ''}`, 'chat'],
    ['billing', 'Billing', 'card'], ['settings', 'Website settings', 'bell'], ['activity', 'Activity log', 'doc'],
  ];

  return <>
    <PageHero eyebrow="Hospital admin · demo" title={<>DHMC <em>operations</em></>}
      lead="Demo dashboard — appointments, video visits, live chat, doctors, departments and the website announcement all reflect in the patient portal and public site." />
    <section className="section"><div className="wrap dash">
      <aside className="side">{tabs.map(([id, label, icon]) =>
        <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}><Icon name={icon} size={18} /> {label}</button>)}</aside>
      <div>
        {tab === 'overview' && <>
          <div className="kpis">
            <div className="kpi"><b>{appointments.filter(a => a.date === today && a.status !== 'Cancelled').length}</b><span>Appointments today</span></div>
            <div className="kpi"><b>{appointments.filter(a => a.date >= today && a.date <= weekEnd && a.status !== 'Cancelled').length}</b><span>Next 7 days</span></div>
            <div className="kpi"><b>{counts[0].v}</b><span>Awaiting confirmation</span></div>
            <div className="kpi"><b>{appointments.filter(a => a.type === 'video' && a.status !== 'Cancelled').length}</b><span>Video consultations</span></div>
            <div className="kpi"><b>{DOCTORS.length}</b><span>Consultants listed</span></div>
            <div className="kpi"><b>{allDepartments.length - hiddenDepts.length}</b><span>Departments public</span></div>
            <div className="kpi"><b>{labRequests.filter(m => !m.read).length}</b><span>New home-sampling requests</span></div>
            <div className="kpi"><b>{unreadChats}</b><span>Unread live-chat messages</span></div>
          </div>
          <div className="grid2" style={{ alignItems: 'start' }}>
            <div className="panel"><h3 style={{ marginBottom: 14 }}>Appointments by status</h3><Chart data={counts} /></div>
            <div className="panel"><h3 style={{ marginBottom: 16 }}>Department load</h3>
              {deptLoad.length ? deptLoad.map(([name, v]) => (
                <div className="load-row" key={name}><span>{name}</span>
                  <span className="load-bar"><i style={{ width: (v / deptLoad[0][1] * 100) + '%' }} /></span><b>{v}</b></div>))
                : <p style={{ color: 'var(--slate)' }}>No appointments yet.</p>}
              <h3 style={{ margin: '24px 0 12px' }}>Recent activity</h3>
              <ul className="activity-list">{activity.slice(0, 5).map(a =>
                <li key={a.id}>{a.text}<small>{new Date(a.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small></li>)}</ul>
            </div>
          </div>
        </>}

        {tab === 'appointments' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 18 }}>Appointment pipeline</h3>
          <div className="searchbar">
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search reference, patient, department, doctor…" aria-label="Search appointments" />
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} aria-label="Filter by status" style={{ flex: '0 1 190px' }}>
              <option>All</option>{STATUSES.map(st => <option key={st}>{st}</option>)}
            </select>
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} aria-label="Filter by visit type" style={{ flex: '0 1 190px' }}>
              <option value="All">All visit types</option><option value="in-person">In-person</option><option value="video">Video</option>
            </select>
            <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} aria-label="Filter by department" style={{ flex: '0 1 220px' }}>
              <option>All</option>{[...new Set(appointments.map(a => a.department))].map(d => <option key={d}>{d}</option>)}
            </select>
            <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} aria-label="Filter by date" style={{ flex: '0 1 190px' }} />
          </div>
          <p style={{ color: 'var(--slate)', fontWeight: 600 }}>{filteredAppts.length} appointment{filteredAppts.length !== 1 ? 's' : ''}</p>
          <div className="table-wrap"><table><thead><tr><th>Reference</th><th>Patient</th><th>Department / Doctor</th><th>Visit</th><th>Status &amp; actions</th></tr></thead>
            <tbody>{filteredAppts.map(a => <tr key={a.ref}><td><b>{a.ref}</b>{a.demo && <span className="badge grey" style={{ marginLeft: 7 }}>demo</span>}</td>
              <td>{a.patient}<br /><span style={{ color: 'var(--slate)' }}>{a.phone}</span></td>
              <td>{a.department}<br />
                <select value={a.doctor} aria-label={`Assign doctor for ${a.ref}`} className="mini-select"
                  onChange={e => { updateAppointment(a.ref, { doctor: e.target.value }, `Appointment ${a.ref} assigned to ${e.target.value}`); showToast('Doctor assigned'); }}>
                  <option>{a.doctor}</option>
                  {allDoctors.filter(d => d.name !== a.doctor).slice(0, 60).map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select></td>
              <td>{fmtDate(a.date)}<br />{a.time}<br />
                <span className={`badge ${a.type === 'video' ? 'sky' : ''}`} style={{ marginTop: 5 }}>{a.type === 'video' ? 'Video' : 'In-person'}</span></td>
              <td><span className={badge(a.status)} style={{ marginBottom: 8 }}>{a.status}</span>
                <div className="row-actions">
                  {a.status === 'Requested' && <button className="btn btn-pine btn-sm" onClick={() => { setStatus(a.ref, 'Scheduled'); showToast(`${a.ref} confirmed`); }}>Confirm</button>}
                  {a.type === 'video' && a.status !== 'Cancelled' && a.status !== 'Completed' &&
                    <Link className="btn btn-gold btn-sm" to={`/video/${a.ref}?role=admin`}><Icon name="video" size={15} /> Join video</Link>}
                  {a.status !== 'Cancelled' && a.status !== 'Completed' && <>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setResched(resched === a.ref ? null : a.ref); setRDate(a.date); setRTime(a.time); }}>Reschedule</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setStatus(a.ref, 'Completed'); showToast(`${a.ref} completed`); }}>Complete</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setStatus(a.ref, 'Cancelled'); showToast(`${a.ref} cancelled`); }}>Cancel</button>
                  </>}
                </div>
                {resched === a.ref && <form className="row-actions" style={{ marginTop: 10 }}
                  onSubmit={e => { e.preventDefault(); if (!rDate) return; updateAppointment(a.ref, { date: rDate, time: rTime, status: 'Scheduled' }, `Appointment ${a.ref} rescheduled to ${rDate} ${rTime}`); setResched(null); showToast('Rescheduled & confirmed'); }}>
                  <input type="date" min={today} value={rDate} onChange={e => setRDate(e.target.value)} required aria-label="New date" className="mini-input" />
                  <select value={rTime} onChange={e => setRTime(e.target.value)} aria-label="New time" className="mini-select">
                    {['09:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '07:00 PM'].map(t => <option key={t}>{t}</option>)}
                  </select>
                  <button className="btn btn-pine btn-sm" type="submit">Save</button>
                </form>}
              </td></tr>)}
              {!filteredAppts.length && <tr><td colSpan="5">No appointments match these filters.</td></tr>}
            </tbody></table></div>
        </>}

        {tab === 'patients' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 18 }}>Patients</h3>
          <div className="searchbar"><input value={patientQ} onChange={e => setPatientQ(e.target.value)} placeholder="Search patients by name or phone…" aria-label="Search patients" /></div>
          <div className="table-wrap"><table><thead><tr><th>Patient</th><th>Phone</th><th>Appointments</th><th>Video visits</th><th>Latest visit</th></tr></thead>
            <tbody>{patients.map(p => <tr key={p.name + p.phone}><td><b>{p.name}</b>{p.demo && <span className="badge grey" style={{ marginLeft: 7 }}>demo</span>}</td>
              <td>{p.phone}</td><td>{p.visits}</td><td>{p.video}</td><td>{fmtDate(p.last)}</td></tr>)}
              {!patients.length && <tr><td colSpan="5">No patients match.</td></tr>}
            </tbody></table></div>
        </>}

        {tab === 'doctors' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Doctors</h3>
          <p style={{ color: 'var(--slate)' }}>Toggle visibility and edit clinic timings — changes reflect in the directory, search, booking slots and profiles immediately.</p>
          <div className="searchbar"><input value={docQ} onChange={e => setDocQ(e.target.value)} placeholder="Search consultants…" aria-label="Search consultants" /></div>
          <div className="table-wrap"><table><thead><tr><th>Consultant</th><th>Department</th><th>Clinic timings</th><th>Public</th><th /></tr></thead>
            <tbody>{allDoctors.filter(d => (d.name + d.department).toLowerCase().includes(docQ.toLowerCase())).slice(0, 40).map(d => <tr key={d.id}><td><b>{d.name}</b></td>
              <td>{d.department}</td>
              <td><span className="row-actions">
                <input className="mini-input" style={{ minWidth: 190 }} aria-label={`Timings for ${d.name}`}
                  value={timingDraft[d.id] ?? d.timings ?? ''} placeholder="e.g. Mon–Fri 05:00 pm – 08:00 pm"
                  onChange={e => setTimingDraft({ ...timingDraft, [d.id]: e.target.value })} />
                <button className="btn btn-ghost btn-sm" onClick={() => { setDoctorTiming(d.id, (timingDraft[d.id] ?? d.timings ?? '').trim()); showToast('Timings updated'); }}>Save</button>
              </span></td>
              <td><span className={hiddenDoctors.includes(d.id) ? 'badge red' : 'badge'}>{hiddenDoctors.includes(d.id) ? 'Hidden' : 'Visible'}</span></td>
              <td><button className="btn btn-ghost btn-sm" onClick={() => toggleDoctor(d.id)}>{hiddenDoctors.includes(d.id) ? 'Show' : 'Hide'}</button></td></tr>)}</tbody></table></div>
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

        {tab === 'lab' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Lab &amp; home-sampling requests</h3>
          <p style={{ color: 'var(--slate)' }}>Requests from the Lab Packages page. Home sampling line: 0316 4633 637.</p>
          <div style={{ display: 'grid', gap: 12 }}>
            {labRequests.map(m => <div className="card" key={m.id} style={{ padding: 18, opacity: m.read ? .75 : 1 }}>
              <b>{m.from}</b>{!m.read && <span className="badge gold" style={{ marginLeft: 8 }}>new</span>}
              {m.package && <span className="badge" style={{ marginLeft: 8 }}>{m.package}</span>}
              <p style={{ margin: '8px 0 12px' }}>{m.text}</p>
              <div className="row-actions">
                {!m.read && <button className="btn btn-pine btn-sm" onClick={() => { markRead(m.id); showToast('Marked as booked / read'); }}>Mark booked</button>}
                {m.phone && <a className="btn btn-ghost btn-sm" href={`tel:${m.phone.replace(/[^+\d]/g, '')}`}>Call patient</a>}
              </div></div>)}
            {!labRequests.length && <div className="notice">No home-sampling requests yet — they arrive from the Lab Packages page.</div>}
          </div>
        </>}

        {tab === 'inbox' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Live chat &amp; inbox</h3>
          <p style={{ color: 'var(--slate)', marginTop: 0 }}>Reply to patients here — replies appear instantly in the chat widget and patient portal.</p>
          <div className="admin-chat">
            <div className="thread-list" role="list" aria-label="Chat conversations">
              {chatThreads.map(t => <button key={t.id} className={`thread-item ${thread?.id === t.id ? 'on' : ''}`} onClick={() => setThreadId(t.id)}>
                <span><b>{t.name}</b><small>{t.messages[t.messages.length - 1]?.text || 'New conversation'}</small></span>
                {(t.unreadTeam || 0) > 0 && <span className="fab-badge static">{t.unreadTeam}</span>}
              </button>)}
              {!chatThreads.length && <p style={{ color: 'var(--slate)', padding: 14 }}>No live-chat conversations yet.</p>}
            </div>
            {thread && <div className="thread-box">
              <div className="thread-head"><span className="online-dot" /><b>{thread.name}</b><small>{thread.phone || 'Live chat visitor'}</small></div>
              <div className="chat-body thread-body" ref={chatRef}>
                {thread.messages.map((m, i) => <div key={i} className={`msg ${m.from === 'team' ? 'me' : ''}`}>{m.text}</div>)}
                {!thread.messages.length && <div className="msg">No messages yet in this conversation.</div>}
              </div>
              <form className="chat-foot" onSubmit={e => { e.preventDefault(); if (!chatText.trim()) return; sendChat(thread.id, 'team', chatText.trim()); setChatText(''); }}>
                <input value={chatText} onChange={e => setChatText(e.target.value)} placeholder={`Reply to ${thread.name}…`} aria-label="Reply to patient" />
                <button className="btn btn-pine btn-sm" type="submit">Reply</button>
              </form>
            </div>}
          </div>
          <h4 style={{ color: 'var(--pine)', margin: '28px 0 12px' }}>Website enquiries</h4>
          <div style={{ display: 'grid', gap: 12 }}>{inbox.map(m => <div className="card" key={m.id} style={{ padding: 18, opacity: m.read && !m.reply ? .72 : 1 }}>
            <b>{m.from}</b>{!m.read && <span className="badge gold" style={{ marginLeft: 8 }}>new</span>}{m.demo && <span className="badge grey" style={{ marginLeft: 8 }}>demo</span>}
            <p style={{ margin: '6px 0 12px' }}>{m.text}</p>
            {m.reply && <p className="reply-shown"><b>Your reply:</b> {m.reply}</p>}
            <form className="row-actions" onSubmit={e => { e.preventDefault(); const t = (replyDraft[m.id] || '').trim(); if (!t) return; replyMessage(m.id, t); setReplyDraft({ ...replyDraft, [m.id]: '' }); showToast('Reply sent to patient'); }}>
              <input className="mini-input" style={{ flex: 1, minWidth: 200 }} placeholder="Write a reply…" aria-label={`Reply to ${m.from}`}
                value={replyDraft[m.id] || ''} onChange={e => setReplyDraft({ ...replyDraft, [m.id]: e.target.value })} />
              <button className="btn btn-pine btn-sm" type="submit">Send reply</button>
              {!m.read && <button className="btn btn-ghost btn-sm" type="button" onClick={() => markRead(m.id)}>Mark read</button>}
            </form></div>)}
            {!inbox.length && <div className="notice">No website enquiries yet.</div>}
          </div>
        </>}

        {tab === 'billing' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Billing</h3>
          <p style={{ color: 'var(--slate)' }}>Demo billing overview — charges are confirmed at the hospital billing desk; no amounts are taken online.</p>
          <div className="kpis" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
            <div className="kpi"><b>{appointments.filter(a => a.status === 'Completed').length}</b><span>Paid invoices (demo)</span></div>
            <div className="kpi"><b>{appointments.filter(a => ['Requested', 'Scheduled'].includes(a.status)).length}</b><span>Pending confirmation</span></div>
            <div className="kpi"><b>{appointments.filter(a => a.type === 'video' && a.status !== 'Cancelled').length}</b><span>Video consultation invoices</span></div>
          </div>
          <div className="table-wrap"><table><thead><tr><th>Invoice</th><th>Patient</th><th>Service</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>{appointments.filter(a => a.status !== 'Cancelled').map(a => <tr key={a.ref}>
              <td><b>INV-{a.ref.replace('DHMC-', '')}</b>{a.demo && <span className="badge grey" style={{ marginLeft: 7 }}>demo</span>}</td>
              <td>{a.patient}</td><td>{a.department} — {a.type === 'video' ? 'video consultation' : 'consultant visit'}</td>
              <td>{fmtDate(a.date)}</td>
              <td><span className={a.status === 'Completed' ? 'badge' : 'badge gold'}>{a.status === 'Completed' ? 'Paid (demo)' : 'Pending'}</span></td></tr>)}
            </tbody></table></div>
        </>}

        {tab === 'settings' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Website settings</h3>
          <p style={{ color: 'var(--slate)' }}>Publish an announcement bar at the very top of the public website.</p>
          <form className="panel" onSubmit={e => { e.preventDefault(); saveSite(siteForm); showToast(siteForm.announcementOn ? 'Announcement published on the website' : 'Website settings saved'); }}>
            <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontWeight: 700, marginBottom: 18 }}>
              <input type="checkbox" checked={siteForm.announcementOn}
                onChange={e => setSiteForm({ ...siteForm, announcementOn: e.target.checked })} />
              Show announcement bar on the public website
            </label>
            <div className="field"><label>Announcement text</label>
              <textarea rows="3" value={siteForm.announcement} onChange={e => setSiteForm({ ...siteForm, announcement: e.target.value })}
                placeholder="e.g. Free health screening camp this Sunday…" /></div>
            {siteForm.announcementOn && siteForm.announcement &&
              <div className="announce preview"><Icon name="bell" size={16} /> {siteForm.announcement}</div>}
            <button className="btn btn-pine" type="submit" style={{ marginTop: 18 }}>Save &amp; publish</button>
          </form>
        </>}

        {tab === 'activity' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 18 }}>Activity log</h3>
          <div className="panel"><ul className="activity-list">
            {activity.map(a => <li key={a.id}>{a.text}
              <small>{new Date(a.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</small></li>)}
            {!activity.length && <li>No activity yet.</li>}
          </ul></div>
        </>}
      </div>
    </div></section>
  </>;
}
