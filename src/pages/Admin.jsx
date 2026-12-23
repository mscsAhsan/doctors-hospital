import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HOSPITAL } from '../data';
import { Icon } from '../components';
import { useStore } from '../store';
import {
  BarChart, Card, DashShell, Donut, Drawer, Empty, Kpi, Pagination, demoAmount,
  downloadText, fmtDate, fmtDateTime, initials, rs, statusBadge, statusLabel, useSection,
} from '../dashboard';

/* Hospital admin — full dashboard app (v6). Sections in ?s=… */
const SECTIONS = ['overview', 'appointments', 'patients', 'doctors', 'departments', 'lab', 'chat', 'enquiries', 'billing', 'settings', 'activity'];
const STATUSES = ['Requested', 'Scheduled', 'Completed', 'Cancelled'];
const STATUS_COLORS = { Requested: '#f59e0b', Scheduled: '#046a4a', Completed: '#06392b', Cancelled: '#e4572e' };
const TIMES = ['09:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '07:00 PM'];
const PER = { appointments: 8, patients: 10, doctors: 12, departments: 15 };

export default function Admin() {
  const store = useStore();
  const { appointments, setStatus, updateAppointment, messages, markRead, replyMessage, setMessageStatus,
    allDepartments, hiddenDepts, toggleDept, allDoctors, hiddenDoctors, toggleDoctor, setDoctorTiming,
    chatThreads, sendChat, markThreadRead, site, saveSite, activity, showToast } = store;
  const [section, go] = useSection(SECTIONS);
  const [q, setQ] = useState(''); const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All'); const [typeFilter, setTypeFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState(''); const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState({});
  const [deptQ, setDeptQ] = useState(''); const [docQ, setDocQ] = useState('');
  const [docDept, setDocDept] = useState('All'); const [patientQ, setPatientQ] = useState('');
  const [activityQ, setActivityQ] = useState(''); const [labFilter, setLabFilter] = useState('all');
  const [enquiryFilter, setEnquiryFilter] = useState('all');
  const [timingDraft, setTimingDraft] = useState({});
  const [replyDraft, setReplyDraft] = useState({});
  const [threadId, setThreadId] = useState('');
  const [chatText, setChatText] = useState('');
  const [siteForm, setSiteForm] = useState(site);
  const [detailRef, setDetailRef] = useState(null);
  const [patientKey, setPatientKey] = useState(null);
  const [resched, setResched] = useState(null); const [rDate, setRDate] = useState(''); const [rTime, setRTime] = useState(TIMES[1]);
  const chatRef = useRef(null);
  const today = new Date().toISOString().slice(0, 10);
  const weekEnd = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
  const pg = k => page[k] || 1;
  const setPg = (k, v) => setPage(p => ({ ...p, [k]: v }));
  const paginate = (list, k) => list.slice((pg(k) - 1) * PER[k], pg(k) * PER[k]);

  const filteredAppts = useMemo(() => appointments.filter(a =>
    (statusFilter === 'All' || a.status === statusFilter) &&
    (deptFilter === 'All' || a.department === deptFilter) &&
    (typeFilter === 'All' || (a.type || 'in-person') === typeFilter) &&
    (!dateFilter || a.date === dateFilter) &&
    (a.ref + a.patient + a.department + a.doctor + a.phone).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (sortAsc ? 1 : -1) * (a.date + a.time).localeCompare(b.date + b.time)),
  [appointments, statusFilter, deptFilter, typeFilter, dateFilter, q, sortAsc]);
  const counts = STATUSES.map(s => ({ label: s, v: appointments.filter(a => a.status === s).length, color: STATUS_COLORS[s] }));
  const deptLoad = useMemo(() => {
    const map = {};
    appointments.filter(a => a.status !== 'Cancelled').forEach(a => { map[a.department] = (map[a.department] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [appointments]);
  const patients = useMemo(() => {
    const map = {};
    appointments.forEach(a => {
      const key = a.patient + '|' + a.phone;
      map[key] = map[key] || { key, name: a.patient, phone: a.phone, visits: 0, video: 0, last: a.date, demo: a.demo, list: [] };
      map[key].visits++; if (a.type === 'video') map[key].video++;
      if (a.date > map[key].last) map[key].last = a.date;
      map[key].list.push(a);
    });
    return Object.values(map).filter(p => (p.name + p.phone).toLowerCase().includes(patientQ.toLowerCase()))
      .sort((a, b) => b.last.localeCompare(a.last));
  }, [appointments, patientQ]);
  const labRequests = messages.filter(m => m.kind === 'home-sampling');
  const inbox = messages.filter(m => m.kind !== 'home-sampling');
  const unreadChats = chatThreads.reduce((n, t) => n + (t.unreadTeam || 0), 0);
  const thread = chatThreads.find(t => t.id === threadId) || chatThreads[0];
  const detail = appointments.find(a => a.ref === detailRef);
  const patientDetail = patients.find(p => p.key === patientKey);
  const series = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() + (i - 3) * 864e5).toISOString().slice(0, 10);
    return appointments.filter(a => a.date === d && a.status !== 'Cancelled').length;
  }), [appointments]);
  const invoices = appointments.filter(a => a.status !== 'Cancelled').map(a => ({
    ref: 'INV-' + a.ref.replace('DHMC-', ''), appt: a, amount: demoAmount(a.ref),
    service: `${a.department} — ${a.type === 'video' ? 'video consultation' : 'consultant visit'}`,
    status: a.status === 'Completed' ? 'Paid (demo)' : 'Pending',
  }));
  const filteredDoctors = allDoctors.filter(d =>
    (docDept === 'All' || d.department === docDept) &&
    (d.name + d.department + d.specialty).toLowerCase().includes(docQ.toLowerCase()));
  const filteredDepts = allDepartments.filter(d => d.name.toLowerCase().includes(deptQ.toLowerCase()));
  const deptDoctorCount = d => {
    const key = d.name.toLowerCase().split(/[\s&]+/)[0];
    return allDoctors.filter(doc => (doc.department + ' ' + doc.specialty).toLowerCase().includes(key)).length;
  };

  useEffect(() => { chatRef.current?.scrollTo({ top: 99999 }); }, [section, thread?.id, thread?.messages.length]);
  useEffect(() => { if (section === 'chat' && thread) markThreadRead(thread.id, 'team'); }, [section, thread?.id, thread?.messages.length]); // eslint-disable-line
  useEffect(() => { setSiteForm(site); }, [site.announcementOn, site.emergencyOn]); // eslint-disable-line
  useEffect(() => { setPg('appointments', 1); }, [q, statusFilter, deptFilter, typeFilter, dateFilter]); // eslint-disable-line

  const apptActions = a => <>
    {a.status === 'Requested' &&
      <button className="btn btn-pine btn-sm" onClick={() => { setStatus(a.ref, 'Scheduled'); showToast(`${a.ref} confirmed — patient notified`); }}>
        <Icon name="check" size={15} /> Confirm</button>}
    {a.type === 'video' && a.status !== 'Cancelled' && a.status !== 'Completed' &&
      <Link className="btn btn-gold btn-sm" to={`/video/${a.ref}?role=admin`}><Icon name="video" size={15} /> Join video</Link>}
    {a.status !== 'Cancelled' && a.status !== 'Completed' && <>
      <button className="btn btn-ghost btn-sm" onClick={() => { setResched(resched === a.ref ? null : a.ref); setRDate(a.date); setRTime(TIMES.includes(a.time) ? a.time : TIMES[1]); }}>Reschedule</button>
      <button className="btn btn-ghost btn-sm" onClick={() => { setStatus(a.ref, 'Completed'); showToast(`${a.ref} completed`); }}>Complete</button>
      <button className="btn btn-ghost btn-sm" onClick={() => { setStatus(a.ref, 'Cancelled'); showToast(`${a.ref} cancelled`); }}>Cancel</button>
    </>}
  </>;
  const reschedForm = a => resched === a.ref && (
    <form className="row-actions" style={{ marginTop: 10 }} onSubmit={e => {
      e.preventDefault(); if (!rDate) return;
      updateAppointment(a.ref, { date: rDate, time: rTime, status: 'Scheduled' },
        `Appointment ${a.ref} rescheduled to ${fmtDate(rDate)} ${rTime}`);
      setResched(null); showToast('Rescheduled & confirmed');
    }}>
      <input type="date" min={today} value={rDate} onChange={e => setRDate(e.target.value)} required aria-label="New date" className="mini-input" />
      <select value={rTime} onChange={e => setRTime(e.target.value)} aria-label="New time" className="mini-select">
        {TIMES.map(t => <option key={t}>{t}</option>)}
      </select>
      <button className="btn btn-pine btn-sm" type="submit">Save</button>
      <button className="btn btn-ghost btn-sm" type="button" onClick={() => setResched(null)}>Close</button>
    </form>
  );
  const assignDoctor = a => (
    <select value={a.doctor} aria-label={`Assign doctor for ${a.ref}`} className="mini-select"
      onChange={e => { updateAppointment(a.ref, { doctor: e.target.value }, `Appointment ${a.ref} assigned to ${e.target.value}`); showToast('Doctor assigned — patient notified'); }}>
      <option>{a.doctor}</option>
      {allDoctors.filter(d => d.name !== a.doctor).map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
    </select>
  );

  const groups = [
    { label: 'Main', items: [
      { id: 'overview', label: 'Overview', icon: 'grid' },
      { id: 'appointments', label: 'Appointments', icon: 'cal', badge: counts[0].v },
      { id: 'patients', label: 'Patients', icon: 'users' },
    ] },
    { label: 'Hospital', items: [
      { id: 'doctors', label: 'Doctors', icon: 'heart' },
      { id: 'departments', label: 'Departments', icon: 'cross' },
      { id: 'lab', label: 'Lab & Home Sampling', icon: 'flask', badge: labRequests.filter(m => (m.status || 'new') === 'new').length },
    ] },
    { label: 'Communication', items: [
      { id: 'chat', label: 'Live Chat Inbox', icon: 'chat', badge: unreadChats },
      { id: 'enquiries', label: 'Enquiries', icon: 'inbox', badge: inbox.filter(m => !m.read).length },
    ] },
    { label: 'System', items: [
      { id: 'billing', label: 'Billing Overview', icon: 'card' },
      { id: 'settings', label: 'Website Settings', icon: 'gear' },
      { id: 'activity', label: 'Activity Log', icon: 'activity' },
    ] },
  ];
  const bellItems = [
    ...(counts[0].v ? [{ id: 'b-req', text: `${counts[0].v} appointment${counts[0].v !== 1 ? 's' : ''} awaiting confirmation`, sub: 'Review the pipeline', icon: 'cal', unread: true, section: 'appointments' }] : []),
    ...(unreadChats ? [{ id: 'b-chat', text: `${unreadChats} unread live-chat message${unreadChats !== 1 ? 's' : ''}`, sub: 'Patients are waiting', icon: 'chat', unread: true, section: 'chat' }] : []),
    ...(labRequests.some(m => (m.status || 'new') === 'new')
      ? [{ id: 'b-lab', text: `${labRequests.filter(m => (m.status || 'new') === 'new').length} new home-sampling request(s)`, sub: 'Book the collection visit', icon: 'flask', unread: true, section: 'lab' }] : []),
    ...(inbox.some(m => !m.read)
      ? [{ id: 'b-enq', text: `${inbox.filter(m => !m.read).length} unread enquir${inbox.filter(m => !m.read).length !== 1 ? 'ies' : 'y'}`, sub: 'Website inbox', icon: 'inbox', unread: true, section: 'enquiries' }] : []),
    ...activity.slice(0, 4).map(a => ({ id: a.id, text: a.text, sub: fmtDateTime(a.at), icon: 'activity', unread: false, section: 'activity' })),
  ];
  const searchItems = [
    ...appointments.map(a => ({ label: `${a.ref} · ${a.patient}`, sub: `${a.department} — ${fmtDate(a.date)}`, icon: 'cal', section: 'appointments', q: a.ref, kind: 'appt' })),
    ...patients.map(p => ({ label: p.name, sub: `Patient · ${p.phone}`, icon: 'users', section: 'patients', q: p.name, kind: 'patient' })),
    ...allDoctors.slice(0, 132).map(d => ({ label: d.name, sub: d.department || d.specialty, icon: 'heart', section: 'doctors', q: d.name, kind: 'doctor' })),
    ...allDepartments.map(d => ({ label: d.name, sub: 'Department', icon: 'cross', section: 'departments', q: d.name, kind: 'dept' })),
  ];
  const onSearchJump = item => {
    if (item.kind === 'appt') setQ(item.q);
    if (item.kind === 'patient') setPatientQ(item.q);
    if (item.kind === 'doctor') { setDocQ(item.q); setDocDept('All'); setPg('doctors', 1); }
    if (item.kind === 'dept') setDeptQ(item.q);
  };

  return <DashShell
    role="Hospital Admin" userName="DHMC Operations" userSub="Administrator (demo)"
    groups={groups} section={section} onSection={go}
    title={section === 'overview' ? 'DHMC operations overview' : undefined}
    searchItems={searchItems} onSearchJump={onSearchJump} bellItems={bellItems}
    profileLinks={[
      { label: 'Website Settings', icon: 'gear', section: 'settings' },
      { label: 'Activity Log', icon: 'activity', section: 'activity' },
      { label: 'Patient Portal', icon: 'user', to: '/portal' },
      { label: 'View website', icon: 'home', to: '/' },
      { label: `Emergency ${HOSPITAL.phone}`, icon: 'phone', href: HOSPITAL.phoneHref },
    ]}>

    {section === 'overview' && <>
      <div className="db-kpis">
        <Kpi icon="cal" label="Appointments today" value={appointments.filter(a => a.date === today && a.status !== 'Cancelled').length}
          spark={series} sub="Last/next 7 days trend" />
        <Kpi icon="clock" tone="amber" label="Awaiting confirmation" value={counts[0].v}
          sub={counts[0].v ? 'Action needed' : 'Pipeline clear'} trend={counts[0].v ? undefined : '✓'} />
        <Kpi icon="video" tone="sky" label="Video consultations" value={appointments.filter(a => a.type === 'video' && a.status !== 'Cancelled').length}
          sub={`${appointments.filter(a => a.date >= today && a.date <= weekEnd && a.status !== 'Cancelled').length} visits in next 7 days`} />
        <Kpi icon="chat" label="Unread live-chat" value={unreadChats} sub={`${inbox.filter(m => !m.read).length} unread enquiries`} />
        <Kpi icon="heart" label="Consultants listed" value={allDoctors.length - hiddenDoctors.length} sub={`of ${allDoctors.length} total`} />
        <Kpi icon="cross" tone="sky" label="Departments public" value={allDepartments.length - hiddenDepts.length} sub={`of ${allDepartments.length} total`} />
        <Kpi icon="flask" tone="amber" label="New home-sampling" value={labRequests.filter(m => (m.status || 'new') === 'new').length}
          sub={`${labRequests.length} total requests`} />
        <Kpi icon="card" label="Paid invoices (demo)" value={invoices.filter(i => i.status.startsWith('Paid')).length}
          sub={rs(invoices.filter(i => i.status.startsWith('Paid')).reduce((a, i) => a + i.amount, 0))} />
      </div>
      <div className="db-cols">
        <Card title="Appointments by status" sub="Live pipeline across all departments"><BarChart data={counts} /></Card>
        <Card title="Visit mix" sub="Status share of all appointments"><Donut data={counts} centerLabel="appointments" /></Card>
      </div>
      <div className="db-cols db-cols-3">
        <Card title="Department load" sub="Active appointments by department">
          {deptLoad.length ? deptLoad.map(([name, v]) => (
            <div className="load-row" key={name}><span>{name}</span>
              <span className="load-bar"><i style={{ width: (v / deptLoad[0][1] * 100) + '%' }} /></span><b>{v}</b></div>))
            : <Empty icon="cross" title="No appointments yet" sub="Department load will appear here." />}
        </Card>
        <Card title="Quick actions" sub="Jump straight to work">
          <div className="db-stack">
            <button className="quick-action" onClick={() => { setStatusFilter('Requested'); go('appointments'); }}>
              <span className="qicon"><Icon name="check" /></span><span>Confirm pending requests<small>{counts[0].v} awaiting confirmation</small></span></button>
            <button className="quick-action" onClick={() => go('chat')}>
              <span className="qicon"><Icon name="chat" /></span><span>Open live chat inbox<small>{unreadChats} unread messages</small></span></button>
            <button className="quick-action" onClick={() => go('settings')}>
              <span className="qicon"><Icon name="bell" /></span><span>Publish announcement<small>{site.announcementOn ? 'Currently live on website' : 'Nothing published right now'}</small></span></button>
            <Link className="quick-action" to="/book"><span className="qicon"><Icon name="plus" /></span>
              <span>Book on behalf of patient<small>Opens the public booking flow</small></span></Link>
          </div>
        </Card>
        <Card title="Recent activity" sub="Latest changes across the demo"
          action={<button className="btn btn-ghost btn-sm" onClick={() => go('activity')}>View all</button>}>
          <ul className="activity-list">{activity.slice(0, 6).map(a =>
            <li key={a.id}>{a.text}<small>{fmtDateTime(a.at)}</small></li>)}
            {!activity.length && <li>No activity yet.</li>}</ul>
        </Card>
      </div>
    </>}

    {section === 'appointments' && <Card title="Appointment pipeline"
      sub="Confirm, reschedule, assign doctors or join video visits — patients see changes instantly" pad={false}>
      <div className="db-filters">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search reference, patient, department, doctor…" aria-label="Search appointments" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option>All</option>{STATUSES.map(st => <option key={st}>{st}</option>)}
        </select>
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} aria-label="Filter by visit type">
          <option value="All">All visit types</option><option value="in-person">In-person</option><option value="video">Video</option>
        </select>
        <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} aria-label="Filter by department">
          <option>All</option>{[...new Set(appointments.map(a => a.department))].map(d => <option key={d}>{d}</option>)}
        </select>
        <input type="date" value={dateFilter} onChange={e => setDateFilter(e.target.value)} aria-label="Filter by date" />
        <button className="btn btn-ghost btn-sm" onClick={() => setSortAsc(s => !s)} aria-label="Toggle date sort">
          Date {sortAsc ? '↑ oldest first' : '↓ newest first'}</button>
        {(q || statusFilter !== 'All' || typeFilter !== 'All' || deptFilter !== 'All' || dateFilter) &&
          <button className="btn btn-ghost btn-sm" onClick={() => { setQ(''); setStatusFilter('All'); setTypeFilter('All'); setDeptFilter('All'); setDateFilter(''); }}>Clear filters</button>}
      </div>
      <div className="db-table-wrap db-table-tall"><table>
        <thead><tr><th>Reference</th><th>Patient</th><th>Department / Doctor</th><th>Visit</th><th>Status &amp; actions</th></tr></thead>
        <tbody>{paginate(filteredAppts, 'appointments').map(a => <tr key={a.ref}>
          <td><button className="db-link" onClick={() => setDetailRef(a.ref)}>{a.ref}</button>
            {a.demo && <span className="badge grey" style={{ marginLeft: 7 }}>demo</span>}</td>
          <td className="db-nowrap">{a.patient}<br /><span style={{ color: 'var(--slate)' }}>{a.phone}</span></td>
          <td>{a.department}<br />{assignDoctor(a)}</td>
          <td className="db-nowrap">{fmtDate(a.date)}<br />{a.time}<br />
            <span className={`badge ${a.type === 'video' ? 'sky' : ''}`} style={{ marginTop: 5 }}>{a.type === 'video' ? 'Video' : 'In-person'}</span></td>
          <td><span className={statusBadge(a.status)} style={{ marginBottom: 8 }}>{a.status}</span>
            <div className="row-actions">{apptActions(a)}
              <button className="btn btn-ghost btn-sm" onClick={() => setDetailRef(a.ref)}>Details</button></div>
            {reschedForm(a)}</td></tr>)}
          {!filteredAppts.length && <tr><td colSpan="5">
            <Empty icon="cal" title="No appointments match" sub="Try clearing the search or filters." /></td></tr>}
        </tbody></table></div>
      <Pagination page={pg('appointments')} pages={Math.ceil(filteredAppts.length / PER.appointments)}
        onPage={v => setPg('appointments', v)} total={filteredAppts.length} perPage={PER.appointments} />
    </Card>}

    {section === 'patients' && <Card title="Patients" sub="Everyone with an appointment in this demo workspace" pad={false}>
      <div className="db-filters">
        <input value={patientQ} onChange={e => { setPatientQ(e.target.value); setPg('patients', 1); }}
          placeholder="Search patients by name or phone…" aria-label="Search patients" />
      </div>
      <div className="db-table-wrap db-table-tall"><table>
        <thead><tr><th>Patient</th><th>Phone</th><th>Appointments</th><th>Video visits</th><th>Latest visit</th><th aria-label="Actions" /></tr></thead>
        <tbody>{paginate(patients, 'patients').map(p => <tr key={p.key}>
          <td><span className="db-cell-user"><span className="db-avatar sm">{initials(p.name)}</span>
            <b>{p.name}</b>{p.demo && <span className="badge grey">demo</span>}</span></td>
          <td>{p.phone}</td><td>{p.visits}</td><td>{p.video}</td><td>{fmtDate(p.last)}</td>
          <td><span className="row-actions">
            <button className="btn btn-ghost btn-sm" onClick={() => setPatientKey(p.key)}>Profile</button>
            {p.phone && <a className="btn btn-ghost btn-sm" href={`tel:${p.phone.replace(/[^+\d]/g, '')}`}><Icon name="phone" size={14} /> Call</a>}
          </span></td></tr>)}
          {!patients.length && <tr><td colSpan="6"><Empty icon="users" title="No patients match" sub="Try a different name or phone." /></td></tr>}
        </tbody></table></div>
      <Pagination page={pg('patients')} pages={Math.ceil(patients.length / PER.patients)}
        onPage={v => setPg('patients', v)} total={patients.length} perPage={PER.patients} />
    </Card>}

    {section === 'doctors' && <Card title="Doctors"
      sub="Visibility and clinic timings reflect in the directory, search, booking slots and profiles immediately" pad={false}>
      <div className="db-filters">
        <input value={docQ} onChange={e => { setDocQ(e.target.value); setPg('doctors', 1); }} placeholder="Search consultants…" aria-label="Search consultants" />
        <select value={docDept} onChange={e => { setDocDept(e.target.value); setPg('doctors', 1); }} aria-label="Filter by department">
          <option>All</option>
          {[...new Set(allDoctors.map(d => d.department).filter(Boolean))].sort().map(d => <option key={d}>{d}</option>)}
        </select>
        <span className="db-filter-count">{filteredDoctors.length} consultant{filteredDoctors.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="db-table-wrap db-table-tall"><table>
        <thead><tr><th>Consultant</th><th>Department</th><th>Clinic timings</th><th>Public</th><th aria-label="Actions" /></tr></thead>
        <tbody>{paginate(filteredDoctors, 'doctors').map(d => <tr key={d.id}>
          <td><b>{d.name}</b><br /><small style={{ color: 'var(--slate)' }}>{d.specialty}</small></td>
          <td>{d.department}</td>
          <td><span className="row-actions">
            <input className="mini-input" style={{ minWidth: 190 }} aria-label={`Timings for ${d.name}`}
              value={timingDraft[d.id] ?? d.timings ?? ''} placeholder="e.g. Mon–Fri 05:00 pm – 08:00 pm"
              onChange={e => setTimingDraft({ ...timingDraft, [d.id]: e.target.value })} />
            <button className="btn btn-ghost btn-sm"
              onClick={() => { setDoctorTiming(d.id, (timingDraft[d.id] ?? d.timings ?? '').trim()); showToast(`Timings updated for ${d.name}`); }}>Save</button>
          </span></td>
          <td><span className={hiddenDoctors.includes(d.id) ? 'badge red' : 'badge'}>{hiddenDoctors.includes(d.id) ? 'Hidden' : 'Visible'}</span></td>
          <td><span className="row-actions">
            <Link className="btn btn-ghost btn-sm" to={`/doctors/${d.id}`}>Profile</Link>
            <button className="btn btn-ghost btn-sm" onClick={() => { toggleDoctor(d.id); showToast(hiddenDoctors.includes(d.id) ? `${d.name} is now public` : `${d.name} hidden from website`); }}>
              {hiddenDoctors.includes(d.id) ? 'Show' : 'Hide'}</button>
          </span></td></tr>)}
          {!filteredDoctors.length && <tr><td colSpan="5"><Empty icon="heart" title="No consultants match" sub="Try a different search or department." /></td></tr>}
        </tbody></table></div>
      <Pagination page={pg('doctors')} pages={Math.ceil(filteredDoctors.length / PER.doctors)}
        onPage={v => setPg('doctors', v)} total={filteredDoctors.length} perPage={PER.doctors} />
    </Card>}

    {section === 'departments' && <Card title="Departments"
      sub="Hidden departments disappear from the public site and mega-menu immediately" pad={false}>
      <div className="db-filters">
        <input value={deptQ} onChange={e => { setDeptQ(e.target.value); setPg('departments', 1); }} placeholder="Search departments…" aria-label="Search departments" />
        <span className="db-filter-count">{filteredDepts.length} department{filteredDepts.length !== 1 ? 's' : ''}</span>
      </div>
      <div className="db-table-wrap db-table-tall"><table>
        <thead><tr><th>Department</th><th>Consultants</th><th>Active appointments</th><th>Public</th><th aria-label="Actions" /></tr></thead>
        <tbody>{paginate(filteredDepts, 'departments').map(d => <tr key={d.slug}>
          <td><b>{d.name}</b></td>
          <td>{deptDoctorCount(d)}</td>
          <td>{appointments.filter(a => a.department === d.name && a.status !== 'Cancelled').length}</td>
          <td><span className={hiddenDepts.includes(d.slug) ? 'badge red' : 'badge'}>{hiddenDepts.includes(d.slug) ? 'Hidden' : 'Visible'}</span></td>
          <td><span className="row-actions">
            <Link className="btn btn-ghost btn-sm" to={`/departments/${d.slug}`}>View page</Link>
            <button className="btn btn-ghost btn-sm" onClick={() => { toggleDept(d.slug); showToast(hiddenDepts.includes(d.slug) ? `${d.name} is now public` : `${d.name} hidden from website`); }}>
              {hiddenDepts.includes(d.slug) ? 'Show' : 'Hide'}</button>
          </span></td></tr>)}
          {!filteredDepts.length && <tr><td colSpan="5"><Empty icon="cross" title="No departments match" sub="Try a different search." /></td></tr>}
        </tbody></table></div>
      <Pagination page={pg('departments')} pages={Math.ceil(filteredDepts.length / PER.departments)}
        onPage={v => setPg('departments', v)} total={filteredDepts.length} perPage={PER.departments} />
    </Card>}

    {section === 'lab' && <>
      <div className="db-kpis db-kpis-3">
        <Kpi icon="flask" tone="amber" label="New requests" value={labRequests.filter(m => (m.status || 'new') === 'new').length} sub="Awaiting booking" />
        <Kpi icon="cal" label="Booked collections" value={labRequests.filter(m => m.status === 'booked').length} sub="Visit scheduled" />
        <Kpi icon="check" tone="sky" label="Completed" value={labRequests.filter(m => m.status === 'completed').length} sub="Reports in patient portal" />
      </div>
      <Card title="Lab & home-sampling requests" sub="From the Lab Packages page · Home sampling line: 0316 4633 637"
        action={<div className="db-tabs">
          {[['all', 'All'], ['new', 'New'], ['booked', 'Booked'], ['completed', 'Completed']].map(([id, label]) =>
            <button key={id} className={labFilter === id ? 'on' : ''} onClick={() => setLabFilter(id)}>{label}</button>)}
        </div>}>
        <div className="db-stack">
          {labRequests.filter(m => labFilter === 'all' || (m.status || 'new') === labFilter).map(m => {
            const st = m.status || 'new';
            return <article className="db-appt" key={m.id}>
              <div className="db-appt-main">
                <div className="db-appt-icon"><Icon name="flask" size={20} /></div>
                <div className="db-appt-body">
                  <b>{m.from}</b>
                  {m.package && <span className="badge">{m.package}</span>}
                  {m.demo && <span className="badge grey">demo</span>}
                  <p>{m.text}</p>
                </div>
                <span className={statusBadge(st)}>{statusLabel(st)}</span>
              </div>
              <div className="timeline">{['new', 'booked', 'completed'].map(s =>
                <span key={s} className={['new', 'booked', 'completed'].indexOf(st) >= ['new', 'booked', 'completed'].indexOf(s) ? 'done' : ''}>{statusLabel(s)}</span>)}</div>
              <div className="row-actions" style={{ marginTop: 14 }}>
                {st === 'new' && <button className="btn btn-pine btn-sm"
                  onClick={() => { setMessageStatus(m.id, 'booked'); showToast('Home-sampling booked — patient notified'); }}>
                  <Icon name="cal" size={15} /> Mark booked</button>}
                {st === 'booked' && <button className="btn btn-pine btn-sm"
                  onClick={() => { setMessageStatus(m.id, 'completed'); showToast('Sampling completed — patient notified'); }}>
                  <Icon name="check" size={15} /> Mark completed</button>}
                {st === 'completed' && <button className="btn btn-ghost btn-sm"
                  onClick={() => { setMessageStatus(m.id, 'booked'); showToast('Reopened as booked'); }}>Reopen</button>}
                {m.phone && <a className="btn btn-ghost btn-sm" href={`tel:${m.phone.replace(/[^+\d]/g, '')}`}>
                  <Icon name="phone" size={14} /> Call patient</a>}
              </div>
            </article>;
          })}
          {!labRequests.filter(m => labFilter === 'all' || (m.status || 'new') === labFilter).length &&
            <Empty icon="flask" title="No requests in this stage"
              sub="Home-sampling requests arrive from the Lab Packages page."
              action={<Link className="btn btn-ghost btn-sm" to="/lab-packages">Open Lab Packages</Link>} />}
        </div>
      </Card>
    </>}

    {section === 'chat' && <Card title="Live chat inbox"
      sub="Replies appear instantly in the chat widget and patient portal" pad={false}>
      <div className="admin-chat db-admin-chat">
        <div className="thread-list" role="list" aria-label="Chat conversations">
          {chatThreads.map(t => <button key={t.id} className={`thread-item ${thread?.id === t.id ? 'on' : ''}`} onClick={() => setThreadId(t.id)}>
            <span className="db-cell-user"><span className="db-avatar sm">{initials(t.name)}</span>
              <span><b>{t.name}</b><small>{t.messages[t.messages.length - 1]?.text || 'New conversation'}</small></span></span>
            {(t.unreadTeam || 0) > 0 && <span className="fab-badge static">{t.unreadTeam}</span>}
          </button>)}
          {!chatThreads.length && <Empty icon="chat" title="No conversations yet" sub="Visitors start live chat from the website chat button." />}
        </div>
        {thread && <div className="thread-box">
          <div className="thread-head"><span className="online-dot" /><b>{thread.name}</b>
            <small>{thread.phone || 'Live chat visitor'}</small>
            {thread.phone && <a className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto' }}
              href={`tel:${thread.phone.replace(/[^+\d]/g, '')}`}><Icon name="phone" size={14} /> Call</a>}</div>
          <div className="chat-body thread-body" ref={chatRef}>
            {thread.messages.map((m, i) => <div key={i} className={`msg ${m.from === 'team' ? 'me' : ''}`}>{m.text}</div>)}
            {!thread.messages.length && <div className="msg">No messages yet in this conversation.</div>}
          </div>
          <form className="chat-foot" onSubmit={e => {
            e.preventDefault(); if (!chatText.trim()) return;
            sendChat(thread.id, 'team', chatText.trim()); setChatText(''); showToast('Reply sent to patient');
          }}>
            <input value={chatText} onChange={e => setChatText(e.target.value)} placeholder={`Reply to ${thread.name}…`} aria-label="Reply to patient" />
            <button className="btn btn-pine btn-sm" type="submit"><Icon name="send" size={15} /> Reply</button>
          </form>
        </div>}
      </div>
    </Card>}

    {section === 'enquiries' && <Card title="Website enquiries" sub="Contact-form messages — replies notify the patient portal"
      action={<div className="db-tabs">
        {[['all', 'All'], ['unread', 'Unread'], ['replied', 'Replied']].map(([id, label]) =>
          <button key={id} className={enquiryFilter === id ? 'on' : ''} onClick={() => setEnquiryFilter(id)}>{label}</button>)}
      </div>}>
      <div className="db-stack">
        {inbox.filter(m => enquiryFilter === 'all' || (enquiryFilter === 'unread' ? !m.read : !!m.reply)).map(m =>
          <article className="db-appt" key={m.id} style={{ opacity: m.read && !m.reply ? .78 : 1 }}>
            <div className="db-appt-main">
              <div className="db-appt-icon"><Icon name="inbox" size={20} /></div>
              <div className="db-appt-body"><b>{m.from}</b>
                {!m.read && <span className="badge gold">new</span>}
                {m.demo && <span className="badge grey">demo</span>}
                <p>{m.text}</p></div>
              {m.reply && <span className="badge">Replied</span>}
            </div>
            {m.reply && <p className="reply-shown" style={{ marginTop: 12 }}><b>Your reply:</b> {m.reply}</p>}
            <form className="row-actions" style={{ marginTop: 12 }} onSubmit={e => {
              e.preventDefault(); const t = (replyDraft[m.id] || '').trim(); if (!t) return;
              replyMessage(m.id, t); setReplyDraft({ ...replyDraft, [m.id]: '' }); showToast('Reply sent to patient');
            }}>
              <input className="mini-input" style={{ flex: 1, minWidth: 200 }} placeholder="Write a reply…" aria-label={`Reply to ${m.from}`}
                value={replyDraft[m.id] || ''} onChange={e => setReplyDraft({ ...replyDraft, [m.id]: e.target.value })} />
              <button className="btn btn-pine btn-sm" type="submit"><Icon name="send" size={14} /> Send reply</button>
              {!m.read && <button className="btn btn-ghost btn-sm" type="button" onClick={() => markRead(m.id)}>Mark read</button>}
            </form>
          </article>)}
        {!inbox.filter(m => enquiryFilter === 'all' || (enquiryFilter === 'unread' ? !m.read : !!m.reply)).length &&
          <Empty icon="inbox" title="Nothing here" sub="Website enquiries from the Contact page appear in this list." />}
      </div>
    </Card>}

    {section === 'billing' && <>
      <div className="db-kpis db-kpis-3">
        <Kpi icon="check" label="Paid invoices (demo)" value={invoices.filter(i => i.status.startsWith('Paid')).length}
          sub={rs(invoices.filter(i => i.status.startsWith('Paid')).reduce((a, i) => a + i.amount, 0))} />
        <Kpi icon="clock" tone="amber" label="Pending confirmation" value={invoices.filter(i => i.status === 'Pending').length}
          sub={rs(invoices.filter(i => i.status === 'Pending').reduce((a, i) => a + i.amount, 0)) + ' estimated'} />
        <Kpi icon="video" tone="sky" label="Video consultation invoices" value={invoices.filter(i => i.appt.type === 'video').length} sub="Telehealth billing" />
      </div>
      <Card title="Billing overview" sub="Demo amounts — charges are confirmed at the hospital billing desk" pad={false}>
        <div className="db-table-wrap db-table-tall"><table>
          <thead><tr><th>Invoice</th><th>Patient</th><th>Service</th><th>Date</th><th>Amount (demo)</th><th>Status</th><th aria-label="Actions" /></tr></thead>
          <tbody>{invoices.map(inv => <tr key={inv.ref}>
            <td><b>{inv.ref}</b>{inv.appt.demo && <span className="badge grey" style={{ marginLeft: 7 }}>demo</span>}</td>
            <td>{inv.appt.patient}</td><td>{inv.service}</td><td>{fmtDate(inv.appt.date)}</td>
            <td><b>{rs(inv.amount)}</b></td>
            <td><span className={inv.status.startsWith('Paid') ? 'badge' : 'badge gold'}>{inv.status}</span></td>
            <td><button className="btn btn-ghost btn-sm" onClick={() => downloadText(`${inv.ref}.txt`, [
              'Doctors Hospital & Medical Centre', `Invoice ${inv.ref} (demo)`, inv.service,
              `Patient: ${inv.appt.patient}`, `Date: ${inv.appt.date}`, `Amount: ${rs(inv.amount)} (demo estimate)`,
              `Status: ${inv.status}`, `Queries: ${HOSPITAL.phone}`])}>
              <Icon name="download" size={15} /> Invoice</button></td></tr>)}
            {!invoices.length && <tr><td colSpan="7"><Empty icon="card" title="No invoices yet" sub="Invoices appear with appointments." /></td></tr>}
          </tbody></table></div>
      </Card>
    </>}

    {section === 'settings' && <div className="db-cols">
      <Card title="Website settings" sub="Changes publish to the public website immediately">
        <form onSubmit={e => {
          e.preventDefault(); saveSite(siteForm);
          showToast(siteForm.announcementOn ? 'Announcement published on the website' : 'Website settings saved');
        }}>
          <label className="db-check">
            <input type="checkbox" checked={!!siteForm.announcementOn}
              onChange={e => setSiteForm({ ...siteForm, announcementOn: e.target.checked })} />
            Show announcement bar at the top of the public website
          </label>
          <div className="field"><label>Announcement text</label>
            <textarea rows="3" value={siteForm.announcement || ''}
              onChange={e => setSiteForm({ ...siteForm, announcement: e.target.value })}
              placeholder="e.g. Free health screening camp this Sunday…" /></div>
          {siteForm.announcementOn && siteForm.announcement &&
            <div className="announce preview" style={{ marginBottom: 18 }}><Icon name="bell" size={16} /> {siteForm.announcement}</div>}
          <label className="db-check">
            <input type="checkbox" checked={siteForm.emergencyOn !== false}
              onChange={e => setSiteForm({ ...siteForm, emergencyOn: e.target.checked })} />
            Show emergency line in the website top bar
          </label>
          <div className="field"><label>Emergency display text</label>
            <input value={siteForm.emergencyText || ''} disabled={siteForm.emergencyOn === false}
              onChange={e => setSiteForm({ ...siteForm, emergencyText: e.target.value })}
              placeholder="24/7 Emergency 042 111 223 377" /></div>
          <div className="row-actions">
            <button className="btn btn-pine" type="submit">Save &amp; publish</button>
            <Link className="btn btn-ghost" to="/">Preview website</Link>
          </div>
        </form>
      </Card>
      <Card title="Currently live" sub="What visitors see right now">
        <dl className="db-dl">
          <div><dt>Announcement</dt><dd>{site.announcementOn ? 'Published' : 'Hidden'}</dd></div>
          <div><dt>Announcement text</dt><dd>{site.announcement || '—'}</dd></div>
          <div><dt>Emergency display</dt><dd>{site.emergencyOn !== false ? (site.emergencyText || `24/7 Emergency ${HOSPITAL.phone}`) : 'Hidden'}</dd></div>
          <div><dt>Departments public</dt><dd>{allDepartments.length - hiddenDepts.length} of {allDepartments.length}</dd></div>
          <div><dt>Doctors public</dt><dd>{allDoctors.length - hiddenDoctors.length} of {allDoctors.length}</dd></div>
        </dl>
        <div className="row-actions" style={{ marginTop: 16 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => go('departments')}>Manage departments</button>
          <button className="btn btn-ghost btn-sm" onClick={() => go('doctors')}>Manage doctors</button>
        </div>
      </Card>
    </div>}

    {section === 'activity' && <Card title="Activity log" sub="Every change made in this demo workspace" pad={false}>
      <div className="db-filters">
        <input value={activityQ} onChange={e => setActivityQ(e.target.value)} placeholder="Search activity…" aria-label="Search activity" />
        <span className="db-filter-count">{activity.filter(a => a.text.toLowerCase().includes(activityQ.toLowerCase())).length} entries</span>
      </div>
      <div style={{ padding: '6px 22px 18px' }}>
        <ul className="activity-list">
          {activity.filter(a => a.text.toLowerCase().includes(activityQ.toLowerCase())).map(a =>
            <li key={a.id}>{a.text}<small>{fmtDateTime(a.at)}</small></li>)}
          {!activity.filter(a => a.text.toLowerCase().includes(activityQ.toLowerCase())).length &&
            <li>No activity matches.</li>}
        </ul>
      </div>
    </Card>}

    {detail && <Drawer title={`Appointment ${detail.ref}`}
      sub={`${detail.department} · ${detail.type === 'video' ? 'Video consultation' : 'In-person visit'}`}
      onClose={() => setDetailRef(null)}>
      <div className="row-actions" style={{ marginBottom: 16 }}>
        <span className={statusBadge(detail.status)}>{detail.status}</span>
        <span className={`badge ${detail.type === 'video' ? 'sky' : ''}`}>{detail.type === 'video' ? 'Video' : 'In-person'}</span>
        {detail.demo && <span className="badge grey">demo</span>}
      </div>
      <dl className="db-dl">
        <div><dt>Patient</dt><dd>{detail.patient}</dd></div>
        <div><dt>Phone</dt><dd>{detail.phone}</dd></div>
        <div><dt>Department</dt><dd>{detail.department}</dd></div>
        <div><dt>Date &amp; time</dt><dd>{fmtDate(detail.date)} · {detail.time}</dd></div>
        <div><dt>Reference</dt><dd>{detail.ref}</dd></div>
      </dl>
      <div className="field" style={{ marginTop: 18 }}><label>Assigned doctor</label>{assignDoctor(detail)}</div>
      <div className="row-actions" style={{ marginTop: 6 }}>
        {apptActions(detail)}
        {detail.phone && <a className="btn btn-ghost btn-sm" href={`tel:${detail.phone.replace(/[^+\d]/g, '')}`}>
          <Icon name="phone" size={14} /> Call patient</a>}
      </div>
      {reschedForm(detail)}
    </Drawer>}

    {patientDetail && <Drawer title={patientDetail.name}
      sub={`${patientDetail.phone} · ${patientDetail.visits} appointment${patientDetail.visits !== 1 ? 's' : ''}`}
      onClose={() => setPatientKey(null)}>
      <dl className="db-dl" style={{ marginBottom: 18 }}>
        <div><dt>Phone</dt><dd>{patientDetail.phone}</dd></div>
        <div><dt>Total appointments</dt><dd>{patientDetail.visits}</dd></div>
        <div><dt>Video visits</dt><dd>{patientDetail.video}</dd></div>
        <div><dt>Latest visit</dt><dd>{fmtDate(patientDetail.last)}</dd></div>
      </dl>
      <h4 style={{ margin: '0 0 12px', color: 'var(--green-deep)' }}>Appointment history</h4>
      <div className="db-stack">
        {[...patientDetail.list].sort((a, b) => b.date.localeCompare(a.date)).map(a =>
          <article className="db-appt" key={a.ref}>
            <div className="db-appt-main">
              <div className="db-appt-icon"><Icon name={a.type === 'video' ? 'video' : 'cal'} size={18} /></div>
              <div className="db-appt-body"><b>{a.department}</b>
                <p>{a.doctor} · {fmtDate(a.date)} {a.time} · {a.ref}</p></div>
              <span className={statusBadge(a.status)}>{a.status}</span>
            </div>
          </article>)}
      </div>
      <div className="row-actions" style={{ marginTop: 18 }}>
        <Link className="btn btn-gold btn-sm" to="/book"><Icon name="plus" size={15} /> Book for patient</Link>
        {patientDetail.phone && <a className="btn btn-ghost btn-sm" href={`tel:${patientDetail.phone.replace(/[^+\d]/g, '')}`}>
          <Icon name="phone" size={14} /> Call patient</a>}
      </div>
    </Drawer>}
  </DashShell>;
}
