import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HOSPITAL, LAB_PACKAGES } from '../data';
import { Icon, PageHero } from '../components';
import { useStore } from '../store';

const badge = s => s === 'Scheduled' ? 'badge' : s === 'Requested' ? 'badge gold' : s === 'Cancelled' ? 'badge red' : 'badge grey';

export default function Portal() {
  const { appointments, messages, addMessage, settings, saveSettings, setStatus, showToast } = useStore();
  const [tab, setTab] = useState('visits'); const [msg, setMsg] = useState('');
  const [form, setForm] = useState(settings);
  const tabs = [['visits', 'My appointments', 'cal'], ['reports', 'Lab & reports', 'flask'], ['messages', 'Messages', 'chat'], ['settings', 'Settings', 'users']];
  return <>
    <PageHero eyebrow="Patient portal" title={<>Your visits, <em>managed</em></>} lead="Demo portal — appointments you request on this website appear here and in the hospital admin." />
    <section className="section"><div className="wrap dash">
      <aside className="side">{tabs.map(([id, label, icon]) => <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}><Icon name={icon} size={18} /> {label}</button>)}</aside>
      <div>
        {tab === 'visits' && <>
          <div className="head-row" style={{ marginBottom: 22 }}><h3 style={{ fontSize: '1.5rem' }}>My appointments</h3><Link className="btn btn-gold btn-sm" to="/book">Book new visit</Link></div>
          {appointments.length ? <div className="table-wrap"><table><thead><tr><th>Reference</th><th>Department / Doctor</th><th>Visit</th><th>Status</th><th /></tr></thead>
            <tbody>{appointments.map(a => <tr key={a.ref}><td><b>{a.ref}</b>{a.demo && <span className="badge grey" style={{ marginLeft: 7 }}>demo</span>}</td>
              <td>{a.department}<br /><span style={{ color: 'var(--slate)' }}>{a.doctor}</span></td>
              <td>{a.date}<br />{a.time}</td><td><span className={badge(a.status)}>{a.status}</span></td>
              <td>{a.status !== 'Cancelled' && a.status !== 'Completed' && <button className="btn btn-ghost btn-sm" onClick={() => { setStatus(a.ref, 'Cancelled'); showToast('Visit cancelled'); }}>Cancel</button>}</td></tr>)}</tbody></table></div>
            : <div className="notice">No appointments yet. <Link to="/book" style={{ fontWeight: 800 }}>Book your first visit</Link>.</div>}
        </>}
        {tab === 'reports' && <>
          <h3 style={{ fontSize: '1.5rem', marginBottom: 18 }}>Lab packages &amp; reports</h3>
          <div className="notice" style={{ marginBottom: 20 }}>Online report download will connect to the hospital laboratory system. For report queries call {HOSPITAL.phone}; home sampling on 0316 4633 637.</div>
          <div className="grid2">{LAB_PACKAGES.slice(0, 4).map(p => <article className="card pkg" key={p.name}><h3>{p.name}</h3><ul>{p.tests.slice(0, 5).map(t => <li key={t}>{t}</li>)}</ul>
            <Link className="more" to="/lab-packages">Full test list <Icon name="arrow" size={15} /></Link></article>)}</div>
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
