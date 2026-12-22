import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HOSPITAL, LAB_PACKAGES } from '../data';
import { Icon, PageHero } from '../components';
import { useStore } from '../store';

const badge = s => s === 'Scheduled' ? 'badge' : s === 'Requested' ? 'badge gold' : s === 'Cancelled' ? 'badge red' : 'badge grey';
const fmtDate = iso => { try { return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return iso; } };

export default function Portal() {
  const store = useStore();
  const { appointments, messages, settings, saveSettings, setStatus, reschedule, showToast,
    chatThreads, sendChat, markThreadRead, notifications, markNotificationsRead } = store;
  const [tab, setTab] = useState('dashboard');
  const [form, setForm] = useState(settings);
  const [resched, setResched] = useState(null); const [rDate, setRDate] = useState(''); const [rTime, setRTime] = useState('11:30 AM');
  const [chatText, setChatText] = useState('');
  const chatRef = useRef(null);
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = appointments.filter(a => a.date >= today && a.status !== 'Cancelled' && a.status !== 'Completed')
    .sort((a, b) => a.date.localeCompare(b.date));
  const past = appointments.filter(a => !(a.date >= today && a.status !== 'Cancelled' && a.status !== 'Completed'));
  const next = upcoming[0];
  const unreadNotifs = notifications.filter(n => !n.read).length;
  const thread = chatThreads.find(t => t.id === 'thread-demo') || chatThreads[0];
  const unreadChat = thread?.unreadPatient || 0;

  useEffect(() => { chatRef.current?.scrollTo({ top: 99999 }); }, [tab, thread?.messages.length]);
  useEffect(() => { if (tab === 'messages' && thread) markThreadRead(thread.id, 'patient'); }, [tab, thread?.messages.length]);

  const timeline = a => ['Requested', 'Scheduled', 'Completed'].map(st => {
    const order = { Requested: 0, Scheduled: 1, Completed: 2, Cancelled: -1 };
    return <span key={st} className={order[a.status] >= order[st] ? 'done' : ''}>{st}</span>;
  });
  const download = (filename, lines) => {
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); URL.revokeObjectURL(a.href);
  };
  const downloadReport = name => download('DHMC-demo-report.txt', [
    'Doctors Hospital & Medical Centre', `Demo lab report — ${name}`, `Patient: ${settings.name}`,
    'This is a demo file. Real reports connect to the hospital laboratory system.', `Queries: ${HOSPITAL.phone}`]);

  const apptCard = a => (
    <article className="card" key={a.ref} style={{ padding: 22 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', alignItems: 'start' }}>
        <div><b style={{ color: 'var(--pine)', fontSize: '1.05rem' }}>{a.department}</b>
          <span className={`badge ${a.type === 'video' ? 'sky' : ''}`} style={{ marginLeft: 8 }}>{a.type === 'video' ? 'Video consultation' : 'In-person'}</span>
          {a.demo && <span className="badge grey" style={{ marginLeft: 8 }}>demo</span>}
          <div style={{ color: 'var(--slate)', marginTop: 4 }}>{a.doctor} · {fmtDate(a.date)} at {a.time} · Ref {a.ref}</div></div>
        <span className={badge(a.status)}>{a.status}</span>
      </div>
      {a.status !== 'Cancelled' && <div className="timeline">{timeline(a)}</div>}
      {a.status !== 'Cancelled' && a.status !== 'Completed' && (
        resched === a.ref ? (
          <form style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16, alignItems: 'end' }}
            onSubmit={e => { e.preventDefault(); if (!rDate) return; reschedule(a.ref, rDate, rTime); setResched(null); showToast('Reschedule requested — hospital will confirm'); }}>
            <div className="field" style={{ margin: 0 }}><label>New date</label>
              <input type="date" min={today} value={rDate} onChange={e => setRDate(e.target.value)} required /></div>
            <div className="field" style={{ margin: 0 }}><label>Preferred time</label>
              <select value={rTime} onChange={e => setRTime(e.target.value)}>
                {['09:00 AM', '11:30 AM', '02:00 PM', '04:00 PM', '07:00 PM'].map(t => <option key={t}>{t}</option>)}
              </select></div>
            <button className="btn btn-pine btn-sm" type="submit">Request reschedule</button>
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => setResched(null)}>Keep original</button>
          </form>
        ) : (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
            {a.type === 'video' && <Link className="btn btn-gold btn-sm" to={`/video/${a.ref}`}><Icon name="video" size={16} /> Join video call</Link>}
            <button className="btn btn-ghost btn-sm" onClick={() => { setResched(a.ref); setRDate(a.date); setRTime(a.time); }}>Reschedule</button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setStatus(a.ref, 'Cancelled'); showToast('Visit cancelled'); }}>Cancel visit</button>
          </div>
        ))}
    </article>
  );

  const tabs = [
    ['dashboard', 'Dashboard', 'scan'], ['visits', 'My appointments', 'cal'],
    ['reports', 'Lab & reports', 'flask'], ['records', 'Prescriptions & records', 'doc'],
    ['billing', 'Billing', 'card'], ['messages', `Messages${unreadChat ? ` (${unreadChat})` : ''}`, 'chat'],
    ['notifications', `Notifications${unreadNotifs ? ` (${unreadNotifs})` : ''}`, 'bell'],
    ['settings', 'Settings', 'users'],
  ];
  const invoices = appointments.filter(a => a.status !== 'Cancelled').map((a, i) => ({
    ref: 'INV-' + a.ref.replace('DHMC-', ''), service: `${a.department} — ${a.type === 'video' ? 'video consultation' : 'consultant visit'}`,
    date: a.date, status: a.status === 'Completed' ? 'Paid (demo)' : 'Pending confirmation', demo: a.demo, key: a.ref + i,
  }));

  return <>
    <PageHero eyebrow="Patient portal" title={<>Assalam-o-Alaikum, <em>{settings.name.split(' ')[0]}</em></>}
      lead="Demo portal — appointments you request on this website appear here and in the hospital admin, including video consultations." />
    <section className="section"><div className="wrap dash">
      <aside className="side">{tabs.map(([id, label, icon]) =>
        <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}><Icon name={icon} size={18} /> {label}</button>)}</aside>
      <div>
        {tab === 'dashboard' && <>
          <div className="kpis">
            <div className="kpi"><b>{upcoming.length}</b><span>Upcoming appointments</span></div>
            <div className="kpi"><b>{upcoming.filter(a => a.type === 'video').length}</b><span>Video consultations</span></div>
            <div className="kpi"><b>{unreadNotifs}</b><span>Unread notifications</span></div>
            <div className="kpi"><b>{past.filter(a => a.status === 'Completed').length}</b><span>Completed visits</span></div>
          </div>
          {next ? <div className="panel next-visit">
            <div className="eyebrow">Next appointment</div>
            <h3 style={{ fontSize: '1.45rem', margin: '12px 0 6px' }}>{next.department} — {next.doctor}</h3>
            <p className="lead" style={{ margin: 0 }}>{fmtDate(next.date)} at {next.time} · {next.type === 'video' ? 'Video consultation' : 'In-person visit'} · Ref {next.ref} · <span className={badge(next.status)}>{next.status}</span></p>
            <div style={{ display: 'flex', gap: 11, flexWrap: 'wrap', marginTop: 20 }}>
              {next.type === 'video'
                ? <Link className="btn btn-gold" to={`/video/${next.ref}`}><Icon name="video" size={18} /> Join video call</Link>
                : <Link className="btn btn-gold" to="/contact"><Icon name="pin" size={18} /> Directions to DHMC</Link>}
              <button className="btn btn-ghost" onClick={() => setTab('visits')}>Manage appointments</button>
            </div>
          </div> : <div className="notice" style={{ marginBottom: 22 }}>No upcoming appointments. <Link to="/book" style={{ fontWeight: 800 }}>Book a visit</Link> — in-person or video.</div>}
          <h3 style={{ fontSize: '1.3rem', margin: '28px 0 16px' }}>Quick actions</h3>
          <div className="quick-grid">
            <Link className="quick-action" to="/book"><span className="qicon"><Icon name="cal" /></span><span>Book appointment<small>In-person or video consultation</small></span></Link>
            <Link className="quick-action" to="/book?type=video"><span className="qicon"><Icon name="video" /></span><span>Video consultation<small>Talk to a consultant from home</small></span></Link>
            <Link className="quick-action" to="/lab-packages"><span className="qicon"><Icon name="flask" /></span><span>Lab packages &amp; home sampling<small>Screening panels for the family</small></span></Link>
            <button className="quick-action" onClick={() => setTab('messages')}><span className="qicon"><Icon name="chat" /></span><span>Message hospital team<small>Live chat replies appear here</small></span></button>
            <button className="quick-action" onClick={() => setTab('reports')}><span className="qicon"><Icon name="doc" /></span><span>My lab reports<small>View and download reports</small></span></button>
            <a className="quick-action" href={HOSPITAL.phoneHref}><span className="qicon"><Icon name="phone" /></span><span>24/7 Emergency<small>{HOSPITAL.phone}</small></span></a>
          </div>
        </>}

        {tab === 'visits' && <>
          <div className="head-row" style={{ marginBottom: 22 }}><h3 style={{ fontSize: '1.5rem' }}>My appointments</h3>
            <span style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link className="btn btn-ghost btn-sm" to="/book?type=video"><Icon name="video" size={16} /> Book video visit</Link>
              <Link className="btn btn-gold btn-sm" to="/book">Book new visit</Link>
            </span></div>
          {[['Upcoming visits', upcoming], ['Past & cancelled', past]].map(([title, list]) => list.length > 0 && (
            <div key={title} style={{ marginBottom: 30 }}><h4 style={{ color: 'var(--pine)', margin: '0 0 14px' }}>{title}</h4>
              <div style={{ display: 'grid', gap: 16 }}>{list.map(apptCard)}</div></div>))}
          {!appointments.length && <div className="notice">No appointments yet. <Link to="/book" style={{ fontWeight: 800 }}>Book your first visit</Link>.</div>}
        </>}

        {tab === 'reports' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 18 }}>Lab packages &amp; reports</h3>
          <div className="notice" style={{ marginBottom: 20 }}>Online report download will connect to the hospital laboratory system. For report queries call {HOSPITAL.phone}; home sampling on 0316 4633 637.</div>
          <div className="grid2">{LAB_PACKAGES.slice(0, 4).map(p => <article className="card pkg" key={p.name}><h3>{p.name}</h3><ul>{p.tests.slice(0, 5).map(t => <li key={t}>{t}</li>)}</ul>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
              <Link className="btn btn-ghost btn-sm" to="/lab-packages">Full test list</Link>
              <button className="btn btn-pine btn-sm" onClick={() => downloadReport(p.name)}>Download demo report</button></div></article>)}</div>
        </>}

        {tab === 'records' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 18 }}>Prescriptions &amp; records</h3>
          <div className="notice" style={{ marginBottom: 20 }}>Demo records — in production these sync with the hospital medical record system. Always follow your consultant’s latest prescription.</div>
          <div style={{ display: 'grid', gap: 14 }}>
            {appointments.filter(a => a.status === 'Completed').length === 0 &&
              <article className="card" style={{ padding: 22 }}>
                <b style={{ color: 'var(--pine)' }}>Consultation summary (demo)</b>
                <span className="badge grey" style={{ marginLeft: 8 }}>demo</span>
                <p style={{ margin: '8px 0 14px' }}>After a completed visit — in-person or video — your consultant’s summary, prescription and follow-up plan will appear here.</p>
                <button className="btn btn-ghost btn-sm" onClick={() => download('DHMC-demo-summary.txt', [
                  'Doctors Hospital & Medical Centre', 'Demo consultation summary', `Patient: ${settings.name}`,
                  'Prescription details appear here after a real consultation.', `Queries: ${HOSPITAL.phone}`])}>Download demo summary</button>
              </article>}
            {appointments.filter(a => a.status === 'Completed').map(a => (
              <article className="card" key={a.ref} style={{ padding: 22 }}>
                <b style={{ color: 'var(--pine)' }}>{a.department} — {a.doctor}</b>
                <span className={`badge ${a.type === 'video' ? 'sky' : ''}`} style={{ marginLeft: 8 }}>{a.type === 'video' ? 'Video' : 'In-person'}</span>
                <p style={{ margin: '8px 0 14px' }}>{fmtDate(a.date)} · Ref {a.ref}. Prescription and follow-up plan from this visit (demo).</p>
                <button className="btn btn-ghost btn-sm" onClick={() => download(`DHMC-summary-${a.ref}.txt`, [
                  'Doctors Hospital & Medical Centre', `Consultation summary — ${a.department}`, `Doctor: ${a.doctor}`,
                  `Patient: ${a.patient}`, `Date: ${a.date}`, 'Demo file — real prescriptions sync from the hospital system.',
                  `Queries: ${HOSPITAL.phone}`])}>Download summary</button>
              </article>))}
          </div>
        </>}

        {tab === 'billing' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 8 }}>Billing &amp; invoices</h3>
          <p style={{ color: 'var(--slate)' }}>Demo billing — charges are confirmed by the hospital; no online payment is taken on this demo site.</p>
          <div className="table-wrap"><table><thead><tr><th>Invoice</th><th>Service</th><th>Date</th><th>Status</th><th /></tr></thead>
            <tbody>{invoices.map(inv => <tr key={inv.key}><td><b>{inv.ref}</b>{inv.demo && <span className="badge grey" style={{ marginLeft: 7 }}>demo</span>}</td>
              <td>{inv.service}</td><td>{fmtDate(inv.date)}</td>
              <td><span className={inv.status.startsWith('Paid') ? 'badge' : 'badge gold'}>{inv.status}</span></td>
              <td><button className="btn btn-ghost btn-sm" onClick={() => download(`${inv.ref}.txt`, [
                'Doctors Hospital & Medical Centre', `Invoice ${inv.ref} (demo)`, inv.service, `Date: ${inv.date}`,
                `Status: ${inv.status}`, 'Charges are confirmed by the hospital billing desk.', `Queries: ${HOSPITAL.phone}`])}>Receipt</button></td></tr>)}
              {!invoices.length && <tr><td colSpan="5">No invoices yet — book a visit to see billing here.</td></tr>}
            </tbody></table></div>
        </>}

        {tab === 'messages' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Messages — hospital team</h3>
          <p style={{ color: 'var(--slate)', marginTop: 0 }}>Live chat with the DHMC team (demo). Replies from the admin inbox appear here instantly. Emergency? Call {HOSPITAL.phone}.</p>
          {thread && <div className="thread-box">
            <div className="thread-head"><span className="online-dot" /><b>DHMC team</b><small>Typically replies within a few minutes</small></div>
            <div className="chat-body thread-body" ref={chatRef}>
              {thread.messages.map((m, i) => <div key={i} className={`msg ${m.from === 'patient' ? 'me' : ''}`}>{m.text}</div>)}
            </div>
            <form className="chat-foot" onSubmit={e => { e.preventDefault(); if (!chatText.trim()) return; sendChat(thread.id, 'patient', chatText.trim()); setChatText(''); }}>
              <input value={chatText} onChange={e => setChatText(e.target.value)} placeholder="Message the hospital team…" aria-label="Message the hospital team" />
              <button className="btn btn-pine btn-sm" type="submit">Send</button>
            </form>
          </div>}
          {messages.filter(m => m.reply).length > 0 && <>
            <h4 style={{ color: 'var(--pine)', margin: '26px 0 12px' }}>Replies to your enquiries</h4>
            <div style={{ display: 'grid', gap: 12 }}>{messages.filter(m => m.reply).map(m =>
              <div className="card" key={m.id} style={{ padding: 18 }}><b>DHMC team</b><p style={{ margin: '6px 0 0' }}>{m.reply}</p></div>)}</div>
          </>}
        </>}

        {tab === 'notifications' && <>
          <div className="head-row" style={{ marginBottom: 20 }}><h3 style={{ fontSize: '1.5rem' }}>Notifications</h3>
            {unreadNotifs > 0 && <button className="btn btn-ghost btn-sm" onClick={markNotificationsRead}>Mark all read</button>}</div>
          <div style={{ display: 'grid', gap: 12 }}>
            {notifications.map(n => <div className="card notif" key={n.id} style={{ padding: 18, opacity: n.read ? .72 : 1 }}>
              <span className="qicon" style={{ width: 42, height: 42 }}><Icon name={n.kind === 'appointment' ? 'cal' : 'bell'} size={19} /></span>
              <div><p style={{ margin: 0 }}>{n.text}</p>
                <small style={{ color: 'var(--slate)' }}>{new Date(n.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small></div>
              {!n.read && <span className="badge gold">new</span>}
            </div>)}
            {!notifications.length && <div className="notice">No notifications yet.</div>}
          </div>
        </>}

        {tab === 'settings' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 18 }}>Profile settings</h3>
          <form className="panel" onSubmit={e => { e.preventDefault(); saveSettings(form); showToast('Settings saved'); }}>
            {[['name', 'Full name'], ['phone', 'Mobile number'], ['email', 'Email']].map(([k, label]) => (
              <div className="field" key={k}><label>{label}</label><input value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} /></div>))}
            <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontWeight: 600, marginBottom: 20 }}>
              <input type="checkbox" checked={form.reminders} onChange={e => setForm({ ...form, reminders: e.target.checked })} /> Appointment reminders
            </label>
            <button className="btn btn-pine" type="submit">Save settings</button>
          </form>
        </>}
      </div>
    </div></section>
  </>;
}
