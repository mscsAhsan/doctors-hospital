import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEPARTMENTS, DOCTORS } from './data';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);
const KEY = 'dhmc-state-v1';

const seed = () => ({
  appointments: [
    { ref: 'DHMC-8K2P4Q', department: 'Heart & Vascular', doctor: DOCTORS[0]?.name || 'Consultant Cardiologist', date: offset(2), time: '11:30 AM', patient: 'Demo Patient', phone: '0300-0000000', status: 'Scheduled', demo: true },
    { ref: 'DHMC-3M7X1A', department: 'Radiology & Diagnostics', doctor: 'Radiology Department', date: offset(5), time: '09:00 AM', patient: 'Demo Patient', phone: '0300-0000000', status: 'Requested', demo: true },
  ],
  messages: [
    { id: 1, from: 'Demo Patient', text: 'Assalam-o-Alaikum, I want to ask about MRI timings.', read: false, demo: true },
  ],
  hiddenDepts: [], hiddenDoctors: [],
  settings: { name: 'Demo Patient', phone: '0300-0000000', email: 'patient@example.com', reminders: true },
});
function offset(days) { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); }
export const makeRef = () => 'DHMC-' + Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 31)]).join('');

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) return { ...seed(), ...JSON.parse(raw) }; } catch {}
    return seed();
  });
  const [toast, setToast] = useState('');
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }, [state]);
  const showToast = msg => { setToast(msg); setTimeout(() => setToast(''), 3600); };
  const value = useMemo(() => ({
    ...state,
    departments: DEPARTMENTS.filter(d => !state.hiddenDepts.includes(d.slug)),
    allDepartments: DEPARTMENTS,
    doctors: DOCTORS.filter(d => !(state.hiddenDoctors || []).includes(d.id)),
    allDoctors: DOCTORS,
    hiddenDoctors: state.hiddenDoctors || [],
    toast, showToast,
    addAppointment: a => setState(s => ({ ...s, appointments: [a, ...s.appointments] })),
    setStatus: (ref, status) => setState(s => ({ ...s, appointments: s.appointments.map(a => a.ref === ref ? { ...a, status } : a) })),
    addMessage: m => setState(s => ({ ...s, messages: [{ id: Date.now(), read: false, ...m }, ...s.messages] })),
    markRead: id => setState(s => ({ ...s, messages: s.messages.map(m => m.id === id ? { ...m, read: true } : m) })),
    toggleDoctor: id => setState(s => ({ ...s, hiddenDoctors: (s.hiddenDoctors || []).includes(id) ? s.hiddenDoctors.filter(x => x !== id) : [...(s.hiddenDoctors || []), id] })),
    reschedule: (ref, date, time) => setState(s => ({ ...s, appointments: s.appointments.map(a => a.ref === ref ? { ...a, date, time, status: 'Requested' } : a) })),
    toggleDept: slug => setState(s => ({ ...s, hiddenDepts: s.hiddenDepts.includes(slug) ? s.hiddenDepts.filter(x => x !== slug) : [...s.hiddenDepts, slug] })),
    saveSettings: settings => setState(s => ({ ...s, settings })),
  }), [state, toast]);
  return <Ctx.Provider value={value}>{children}{toast && <div className="toast" role="status">{toast}</div>}</Ctx.Provider>;
}
