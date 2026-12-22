import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HOSPITAL, LAB_PACKAGES } from '../data';
import { Icon, PageHero } from '../components';
import { useStore } from '../store';

const badge = s => s === 'Scheduled' ? 'badge' : s === 'Requested' ? 'badge gold' : s === 'Cancelled' ? 'badge red' : 'badge grey';

export default function Portal() {
  const { appointments, messages, addMessage, settings, saveSettings, setStatus, reschedule, showToast } = useStore();
  const [tab, setTab] = useState('visits'); const [msg, setMsg] = useState('');
  const [form, setForm] = useState(settings);
  const [resched, setResched] = useState(null); const [rDate, setRDate] = useState(''); const [rTime, setRTime] = useState('11:30 AM');
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = appointments.filter(a => a.date >= today && a.status !== 'Cancelled');
  const past = appointments.filter(a => !(a.date >= today && a.status !== 'Cancelled'));
  const timeline = a => ['Requested', 'Scheduled', 'Completed'].map(st => {
    const order = { Requested: 0, Scheduled: 1, Completed: 2, Cancelled: -1 };
    return <span key={st} className={order[a.status] >= order[st] ? 'done' : ''}>{st}</span>;
  });
  const downloadReport = name => {
    const blob = new Blob([`Doctors Hospital & Medical Centre\nDemo lab report — ${name}\nPatient: ${settings.name}\nThis is a demo file. Real reports connect to the hospital laboratory system.\nQueries: ${HOSPITAL.phone}`], { type: 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'DHMC-demo-report.txt'; a.click(); URL.revokeObjectURL(a.href);
  };
  const tabs = [['visits', 'My appointments', 'cal'], ['reports', 'Lab & reports', 'flask'], ['messages', 'Messages', 'chat'], ['settings', 'Settings', 'users']];
  return <>
    <PageHero eyebrow="Patient portal" title={<>Your visits, <em>managed</em></>} lead="Demo portal — appointments you request on this website appear here and in the hospital admin." />
    <section className="section"><div className="wrap dash">
      <aside className="side">{tabs.map(([id, label, icon]) => <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}><Icon name={icon} size={18} /> {label}</button>)}</aside>
      <div>
        {tab === 'visits' && <>
          <div className="head-row" style={{ marginBottom: 22 }}><h3 style={{ fontSize: '1.5rem' }}>My appointments</h3><Link className="btn btn-gold btn-sm" to="/book">Book new visit</Link></div>
          {[['Upcoming visits', upcoming], ['Past & cancelled', past]].map(([title, list]) => list.length > 0 && (
            <div key={title} style={{ marginBottom: 30 }}><h4 style={{ color: 'var(--pine)', margin: '0 0 14px' }}>{title}</h4>
            <div style={{ display: 'grid', gap: 16 }}>{list.map(a => (
              <article className="card" key={a.ref} style={{ padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', alignItems: 'start' }}>
                  <div><b style={{ color: 'var(--pine)', fontSize: '1.05rem' }}>{a.department}</b>
                    {a.demo && <span className="badge grey" style={{ marginLeft: 8 }}>demo</span>}
                    <div style={{ color: 'var(--slate)', marginTop: 4 }}>{a.doctor} · {a.date} at {a.time} · Ref {a.ref}</div></div>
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
                      <button className="btn btn-ghost btn-sm" onClick={() => { setResched(a.ref); setRDate(a.date); setRTime(a.time); }}>Reschedule</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => { setStatus(a.ref, 'Cancelled'); showToast('Visit cancelled'); }}>Cancel visit</button>
                    </div>
                  ))}
              </article>))}
            </div></div>))}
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
        {tab === 'messages' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 18 }}>Messages</h3>
          <div style={{ display: 'grid', gap: 12, marginBottom: 20 }}>{messages.map(m => <div className="card" key={m.id} style={{ padding: 18 }}>
            <b>{m.from}</b>{m.demo && <span className="badge grey" style={{ marginLeft: 8 }}>demo</span>}<p style={{ margin: '6px 0 0' }}>{m.text}</p></div>)}</div>
          <form onSubmit={e => { e.preventDefault(); if (!msg.trim()) return; addMessage({ from: settings.name, text: msg.trim() }); setMsg(''); showToast('Message sent to hospital team'); }}>
            <div className="field"><label>Message the hospital team</label><textarea rows="3" value={msg} onChange={e => setMsg(e.target.value)} placeholder="How can we help?" /></div>
            <button className="btn btn-pine" type="submit">Send message</button>
          </form>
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
