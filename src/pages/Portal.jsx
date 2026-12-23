import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { FAQS, HOSPITAL, LAB_PACKAGES } from '../data';
import { FaqList, Icon } from '../components';
import { useStore } from '../store';
import {
  Card, DashShell, Empty, Kpi, Modal, demoAmount, downloadText, fmtDate, fmtDateTime,
  rs, statusBadge, statusLabel, useSection,
} from '../dashboard';

/* Patient portal — full dashboard app (v6). Sections in ?s=… */
const SECTIONS = ['overview', 'visits', 'video', 'reports', 'records', 'billing', 'messages', 'notifications', 'profile', 'help'];
const TIMES = ['09:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '07:00 PM'];

export default function Portal() {
  const store = useStore();
  const { appointments, messages, settings, saveSettings, setStatus, reschedule, showToast,
    chatThreads, sendChat, markThreadRead, notifications, markNotificationsRead, markNotificationRead, allDoctors } = store;
  const [section, go] = useSection(SECTIONS);
  const [visitTab, setVisitTab] = useState('upcoming');
  const [videoTab, setVideoTab] = useState('upcoming');
  const [form, setForm] = useState(settings);
  const [familyForm, setFamilyForm] = useState({ name: '', relation: 'Spouse', phone: '' });
  const [resched, setResched] = useState(null); const [rDate, setRDate] = useState(''); const [rTime, setRTime] = useState(TIMES[1]);
  const [chatText, setChatText] = useState('');
  const [reportView, setReportView] = useState(null);
  const chatRef = useRef(null);
  const today = new Date().toISOString().slice(0, 10);

  const upcoming = useMemo(() => appointments
    .filter(a => a.date >= today && a.status !== 'Cancelled' && a.status !== 'Completed')
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)), [appointments, today]);
  const past = useMemo(() => appointments
    .filter(a => !(a.date >= today && a.status !== 'Cancelled' && a.status !== 'Completed'))
    .sort((a, b) => b.date.localeCompare(a.date)), [appointments, today]);
  const next = upcoming[0];
  const nextVideo = upcoming.find(a => a.type === 'video');
  const unreadNotifs = notifications.filter(n => !n.read).length;
  const thread = chatThreads.find(t => t.id === 'thread-demo') || chatThreads[0];
  const unreadChat = thread?.unreadPatient || 0;
  const labRequests = messages.filter(m => m.kind === 'home-sampling');
  const completed = appointments.filter(a => a.status === 'Completed');
  const invoices = appointments.filter(a => a.status !== 'Cancelled').map(a => ({
    ref: 'INV-' + a.ref.replace('DHMC-', ''), appt: a,
    service: `${a.department} — ${a.type === 'video' ? 'video consultation' : 'consultant visit'}`,
    amount: demoAmount(a.ref), status: a.status === 'Completed' ? 'Paid (demo)' : 'Pending',
  }));
  const reports = LAB_PACKAGES.slice(0, 5).map((p, i) => ({
    id: 'rep-' + i, name: p.name, tests: p.tests,
    status: i < 3 ? 'Ready' : 'Pending',
    date: new Date(Date.now() - (i + 2) * 864e5).toISOString().slice(0, 10),
  }));

  useEffect(() => { setForm(settings); }, [settings.name, settings.phone, settings.email]); // eslint-disable-line
  useEffect(() => { chatRef.current?.scrollTo({ top: 99999 }); }, [section, thread?.messages.length]);
  useEffect(() => { if (section === 'messages' && thread) markThreadRead(thread.id, 'patient'); }, [section, thread?.messages.length]); // eslint-disable-line

  const bookAgain = a => {
    const doc = allDoctors.find(d => d.name === a.doctor);
    return `/book?${doc ? `doctor=${doc.id}&` : ''}type=${a.type || 'in-person'}`;
  };
  const timeline = a => ['Requested', 'Scheduled', 'Completed'].map(st => {
    const order = { Requested: 0, Scheduled: 1, Completed: 2, Cancelled: -1 };
    return <span key={st} className={order[a.status] >= order[st] ? 'done' : ''}>{st}</span>;
  });
  const downloadReport = r => downloadText(`DHMC-report-${r.name.replace(/\W+/g, '-')}.txt`, [
    'Doctors Hospital & Medical Centre', `Lab report (demo) — ${r.name}`, `Patient: ${settings.name}`,
    `Date: ${r.date}`, `Status: ${r.status}`, '', 'Tests included:', ...r.tests.map(t => `- ${t}`),
    '', 'This is a demo file. Real reports connect to the hospital laboratory system.', `Queries: ${HOSPITAL.phone}`]);
  const downloadSummary = a => downloadText(`DHMC-summary-${a.ref}.txt`, [
    'Doctors Hospital & Medical Centre', `Consultation summary — ${a.department}`, `Doctor: ${a.doctor}`,
    `Patient: ${a.patient}`, `Date: ${a.date} ${a.time}`, `Type: ${a.type === 'video' ? 'Video consultation' : 'In-person'}`,
    'Demo file — real prescriptions sync from the hospital system.', `Queries: ${HOSPITAL.phone}`]);
  const openAiChat = () => window.dispatchEvent(new CustomEvent('dhmc:open-chat', { detail: { tab: 'ai' } }));

  const apptCard = a => (
    <article className="db-appt" key={a.ref}>
      <div className="db-appt-main">
        <div className="db-appt-icon"><Icon name={a.type === 'video' ? 'video' : 'cal'} size={20} /></div>
        <div className="db-appt-body">
          <b>{a.department}</b>
          <span className={`badge ${a.type === 'video' ? 'sky' : ''}`}>{a.type === 'video' ? 'Video consultation' : 'In-person'}</span>
          {a.demo && <span className="badge grey">demo</span>}
          <p>{a.doctor} · {fmtDate(a.date)} at {a.time} · Ref {a.ref}</p>
        </div>
        <span className={statusBadge(a.status)}>{a.status}</span>
      </div>
      {a.status !== 'Cancelled' && <div className="timeline">{timeline(a)}</div>}
      {resched === a.ref ? (
        <form className="db-resched" onSubmit={e => {
          e.preventDefault(); if (!rDate) return;
          reschedule(a.ref, rDate, rTime); setResched(null); showToast('Reschedule requested — hospital will confirm');
        }}>
          <div className="field"><label>New date</label>
            <input type="date" min={today} value={rDate} onChange={e => setRDate(e.target.value)} required /></div>
          <div className="field"><label>Preferred time</label>
            <select value={rTime} onChange={e => setRTime(e.target.value)}>{TIMES.map(t => <option key={t}>{t}</option>)}</select></div>
          <button className="btn btn-pine btn-sm" type="submit">Request reschedule</button>
          <button className="btn btn-ghost btn-sm" type="button" onClick={() => setResched(null)}>Keep original</button>
        </form>
      ) : (
        <div className="row-actions" style={{ marginTop: 14 }}>
          {a.type === 'video' && a.status !== 'Cancelled' && a.status !== 'Completed' &&
            <Link className="btn btn-gold btn-sm" to={`/video/${a.ref}`}><Icon name="video" size={16} /> Join video call</Link>}
          {a.status !== 'Cancelled' && a.status !== 'Completed' && <>
            <button className="btn btn-ghost btn-sm" onClick={() => { setResched(a.ref); setRDate(a.date); setRTime(TIMES.includes(a.time) ? a.time : TIMES[1]); }}>Reschedule</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setStatus(a.ref, 'Cancelled'); showToast('Visit cancelled'); }}>Cancel visit</button>
          </>}
          {(a.status === 'Completed' || a.status === 'Cancelled') &&
            <Link className="btn btn-ghost btn-sm" to={bookAgain(a)}><Icon name="cal" size={15} /> Book again</Link>}
          {a.status === 'Completed' &&
            <button className="btn btn-ghost btn-sm" onClick={() => downloadSummary(a)}><Icon name="download" size={15} /> Summary</button>}
        </div>
      )}
    </article>
  );

  const groups = [
    { label: 'Main', items: [
      { id: 'overview', label: 'Overview', icon: 'grid' },
      { id: 'visits', label: 'My Appointments', icon: 'cal', badge: upcoming.length },
      { id: 'video', label: 'Video Consultations', icon: 'video', badge: upcoming.filter(a => a.type === 'video').length },
    ] },
    { label: 'Health records', items: [
      { id: 'reports', label: 'Lab Reports', icon: 'flask', badge: reports.filter(r => r.status === 'Ready').length },
      { id: 'records', label: 'Prescriptions & Records', icon: 'doc' },
      { id: 'billing', label: 'Billing & Invoices', icon: 'card' },
    ] },
    { label: 'Communication', items: [
      { id: 'messages', label: 'Messages', icon: 'chat', badge: unreadChat },
      { id: 'notifications', label: 'Notifications', icon: 'bell', badge: unreadNotifs },
    ] },
    { label: 'Account', items: [
      { id: 'profile', label: 'Profile & Settings', icon: 'user' },
      { id: 'help', label: 'Help & FAQs', icon: 'help' },
    ] },
  ];
  const searchItems = [
    ...appointments.map(a => ({ label: `${a.department} · ${a.ref}`, sub: `${a.doctor} — ${fmtDate(a.date)}`, icon: 'cal', section: a.type === 'video' ? 'video' : 'visits' })),
    ...reports.map(r => ({ label: r.name, sub: `Lab report — ${r.status}`, icon: 'flask', section: 'reports' })),
    ...invoices.map(i => ({ label: i.ref, sub: i.service, icon: 'card', section: 'billing' })),
  ];
  const bellItems = notifications.map(n => ({
    id: n.id, text: n.text, sub: fmtDateTime(n.at), unread: !n.read,
    icon: n.kind === 'appointment' ? 'cal' : n.kind === 'lab' ? 'flask' : n.kind === 'message' ? 'chat' : 'bell',
    section: 'notifications', onClick: () => markNotificationRead(n.id),
  }));

  return <DashShell
    role="Patient Portal" userName={settings.name} userSub="Patient account"
    groups={groups} section={section} onSection={go}
    title={section === 'overview' ? `Assalam-o-Alaikum, ${settings.name.split(' ')[0]}` : undefined}
    searchItems={searchItems} bellItems={bellItems}
    bellAction={unreadNotifs ? { label: 'Mark all read', onClick: markNotificationsRead } : null}
    profileLinks={[
      { label: 'Profile & Settings', icon: 'user', section: 'profile' },
      { label: 'My Appointments', icon: 'cal', section: 'visits' },
      { label: 'View website', icon: 'home', to: '/' },
      { label: 'Book appointment', icon: 'plus', to: '/book' },
      { label: `Emergency ${HOSPITAL.phone}`, icon: 'phone', href: HOSPITAL.phoneHref },
    ]}>

    {section === 'overview' && <>
      {next ? <section className="db-hero">
        <div>
          <span className="db-hero-eyebrow">Next appointment</span>
          <h2>{next.department}</h2>
          <p>{next.doctor} · {fmtDate(next.date)} at {next.time} · {next.type === 'video' ? 'Video consultation' : 'In-person visit'} · Ref {next.ref}</p>
          <div className="row-actions" style={{ marginTop: 18 }}>
            {next.type === 'video'
              ? <Link className="btn btn-white" to={`/video/${next.ref}`}><Icon name="video" size={17} /> Join video call</Link>
              : <Link className="btn btn-white" to="/contact"><Icon name="pin" size={17} /> Directions to DHMC</Link>}
            <button className="btn db-btn-outline-light" onClick={() => go('visits')}>Manage appointments</button>
          </div>
        </div>
        <div className="db-hero-side">
          <span className={statusBadge(next.status)}>{next.status}</span>
          <b>{fmtDate(next.date)}</b><small>{next.time}</small>
        </div>
      </section> : <Card><Empty icon="cal" title="No upcoming appointments"
        sub="Book an in-person or video visit and it will appear here."
        action={<Link className="btn btn-gold btn-sm" to="/book">Book a visit</Link>} /></Card>}

      <div className="db-kpis">
        <Kpi icon="cal" label="Upcoming appointments" value={upcoming.length} sub={next ? `Next ${fmtDate(next.date)}` : 'None scheduled'} />
        <Kpi icon="video" tone="sky" label="Video consultations" value={upcoming.filter(a => a.type === 'video').length}
          sub={nextVideo ? `Next ${fmtDate(nextVideo.date)}` : 'Book from home'} />
        <Kpi icon="flask" tone="amber" label="Lab reports ready" value={reports.filter(r => r.status === 'Ready').length} sub={`${labRequests.length} home-sampling request${labRequests.length !== 1 ? 's' : ''}`} />
        <Kpi icon="bell" label="Unread notifications" value={unreadNotifs} sub={unreadChat ? `${unreadChat} unread message${unreadChat !== 1 ? 's' : ''}` : unreadNotifs ? 'Tap Notifications to review' : 'All caught up'} />
      </div>

      <div className="db-cols">
        <Card title="Quick actions" sub="Most-used patient services">
          <div className="quick-grid db-quick">
            <Link className="quick-action" to="/book"><span className="qicon"><Icon name="cal" /></span><span>Book appointment<small>In-person or video consultation</small></span></Link>
            <Link className="quick-action" to="/book?type=video"><span className="qicon"><Icon name="video" /></span><span>Video consultation<small>Talk to a consultant from home</small></span></Link>
            <Link className="quick-action" to="/lab-packages"><span className="qicon"><Icon name="flask" /></span><span>Lab &amp; home sampling<small>Screening panels for the family</small></span></Link>
            <button className="quick-action" onClick={() => go('messages')}><span className="qicon"><Icon name="chat" /></span><span>Message hospital team<small>Live chat replies appear here</small></span></button>
            <button className="quick-action" onClick={() => go('reports')}><span className="qicon"><Icon name="doc" /></span><span>My lab reports<small>View and download reports</small></span></button>
            <a className="quick-action" href={HOSPITAL.phoneHref}><span className="qicon"><Icon name="phone" /></span><span>24/7 Emergency<small>{HOSPITAL.phone}</small></span></a>
          </div>
        </Card>
        <Card title="Health summary" sub="Demo profile snapshot"
          action={<button className="btn btn-ghost btn-sm" onClick={() => go('profile')}>Edit</button>}>
          <dl className="db-dl">
            <div><dt>Patient</dt><dd>{settings.name}</dd></div>
            <div><dt>Blood group</dt><dd>{settings.bloodGroup || '—'}</dd></div>
            <div><dt>Mobile</dt><dd>{settings.phone}</dd></div>
            <div><dt>Email</dt><dd>{settings.email}</dd></div>
            <div><dt>Completed visits</dt><dd>{completed.length}</dd></div>
            <div><dt>Family members</dt><dd>{(settings.family || []).length}</dd></div>
            <div><dt>Reminders</dt><dd>{settings.reminders ? 'On' : 'Off'}</dd></div>
          </dl>
          {notifications[0] && <div className="db-note"><Icon name="bell" size={16} /> {notifications[0].text}</div>}
        </Card>
      </div>
    </>}

    {section === 'visits' && <>
      <div className="db-toolbar">
        <div className="db-tabs" role="tablist" aria-label="Appointment filter">
          <button role="tab" aria-selected={visitTab === 'upcoming'} className={visitTab === 'upcoming' ? 'on' : ''} onClick={() => setVisitTab('upcoming')}>Upcoming ({upcoming.length})</button>
          <button role="tab" aria-selected={visitTab === 'past'} className={visitTab === 'past' ? 'on' : ''} onClick={() => setVisitTab('past')}>Past &amp; cancelled ({past.length})</button>
        </div>
        <span className="row-actions">
          <Link className="btn btn-ghost btn-sm" to="/book?type=video"><Icon name="video" size={16} /> Book video visit</Link>
          <Link className="btn btn-gold btn-sm" to="/book"><Icon name="plus" size={16} /> Book new visit</Link>
        </span>
      </div>
      <div className="db-stack">
        {(visitTab === 'upcoming' ? upcoming : past).map(apptCard)}
        {(visitTab === 'upcoming' ? upcoming : past).length === 0 &&
          <Card><Empty icon="cal" title={visitTab === 'upcoming' ? 'No upcoming appointments' : 'No past appointments'}
            sub="Appointments you request on this website appear here and in the hospital admin."
            action={<Link className="btn btn-gold btn-sm" to="/book">Book a visit</Link>} /></Card>}
      </div>
    </>}

    {section === 'video' && <>
      <div className="db-toolbar">
        <div className="db-tabs" role="tablist" aria-label="Video consultation filter">
          <button role="tab" aria-selected={videoTab === 'upcoming'} className={videoTab === 'upcoming' ? 'on' : ''} onClick={() => setVideoTab('upcoming')}>Upcoming ({upcoming.filter(a => a.type === 'video').length})</button>
          <button role="tab" aria-selected={videoTab === 'past'} className={videoTab === 'past' ? 'on' : ''} onClick={() => setVideoTab('past')}>Past ({past.filter(a => a.type === 'video').length})</button>
        </div>
        <Link className="btn btn-gold btn-sm" to="/book?type=video"><Icon name="video" size={16} /> Book video consultation</Link>
      </div>
      <div className="notice" style={{ marginBottom: 18 }}>Demo telehealth — the consultant side is simulated and your camera (if allowed) stays on this device. Join a few minutes before your slot.</div>
      <div className="db-stack">
        {(videoTab === 'upcoming' ? upcoming : past).filter(a => a.type === 'video').map(apptCard)}
        {(videoTab === 'upcoming' ? upcoming : past).filter(a => a.type === 'video').length === 0 &&
          <Card><Empty icon="video" title="No video consultations here yet"
            sub="Book a video visit to consult a DHMC specialist from home."
            action={<Link className="btn btn-gold btn-sm" to="/book?type=video">Book video visit</Link>} /></Card>}
      </div>
    </>}

    {section === 'reports' && <>
      <div className="db-kpis db-kpis-3">
        <Kpi icon="flask" label="Reports ready" value={reports.filter(r => r.status === 'Ready').length} sub="Downloadable now (demo)" />
        <Kpi icon="clock" tone="amber" label="Reports pending" value={reports.filter(r => r.status === 'Pending').length} sub="Lab is processing" />
        <Kpi icon="home" tone="sky" label="Home-sampling requests" value={labRequests.length}
          sub={labRequests[0] ? `Latest: ${statusLabel(labRequests[0].status || 'new')}` : 'Book from Lab Packages'} />
      </div>
      <Card title="Lab reports" sub="Demo reports — real results connect to the hospital laboratory system"
        action={<Link className="btn btn-ghost btn-sm" to="/lab-packages">Lab packages</Link>} pad={false}>
        <div className="db-table-wrap"><table>
          <thead><tr><th>Report</th><th>Date</th><th>Tests</th><th>Status</th><th aria-label="Actions" /></tr></thead>
          <tbody>{reports.map(r => <tr key={r.id}>
            <td><b>{r.name}</b><span className="badge grey" style={{ marginLeft: 7 }}>demo</span></td>
            <td>{fmtDate(r.date)}</td><td>{r.tests.length} tests</td>
            <td><span className={statusBadge(r.status)}>{r.status}</span></td>
            <td><span className="row-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => setReportView(r)}><Icon name="eye" size={15} /> View</button>
              <button className="btn btn-pine btn-sm" disabled={r.status !== 'Ready'} onClick={() => downloadReport(r)}>
                <Icon name="download" size={15} /> Download</button>
            </span></td></tr>)}
          </tbody></table></div>
      </Card>
      <Card title="My home-sampling requests" sub="Status updates from the hospital team appear here"
        action={<Link className="btn btn-ghost btn-sm" to="/lab-packages">New request</Link>}>
        {labRequests.length ? <div className="db-stack">
          {labRequests.map(m => <article className="db-appt" key={m.id}>
            <div className="db-appt-main">
              <div className="db-appt-icon"><Icon name="flask" size={20} /></div>
              <div className="db-appt-body"><b>{m.package || 'Home sampling'}</b><p>{m.text}</p></div>
              <span className={statusBadge(m.status || 'new')}>{statusLabel(m.status || 'new')}</span>
            </div>
            <div className="timeline">{['new', 'booked', 'completed'].map(st =>
              <span key={st} className={['new', 'booked', 'completed'].indexOf(m.status || 'new') >= ['new', 'booked', 'completed'].indexOf(st) ? 'done' : ''}>{statusLabel(st)}</span>)}</div>
          </article>)}
        </div> : <Empty icon="flask" title="No home-sampling requests"
          sub="Request a sample collection at home from the Lab Packages page — 0316 4633 637."
          action={<Link className="btn btn-gold btn-sm" to="/lab-packages">Request home sampling</Link>} />}
      </Card>
      {reportView && <Modal title={reportView.name} onClose={() => setReportView(null)}>
        <p style={{ color: 'var(--slate)', marginTop: 0 }}>{fmtDate(reportView.date)} · {settings.name} ·
          <span className={statusBadge(reportView.status)} style={{ marginLeft: 8 }}>{reportView.status}</span></p>
        <div className="db-table-wrap" style={{ maxHeight: 320 }}><table>
          <thead><tr><th>Test</th><th>Result (demo)</th></tr></thead>
          <tbody>{reportView.tests.map((t, i) => <tr key={t}><td>{t}</td>
            <td>{reportView.status === 'Ready' ? (i % 4 === 3 ? 'Review with consultant' : 'Within reference range') : 'Processing…'}</td></tr>)}</tbody>
        </table></div>
        <p className="db-note">Demo values for layout only — always discuss real results with your consultant.</p>
        <div className="row-actions" style={{ marginTop: 14 }}>
          <button className="btn btn-pine btn-sm" disabled={reportView.status !== 'Ready'} onClick={() => downloadReport(reportView)}>
            <Icon name="download" size={15} /> Download report</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setReportView(null)}>Close</button>
        </div>
      </Modal>}
    </>}

    {section === 'records' && <>
      <div className="notice" style={{ marginBottom: 18 }}>Demo records — in production these sync with the hospital medical record system. Always follow your consultant’s latest prescription.</div>
      <div className="db-stack">
        {completed.length === 0 && <Card><Empty icon="doc" title="No consultation summaries yet"
          sub="After a completed visit — in-person or video — the summary, prescription and follow-up plan appear here."
          action={<Link className="btn btn-gold btn-sm" to="/book">Book a visit</Link>} /></Card>}
        {completed.map(a => <article className="db-appt" key={a.ref}>
          <div className="db-appt-main">
            <div className="db-appt-icon"><Icon name="doc" size={20} /></div>
            <div className="db-appt-body">
              <b>{a.department} — {a.doctor}</b>
              <span className={`badge ${a.type === 'video' ? 'sky' : ''}`}>{a.type === 'video' ? 'Video' : 'In-person'}</span>
              <p>{fmtDate(a.date)} · Ref {a.ref} · Prescription &amp; follow-up plan (demo)</p>
            </div>
            <span className="badge sky">Completed</span>
          </div>
          <div className="row-actions" style={{ marginTop: 14 }}>
            <button className="btn btn-pine btn-sm" onClick={() => downloadSummary(a)}><Icon name="download" size={15} /> Download summary</button>
            <Link className="btn btn-ghost btn-sm" to={bookAgain(a)}>Book follow-up</Link>
          </div>
        </article>)}
      </div>
    </>}

    {section === 'billing' && <>
      <div className="db-kpis db-kpis-3">
        <Kpi icon="check" label="Paid invoices (demo)" value={invoices.filter(i => i.status.startsWith('Paid')).length}
          sub={rs(invoices.filter(i => i.status.startsWith('Paid')).reduce((a, i) => a + i.amount, 0))} />
        <Kpi icon="clock" tone="amber" label="Pending" value={invoices.filter(i => i.status === 'Pending').length}
          sub={rs(invoices.filter(i => i.status === 'Pending').reduce((a, i) => a + i.amount, 0)) + ' estimated'} />
        <Kpi icon="card" tone="sky" label="Total invoices" value={invoices.length} sub="Charges confirmed at billing desk" />
      </div>
      <Card title="Billing & invoices" sub="Demo billing with estimated amounts — no online payment is taken on this site" pad={false}>
        <div className="db-table-wrap"><table>
          <thead><tr><th>Invoice</th><th>Service</th><th>Date</th><th>Amount (demo)</th><th>Status</th><th aria-label="Actions" /></tr></thead>
          <tbody>{invoices.map(inv => <tr key={inv.ref}>
            <td><b>{inv.ref}</b>{inv.appt.demo && <span className="badge grey" style={{ marginLeft: 7 }}>demo</span>}</td>
            <td>{inv.service}<br /><small style={{ color: 'var(--slate)' }}>{inv.appt.doctor}</small></td>
            <td>{fmtDate(inv.appt.date)}</td><td><b>{rs(inv.amount)}</b></td>
            <td><span className={inv.status.startsWith('Paid') ? 'badge' : 'badge gold'}>{inv.status}</span></td>
            <td><button className="btn btn-ghost btn-sm" onClick={() => downloadText(`${inv.ref}.txt`, [
              'Doctors Hospital & Medical Centre', `Receipt ${inv.ref} (demo)`, inv.service,
              `Patient: ${settings.name}`, `Date: ${inv.appt.date}`, `Amount: ${rs(inv.amount)} (demo estimate)`,
              `Status: ${inv.status}`, 'Charges are confirmed by the hospital billing desk.', `Queries: ${HOSPITAL.phone}`])}>
              <Icon name="download" size={15} /> Receipt</button></td></tr>)}
            {!invoices.length && <tr><td colSpan="6">No invoices yet — book a visit to see billing here.</td></tr>}
          </tbody></table></div>
      </Card>
    </>}

    {section === 'messages' && <>
      <div className="db-cols db-cols-msg">
        <Card title="Hospital team — live chat" sub="Replies from the admin inbox appear here instantly" pad={false}>
          {thread ? <>
            <div className="thread-head"><span className="online-dot" /><b>DHMC team</b><small>Typically replies within a few minutes · Emergency {HOSPITAL.phone}</small></div>
            <div className="chat-body thread-body" ref={chatRef}>
              {thread.messages.map((m, i) => <div key={i} className={`msg ${m.from === 'patient' ? 'me' : ''}`}>{m.text}</div>)}
              {!thread.messages.length && <div className="msg">Send your first message to the DHMC team.</div>}
            </div>
            <form className="chat-foot" onSubmit={e => {
              e.preventDefault(); if (!chatText.trim()) return;
              sendChat(thread.id, 'patient', chatText.trim()); setChatText('');
            }}>
              <input value={chatText} onChange={e => setChatText(e.target.value)} placeholder="Message the hospital team…" aria-label="Message the hospital team" />
              <button className="btn btn-pine btn-sm" type="submit"><Icon name="send" size={15} /> Send</button>
            </form>
          </> : <Empty icon="chat" title="No conversation yet" sub="Start a live chat from the chat button." />}
        </Card>
        <div className="db-stack">
          <Card title="AI Assistant" sub="Instant answers about appointments, doctors & lab packages">
            <p style={{ color: 'var(--slate)', marginTop: 0, lineHeight: 1.6 }}>
              Use the green chat button (bottom-right) and choose the <b>AI Assistant</b> tab — or open it right now.
              For a human, stay on this page or use the Live Chat tab.</p>
            <button className="btn btn-gold btn-sm" onClick={openAiChat}><Icon name="chat" size={16} /> Open AI Assistant</button>
          </Card>
          {messages.filter(m => m.reply).length > 0 && <Card title="Replies to your enquiries">
            <div className="db-stack">{messages.filter(m => m.reply).map(m =>
              <div className="db-note" key={m.id}><b>DHMC team:</b> {m.reply}</div>)}</div>
          </Card>}
        </div>
      </div>
    </>}

    {section === 'notifications' && <Card title="Notifications" sub="Appointment, lab and message updates"
      action={unreadNotifs > 0 && <button className="btn btn-ghost btn-sm" onClick={markNotificationsRead}>Mark all read</button>}>
      <div className="db-stack">
        {notifications.map(n => <div className={`db-notif ${n.read ? 'read' : ''}`} key={n.id}>
          <span className="qicon" style={{ width: 42, height: 42 }}>
            <Icon name={n.kind === 'appointment' ? 'cal' : n.kind === 'lab' ? 'flask' : n.kind === 'message' ? 'chat' : 'bell'} size={19} /></span>
          <div style={{ flex: 1, minWidth: 0 }}><p>{n.text}</p><small>{fmtDateTime(n.at)}</small></div>
          {!n.read && <><span className="badge gold">new</span>
            <button className="btn btn-ghost btn-sm" onClick={() => markNotificationRead(n.id)}>Mark read</button></>}
        </div>)}
        {!notifications.length && <Empty icon="bell" title="No notifications yet" sub="Updates about your care will appear here." />}
      </div>
    </Card>}

    {section === 'profile' && <div className="db-cols">
      <Card title="Profile & settings" sub="Saved in this browser (demo) and used across the portal">
        <form onSubmit={e => { e.preventDefault(); saveSettings({ ...settings, ...form, family: settings.family }); showToast('Profile saved'); }}>
          {[['name', 'Full name'], ['phone', 'Mobile number'], ['email', 'Email']].map(([k, label]) => (
            <div className="field" key={k}><label>{label}</label>
              <input value={form[k] || ''} onChange={e => setForm({ ...form, [k]: e.target.value })} required={k !== 'email'} /></div>))}
          <div className="field"><label>Blood group</label>
            <select value={form.bloodGroup || ''} onChange={e => setForm({ ...form, bloodGroup: e.target.value })}>
              <option value="">Select…</option>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(b => <option key={b}>{b}</option>)}
            </select></div>
          <label className="db-check">
            <input type="checkbox" checked={!!form.reminders} onChange={e => setForm({ ...form, reminders: e.target.checked })} />
            Appointment reminders
          </label>
          <button className="btn btn-pine" type="submit">Save profile</button>
        </form>
      </Card>
      <Card title="Family members" sub="Demo — add family you book appointments for">
        <div className="db-stack" style={{ marginBottom: 18 }}>
          {(settings.family || []).map(f => <div className="db-family" key={f.id}>
            <span className="db-avatar sm">{f.name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()}</span>
            <span style={{ flex: 1, minWidth: 0 }}><b>{f.name}</b><small>{f.relation}{f.phone ? ` · ${f.phone}` : ''}</small></span>
            <button className="db-icon-btn danger" aria-label={`Remove ${f.name}`}
              onClick={() => { saveSettings({ ...settings, family: settings.family.filter(x => x.id !== f.id) }); showToast('Family member removed'); }}>
              <Icon name="trash" size={17} /></button>
          </div>)}
          {!(settings.family || []).length && <Empty icon="users" title="No family members yet" sub="Add a spouse, parent or child below." />}
        </div>
        <form onSubmit={e => {
          e.preventDefault(); if (!familyForm.name.trim()) return;
          saveSettings({ ...settings, family: [...(settings.family || []), { id: 'fam-' + Date.now(), ...familyForm, name: familyForm.name.trim() }] });
          setFamilyForm({ name: '', relation: 'Spouse', phone: '' }); showToast('Family member added');
        }}>
          <div className="field"><label>Full name</label>
            <input value={familyForm.name} onChange={e => setFamilyForm({ ...familyForm, name: e.target.value })} placeholder="e.g. Fatima Ahmad" required /></div>
          <div className="db-form-2">
            <div className="field"><label>Relation</label>
              <select value={familyForm.relation} onChange={e => setFamilyForm({ ...familyForm, relation: e.target.value })}>
                {['Spouse', 'Father', 'Mother', 'Son', 'Daughter', 'Brother', 'Sister', 'Other'].map(r => <option key={r}>{r}</option>)}
              </select></div>
            <div className="field"><label>Mobile (optional)</label>
              <input value={familyForm.phone} onChange={e => setFamilyForm({ ...familyForm, phone: e.target.value })} placeholder="03xx-xxxxxxx" /></div>
          </div>
          <button className="btn btn-pine" type="submit"><Icon name="plus" size={16} /> Add family member</button>
        </form>
      </Card>
    </div>}

    {section === 'help' && <>
      <div className="db-kpis db-kpis-3">
        <a className="db-help-card" href={HOSPITAL.phoneHref}><span className="qicon"><Icon name="ambulance" /></span>
          <b>24/7 Emergency</b><small>{HOSPITAL.phone} · Canal Bank, Johar Town, Lahore</small></a>
        <button className="db-help-card" onClick={() => go('messages')}><span className="qicon"><Icon name="chat" /></span>
          <b>Message the team</b><small>Live chat with the DHMC hospital team (demo)</small></button>
        <button className="db-help-card" onClick={openAiChat}><span className="qicon"><Icon name="help" /></span>
          <b>AI Assistant</b><small>Instant answers — appointments, doctors, lab, directions</small></button>
      </div>
      <Card title="Frequently asked questions" sub="From the DHMC website">
        <FaqList items={FAQS} />
        <div className="row-actions" style={{ marginTop: 8 }}>
          <Link className="btn btn-ghost btn-sm" to="/contact">Contact &amp; directions</Link>
          <Link className="btn btn-ghost btn-sm" to="/emergency">Emergency &amp; ambulance</Link>
          <a className="btn btn-ghost btn-sm" href={`mailto:${HOSPITAL.email}`}><Icon name="mail" size={15} /> {HOSPITAL.email}</a>
        </div>
      </Card>
    </>}
  </DashShell>;
}
