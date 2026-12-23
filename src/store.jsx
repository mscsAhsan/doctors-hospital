import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEPARTMENTS, DOCTORS } from './data';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);
const KEY = 'dhmc-state-v1';

function offset(days) { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); }
const now = () => new Date().toISOString();
export const makeRef = () => 'DHMC-' + Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');

const seed = () => ({
  appointments: [
    { ref: 'DHMC-8K2P4Q', department: 'Heart & Vascular', doctor: DOCTORS[0]?.name || 'Consultant Cardiologist', date: offset(2), time: '11:30 AM', patient: 'Demo Patient', phone: '0300-0000000', status: 'Scheduled', type: 'in-person', demo: true },
    { ref: 'DHMC-VID7K2', department: 'Internal Medicine', doctor: DOCTORS[4]?.name || 'Consultant Physician', date: offset(1), time: '04:00 PM', patient: 'Demo Patient', phone: '0300-0000000', status: 'Scheduled', type: 'video', demo: true },
    { ref: 'DHMC-3M7X1A', department: 'Radiology & Diagnostics', doctor: 'Radiology Department', date: offset(5), time: '09:00 AM', patient: 'Demo Patient', phone: '0300-0000000', status: 'Requested', type: 'in-person', demo: true },
    { ref: 'DHMC-9Q4W7E', department: 'Internal Medicine', doctor: DOCTORS[4]?.name || 'Consultant Physician', date: offset(-3), time: '04:00 PM', patient: 'Demo Patient', phone: '0300-0000000', status: 'Completed', type: 'video', demo: true },
    { ref: 'DHMC-5T8R2Y', department: 'Heart & Vascular', doctor: DOCTORS[0]?.name || 'Consultant Cardiologist', date: offset(-12), time: '11:30 AM', patient: 'Demo Patient', phone: '0300-0000000', status: 'Completed', type: 'in-person', demo: true },
  ],
  messages: [
    { id: 1, from: 'Demo Patient', text: 'Assalam-o-Alaikum, I want to ask about MRI timings.', read: false, kind: 'message', demo: true },
    { id: 2, from: 'Demo Patient', kind: 'home-sampling', package: 'Executive Health Checkup', phone: '0300-0000000', status: 'new', read: false, demo: true,
      text: `Home sampling request: Executive Health Checkup on ${offset(2)} at Johar Town, Lahore (Phone: 0300-0000000)` },
  ],
  chatThreads: [
    { id: 'thread-demo', name: 'Demo Patient', phone: '0300-0000000', unreadTeam: 0, unreadPatient: 0, demo: true,
      messages: [
        { from: 'patient', text: 'Assalam-o-Alaikum, can I get my lab report online?', at: now() },
        { from: 'team', text: 'Wa-alaikum assalam. Yes — reports appear in the patient portal under Lab & reports once ready. For urgent queries call 042 111 223 377.', at: now() },
      ] },
  ],
  notifications: [
    { id: 'n-seed', text: 'Your video consultation is scheduled — join from the patient portal at your appointment time.', at: now(), read: false, kind: 'appointment' },
    { id: 'n-seed-2', text: 'Your Executive Health Checkup report (demo) is ready in Lab Reports.', at: now(), read: false, kind: 'lab' },
    { id: 'n-seed-3', text: 'Reminder: please arrive 15 minutes before your in-person visit with your CNIC.', at: now(), read: true, kind: 'info' },
  ],
  activity: [{ id: 'a-seed', text: 'Demo workspace initialised', at: now() }],
  hiddenDepts: [], hiddenDoctors: [], doctorTimings: {},
  site: { announcementOn: false, announcement: 'Free health screening camp this Sunday at DHMC Johar Town — walk-ins welcome.',
    emergencyOn: true, emergencyText: '24/7 Emergency 042 111 223 377' },
  settings: { name: 'Demo Patient', phone: '0300-0000000', email: 'patient@example.com', reminders: true,
    bloodGroup: 'B+', family: [{ id: 'fam-seed', name: 'Demo Family Member', relation: 'Spouse', phone: '0300-0000000' }] },
});

/* Merge saved state over fresh defaults so older browsers gain the new
   v5 fields (video visits, chat threads, notifications, site settings). */
function load() {
  const base = seed();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw);
    const merged = { ...base, ...saved,
      site: { ...base.site, ...(saved.site || {}) },
      settings: { ...base.settings, ...(saved.settings || {}),
        family: saved.settings?.family ?? base.settings.family } };
    merged.appointments = (merged.appointments || []).map(a => ({ type: 'in-person', ...a }));
    /* v6: home-sampling workflow status (new -> booked -> completed) */
    merged.messages = (merged.messages || []).map(m => m.kind === 'home-sampling' && !m.status
      ? { ...m, status: m.read ? 'booked' : 'new' } : m);
    if (!merged.appointments.some(a => a.type === 'video'))
      merged.appointments = [base.appointments[1], ...merged.appointments];
    return merged;
  } catch { return base; }
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(load);
  const [toast, setToast] = useState('');
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }, [state]);
  const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3600); };

  const log = (s, text) => ({ ...s, activity: [{ id: 'a' + Date.now() + Math.random(), text, at: now() }, ...(s.activity || [])].slice(0, 60) });
  const notify = (s, text, kind = 'info') => ({ ...s, notifications: [{ id: 'n' + Date.now() + Math.random(), text, at: now(), read: false, kind }, ...(s.notifications || [])].slice(0, 40) });

  const value = useMemo(() => ({
    ...state,
    departments: DEPARTMENTS.filter(d => !state.hiddenDepts.includes(d.slug)),
    allDepartments: DEPARTMENTS,
    doctors: DOCTORS.filter(d => !(state.hiddenDoctors || []).includes(d.id))
      .map(d => state.doctorTimings?.[d.id] ? { ...d, timings: state.doctorTimings[d.id] } : d),
    allDoctors: DOCTORS.map(d => state.doctorTimings?.[d.id] ? { ...d, timings: state.doctorTimings[d.id] } : d),
    hiddenDoctors: state.hiddenDoctors || [],
    chatThreads: state.chatThreads || [],
    notifications: state.notifications || [],
    activity: state.activity || [],
    site: { emergencyOn: true, emergencyText: '24/7 Emergency 042 111 223 377', ...(state.site || {}) },
    settings: { family: [], reminders: true, ...(state.settings || {}) },
    toast, showToast,

    addAppointment: a => setState(s => notify(log({ ...s, appointments: [a, ...s.appointments] },
      `New ${a.type === 'video' ? 'video' : 'in-person'} appointment requested (${a.ref})`),
      `Appointment ${a.ref} requested — the hospital will confirm shortly.`, 'appointment')),
    updateAppointment: (ref, patch, note) => setState(s => {
      let next = { ...s, appointments: s.appointments.map(a => a.ref === ref ? { ...a, ...patch } : a) };
      if (note) next = notify(log(next, note), note, 'appointment');
      return next;
    }),
    setStatus: (ref, status) => setState(s => notify(
      log({ ...s, appointments: s.appointments.map(a => a.ref === ref ? { ...a, status } : a) },
        `Appointment ${ref} → ${status}`),
      `Your appointment ${ref} is now ${status}.`, 'appointment')),
    reschedule: (ref, date, time) => setState(s => notify(
      log({ ...s, appointments: s.appointments.map(a => a.ref === ref ? { ...a, date, time, status: 'Requested' } : a) },
        `Reschedule requested for ${ref} → ${date} ${time}`),
      `Reschedule requested for ${ref} — the hospital will confirm the new time.`, 'appointment')),

    addMessage: m => setState(s => log({ ...s, messages: [{ id: Date.now(), read: false, kind: 'message',
        ...(m.kind === 'home-sampling' ? { status: 'new' } : {}), ...m }, ...s.messages] },
      `New ${m.kind === 'home-sampling' ? 'home-sampling request' : 'inbox message'} from ${m.from}`)),
    markRead: id => setState(s => ({ ...s, messages: s.messages.map(m => m.id === id ? { ...m, read: true } : m) })),
    setMessageStatus: (id, status) => setState(s => notify(
      log({ ...s, messages: s.messages.map(m => m.id === id ? { ...m, status, read: status !== 'new' } : m) },
        `Home-sampling request → ${status}`),
      status === 'booked' ? 'Your home-sampling visit is booked — our team will call to confirm the time.'
        : status === 'completed' ? 'Home sampling completed — your report will appear under Lab Reports.'
        : 'Your home-sampling request was updated.', 'lab')),
    replyMessage: (id, text) => setState(s => notify(
      log({ ...s, messages: s.messages.map(m => m.id === id ? { ...m, read: true, reply: text } : m) },
        'Hospital team replied to an inbox message'),
      `Hospital team replied: ${text}`, 'message')),

    /* Live chat threads — patient widget/portal and admin inbox share these */
    startThread: (name, phone) => {
      const id = 'thread-' + Date.now();
      setState(s => ({ ...s, chatThreads: [{ id, name, phone, unreadTeam: 0, unreadPatient: 0, messages: [] }, ...(s.chatThreads || [])] }));
      return id;
    },
    sendChat: (threadId, from, text) => setState(s => ({
      ...s,
      chatThreads: (s.chatThreads || []).map(t => t.id !== threadId ? t : {
        ...t,
        messages: [...t.messages, { from, text, at: now() }],
        unreadTeam: from === 'patient' ? (t.unreadTeam || 0) + 1 : t.unreadTeam,
        unreadPatient: from === 'team' ? (t.unreadPatient || 0) + 1 : t.unreadPatient,
      }),
    })),
    markThreadRead: (threadId, side) => setState(s => ({
      ...s,
      chatThreads: (s.chatThreads || []).map(t => t.id !== threadId ? t
        : { ...t, [side === 'team' ? 'unreadTeam' : 'unreadPatient']: 0 }),
    })),

    markNotificationsRead: () => setState(s => ({ ...s, notifications: (s.notifications || []).map(n => ({ ...n, read: true })) })),
    markNotificationRead: id => setState(s => ({ ...s, notifications: (s.notifications || []).map(n => n.id === id ? { ...n, read: true } : n) })),
    toggleDoctor: id => setState(s => log({ ...s, hiddenDoctors: (s.hiddenDoctors || []).includes(id) ? s.hiddenDoctors.filter(x => x !== id) : [...(s.hiddenDoctors || []), id] },
      `Doctor visibility toggled (${id})`)),
    setDoctorTiming: (id, timings) => setState(s => log({ ...s, doctorTimings: { ...(s.doctorTimings || {}), [id]: timings } },
      `Clinic timings updated for ${DOCTORS.find(d => d.id === id)?.name || id}`)),
    toggleDept: slug => setState(s => log({ ...s, hiddenDepts: s.hiddenDepts.includes(slug) ? s.hiddenDepts.filter(x => x !== slug) : [...s.hiddenDepts, slug] },
      `Department visibility toggled (${slug})`)),
    saveSite: site => setState(s => log({ ...s, site }, `Website announcement ${site.announcementOn ? 'published' : 'updated'}`)),
    saveSettings: settings => setState(s => ({ ...s, settings })),
  }), [state, toast]);
  return <Ctx.Provider value={value}>{children}{toast && <div className="toast" role="status">{toast}</div>}</Ctx.Provider>;
}
