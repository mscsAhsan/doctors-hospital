import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { HOSPITAL, docById, doctorImage } from '../data';
import { Avatar, Icon, PageHero } from '../components';
import { makeRef, useStore } from '../store';

const STEPS = ['Department', 'Doctor', 'Date & time', 'Your details', 'Confirm'];
const slotsFor = doctorObj => {
  const t = (doctorObj?.timings || '').toLowerCase();
  if (/0[5-9]:\d\d\s*pm|evening/.test(t)) return ['05:00 PM', '05:45 PM', '06:30 PM', '07:15 PM', '08:00 PM'];
  if (/am/.test(t) && !/pm/.test(t)) return ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM'];
  return ['09:00 AM', '10:30 AM', '12:00 PM', '02:00 PM', '04:00 PM', '05:30 PM', '07:00 PM', '08:30 PM'];
};
const nextDays = n => Array.from({ length: n }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() + i + 1);
  return { iso: d.toISOString().slice(0, 10), day: d.toLocaleDateString('en-GB', { weekday: 'short' }),
    label: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) };
});

export default function Booking() {
  const [params] = useSearchParams();
  const { departments, doctors, addAppointment, showToast, settings } = useStore();
  const preselect = docById(params.get('doctor'));
  const preDept = departments.find(d => d.slug === params.get('dept'))
    || departments.find(d => preselect && (d.name.toLowerCase().split(/[\s&]+/)[0] === (preselect.department || '').toLowerCase().split(/[\s&]+/)[0]));
  const [step, setStep] = useState(preselect ? 2 : 0);
  const [dept, setDept] = useState(preDept?.slug || '');
  const [doctor, setDoctor] = useState(preselect?.name || '');
  const [date, setDate] = useState(''); const [time, setTime] = useState('');
  const [deptQ, setDeptQ] = useState(''); const [docQ, setDocQ] = useState('');
  const [form, setForm] = useState({ patient: settings?.name === 'Demo Patient' ? '' : settings?.name || '', phone: '', email: '', reason: '' });
  const [errors, setErrors] = useState({}); const [done, setDone] = useState(null);

  const deptObj = departments.find(d => d.slug === dept);
  const doctorObj = doctors.find(d => d.name === doctor);
  const deptList = departments.filter(d => d.name.toLowerCase().includes(deptQ.toLowerCase()));
  const doctorList = useMemo(() => {
    let pool = doctors;
    if (deptObj) {
      const key = deptObj.name.toLowerCase().split(/[\s&]+/)[0];
      const hits = doctors.filter(d => (d.department + d.specialty).toLowerCase().includes(key));
      if (hits.length) pool = hits;
    }
    return pool.filter(d => d.name.toLowerCase().includes(docQ.toLowerCase())).slice(0, 30);
  }, [doctors, deptObj, docQ]);
  const minDate = new Date().toISOString().slice(0, 10);

  const next = () => {
    const e = {};
    if (step === 0 && !dept) e.dept = 'Please choose a department';
    if (step === 1 && !doctor) e.doctor = 'Please choose a doctor or “First available”';
    if (step === 2 && (!date || !time)) e.when = 'Please pick a date and time';
    if (step === 3) {
      if (form.patient.trim().length < 3) e.patient = 'Please enter the patient name';
      if (!/^[\d+\-\s]{10,}$/.test(form.phone.trim())) e.phone = 'Enter a valid phone number';
      if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email or leave blank';
    }
    setErrors(e);
    if (!Object.keys(e).length) setStep(step + 1);
  };
  const submit = () => {
    const appt = { ref: makeRef(), department: deptObj?.name || 'General', doctor, date, time, ...form, status: 'Requested' };
    addAppointment(appt); setDone(appt); showToast('Appointment requested — hospital will confirm');
  };

  if (done) return <>
    <PageHero eyebrow="Appointment requested" title={<>Request <em>received</em></>} />
    <section className="section"><div className="wrap" style={{ maxWidth: 720 }}>
      <div className="panel" style={{ textAlign: 'center' }}>
        <span className="chip" style={{ fontSize: '.95rem' }}>Reference: {done.ref}</span>
        <h3 style={{ margin: '20px 0 10px', fontSize: '1.6rem' }}>{done.department}</h3>
        <p className="lead">{done.doctor} · {done.date} at {done.time}<br />Patient: {done.patient}</p>
        <div className="timeline" aria-hidden="true">
          <span className="done">Requested</span><span>Hospital confirms</span><span>Scheduled</span><span>Visit completed</span>
        </div>
        <div className="notice" style={{ textAlign: 'left', marginTop: 18 }}>Status: <b>Requested</b>. This is not a confirmed appointment yet — DHMC will call <b>{done.phone}</b> to confirm your visit. For urgent care call {HOSPITAL.phone}.</div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 24 }}>
          <Link className="btn btn-pine" to="/portal">Track in patient portal</Link>
          <Link className="btn btn-ghost" to="/">Back to home</Link>
        </div>
      </div>
    </div></section>
  </>;

  return <>
    <PageHero eyebrow="Book appointment" title={<>Request a <em>consultant visit</em></>} lead="Choose a department and doctor, pick a preferred date, and the hospital will confirm your appointment by phone." />
    <section className="section"><div className="wrap book-layout">
      <div>
        <div className="progress" aria-hidden="true"><i style={{ width: ((step + 1) / STEPS.length * 100) + '%' }} /></div>
        <div className="steps">{STEPS.map((s, i) => <div key={s} className={`step ${i === step ? 'on' : i < step ? 'done' : ''}`}>{i < step ? '✓ ' : ''}{i + 1}. {s}</div>)}</div>
        <div className="panel">
          {step === 0 && <>
            <h3 style={{ marginBottom: 14 }}>Which department do you need?</h3>
            <div className="field"><input value={deptQ} onChange={e => setDeptQ(e.target.value)} placeholder="Search departments…" aria-label="Search departments" /></div>
            <div className="choice-grid">{deptList.map(d => (
              <button key={d.slug} className={`choice ${dept === d.slug ? 'on' : ''}`} onClick={() => { setDept(d.slug); setDoctor(''); }}>{d.name}</button>))}
            </div>{errors.dept && <p className="field"><span className="err">{errors.dept}</span></p>}
          </>}
          {step === 1 && <>
            <h3 style={{ marginBottom: 14 }}>Choose a consultant{deptObj ? ` — ${deptObj.name}` : ''}</h3>
            <div className="field"><input value={docQ} onChange={e => setDocQ(e.target.value)} placeholder="Search consultant by name…" aria-label="Search consultant" /></div>
            <div className="choice-grid">
              <button className={`choice ${doctor === 'First available consultant' ? 'on' : ''}`} onClick={() => setDoctor('First available consultant')}>First available consultant<small>Hospital will assign the earliest clinic</small></button>
              {doctorList.map(d => <button key={d.id} className={`choice ${doctor === d.name ? 'on' : ''}`} onClick={() => setDoctor(d.name)}>
                <span style={{ display: 'flex', gap: 11, alignItems: 'center' }}>
                  {doctorImage(d) ? <img src={doctorImage(d)} alt="" width="44" height="44" loading="lazy" style={{ width: 44, height: 44, borderRadius: 12, objectFit: 'cover', objectPosition: 'top' }} />
                    : <span style={{ width: 44, height: 44, borderRadius: 12, overflow: 'hidden', flex: 'none' }}><Avatar name={d.name} size={44} /></span>}
                  <span>{d.name}<small>{d.department}{d.timings ? ` · ${d.timings}` : ''}</small></span>
                </span></button>)}
            </div>{errors.doctor && <p className="field"><span className="err">{errors.doctor}</span></p>}
          </>}
          {step === 2 && <>
            <h3 style={{ marginBottom: 6 }}>Preferred date &amp; time</h3>
            {doctorObj?.timings && <p style={{ color: 'var(--slate)', marginTop: 0 }}>{doctorObj.name} clinic timings: <b>{doctorObj.timings}</b></p>}
            <div className="date-chips">{nextDays(7).map(d => (
              <button key={d.iso} className={`date-chip ${date === d.iso ? 'on' : ''}`} onClick={() => setDate(d.iso)}>
                <small>{d.day}</small>{d.label}</button>))}
            </div>
            <div className="field" style={{ maxWidth: 320 }}><label>Or pick another date</label>
              <input type="date" min={minDate} value={date} onChange={e => setDate(e.target.value)} /></div>
            <div className="slot-grid">{slotsFor(doctorObj).map(t => <button key={t} className={`choice ${time === t ? 'on' : ''}`} style={{ textAlign: 'center' }} onClick={() => setTime(t)}>{t}</button>)}</div>
            <p style={{ color: 'var(--slate)' }}>Preferred time only — final clinic time is confirmed by the hospital.</p>
            {errors.when && <p className="field"><span className="err">{errors.when}</span></p>}
          </>}
          {step === 3 && <>
            <h3 style={{ marginBottom: 18 }}>Patient details</h3>
            {[['patient', 'Patient full name', 'e.g. Muhammad Ahmad'], ['phone', 'Mobile number', '03xx-xxxxxxx'], ['email', 'Email (optional)', 'you@example.com']].map(([k, label, ph]) => (
              <div className="field" key={k}><label>{label}</label>
                <input value={form[k]} placeholder={ph} onChange={e => setForm({ ...form, [k]: e.target.value })} />
                {errors[k] && <span className="err">{errors[k]}</span>}</div>))}
            <div className="field"><label>Reason for visit (optional)</label>
              <textarea rows="3" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} placeholder="Briefly describe your concern" /></div>
          </>}
          {step === 4 && <>
            <h3 style={{ marginBottom: 18 }}>Review your request</h3>
            <div className="table-wrap"><table><tbody>
              <tr><th>Department</th><td>{deptObj?.name}</td></tr>
              <tr><th>Doctor</th><td>{doctor}</td></tr>
              <tr><th>Preferred visit</th><td>{date} at {time}</td></tr>
              <tr><th>Patient</th><td>{form.patient} · {form.phone}</td></tr>
              {form.reason && <tr><th>Reason</th><td>{form.reason}</td></tr>}
            </tbody></table></div>
            <div className="notice" style={{ marginTop: 18 }}>Submitting sends a <b>request</b>. DHMC will call to confirm the appointment — please keep your phone available.</div>
          </>}
          <div style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
            {step > 0 && <button className="btn btn-ghost" onClick={() => setStep(step - 1)}>Back</button>}
            <span style={{ flex: 1 }} />
            {step < 4 ? <button className="btn btn-pine" onClick={next}>Continue <Icon name="arrow" size={17} /></button>
              : <button className="btn btn-gold" onClick={submit}><Icon name="cal" size={18} /> Submit request</button>}
          </div>
        </div>
        <p style={{ color: 'var(--slate)', marginTop: 18 }}>Prefer to talk? Call <a href={HOSPITAL.phoneHref} style={{ fontWeight: 800, color: 'var(--emerald)' }}>{HOSPITAL.phone}</a> — open 24/7.</p>
      </div>
      <aside className="summary-card" aria-label="Appointment summary">
        <div className="eyebrow" style={{ color: '#e8c98a' }}>Your visit</div>
        <h3 style={{ margin: '12px 0 8px', fontSize: '1.45rem' }}>Appointment summary</h3>
        <div className="row"><span>Department</span><b>{deptObj?.name || 'Not chosen yet'}</b></div>
        <div className="row"><span>Doctor</span><b>{doctor || 'Not chosen yet'}</b></div>
        <div className="row"><span>Date</span><b>{date || '—'}</b></div>
        <div className="row"><span>Preferred time</span><b>{time || '—'}</b></div>
        <div className="row"><span>Patient</span><b>{form.patient || '—'}</b></div>
        <p style={{ fontSize: '.88rem', lineHeight: 1.6, marginTop: 18 }}>Status after submitting: <b style={{ color: '#fff' }}>Requested</b> — the hospital calls to confirm before your visit.</p>
        <a className="btn btn-white" href={HOSPITAL.phoneHref} style={{ width: '100%', marginTop: 8 }}><Icon name="phone" size={17} /> {HOSPITAL.phone}</a>
      </aside>
    </div></section>
  </>;
}
