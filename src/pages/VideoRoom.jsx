import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { HOSPITAL, doctorImage } from '../data';
import { Avatar, Icon, PageHero } from '../components';
import { useStore } from '../store';

/* Telehealth video room (demo). The doctor side is simulated with the
   consultant's real photo; your own camera is used locally via
   getUserMedia when you allow it — nothing is transmitted anywhere.
   A production build would connect a real WebRTC provider here. */
export default function VideoRoom() {
  const { ref } = useParams();
  const [params] = useSearchParams();
  const role = params.get('role') === 'admin' ? 'admin' : 'patient';
  const { appointments, allDoctors, setStatus, showToast } = useStore();
  const appt = appointments.find(a => a.ref === ref);
  const doctor = appt ? allDoctors.find(d => d.name === appt.doctor) : null;
  const doctorName = appt?.doctor || 'DHMC Consultant';
  const patientName = appt?.patient || 'Demo Patient';

  const [phase, setPhase] = useState('waiting'); // waiting | connecting | connected | ended
  const [mic, setMic] = useState(true);
  const [cam, setCam] = useState(true);
  const [speaker, setSpeaker] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [camState, setCamState] = useState('off'); // off | on | denied
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const chatRef = useRef(null);

  useEffect(() => () => { streamRef.current?.getTracks().forEach(t => t.stop()); }, []);
  useEffect(() => {
    if (phase !== 'connected') return;
    const iv = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(iv);
  }, [phase]);
  useEffect(() => { chatRef.current?.scrollTo({ top: 99999 }); }, [msgs, chatOpen]);

  const mmss = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const otherName = role === 'admin' ? patientName : doctorName;
  const otherSub = role === 'admin' ? 'Patient' : (appt?.department || 'Consultant');

  const join = async () => {
    setPhase('connecting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCamState('on');
    } catch { setCamState('denied'); }
    setTimeout(() => {
      setPhase('connected');
      setMsgs([{ from: 'them', text: role === 'admin'
        ? `Assalam-o-Alaikum, this is ${patientName}. I have joined the video consultation.`
        : `Assalam-o-Alaikum, I am ${doctorName}. Thank you for joining — how can I help you today?` }]);
    }, 1400);
  };
  const toggleMic = () => { setMic(m => { streamRef.current?.getAudioTracks().forEach(t => { t.enabled = !m; }); return !m; }); };
  const toggleCam = () => { setCam(c => { streamRef.current?.getVideoTracks().forEach(t => { t.enabled = !c; }); return !c; }); };
  const end = () => { streamRef.current?.getTracks().forEach(t => t.stop()); setPhase('ended'); };
  const send = e => {
    e.preventDefault();
    const t = text.trim(); if (!t) return;
    setText(''); setMsgs(m => [...m, { from: 'me', text: t }]);
    setTimeout(() => setMsgs(m => [...m, { from: 'them', text: role === 'admin'
      ? 'Thank you, doctor. I will follow the advice and book a follow-up if needed.'
      : 'Noted, thank you. Please also upload any recent reports in the patient portal so I can review them.' }]), 1100);
  };

  if (phase === 'ended') return <>
    <PageHero eyebrow="Video consultation" title={<>Call <em>ended</em></>} />
    <section className="section"><div className="wrap" style={{ maxWidth: 760 }}>
      <div className="panel" style={{ textAlign: 'center' }}>
        <span className="chip">Duration {mmss(seconds)} · Ref {ref}</span>
        <h3 style={{ margin: '18px 0 8px', fontSize: '1.5rem' }}>{doctorName} · {appt?.department || 'DHMC'}</h3>
        <p className="lead">{patientName} — {appt?.date} at {appt?.time}</p>
        <div className="notice" style={{ textAlign: 'left', marginTop: 18 }}>
          <b>Consultation summary (demo):</b> visit completed over video. Any prescription or follow-up
          advice from your consultant will appear in the patient portal under <b>Prescriptions &amp; records</b>.
          This demo room does not record or transmit the call. For urgent symptoms call {HOSPITAL.phone}.
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 24 }}>
          {role === 'admin' && appt?.status !== 'Completed' &&
            <button className="btn btn-gold" onClick={() => { setStatus(ref, 'Completed'); showToast('Appointment marked completed'); }}>Mark appointment completed</button>}
          <Link className="btn btn-pine" to={role === 'admin' ? '/admin' : '/portal'}>{role === 'admin' ? 'Back to admin' : 'Back to patient portal'}</Link>
          <Link className="btn btn-ghost" to="/book">Book follow-up</Link>
        </div>
      </div>
    </div></section>
  </>;

  return <>
    <PageHero eyebrow="Video consultation · demo room" title={<>{role === 'admin' ? 'Consultation with ' : 'Video visit with '}<em>{otherName}</em></>}
      lead={appt ? `${appt.department} · ${appt.date} at ${appt.time} · Ref ${appt.ref}. Your camera stays on this device in the demo — nothing is transmitted.` : 'Demo video room.'} />
    <section className="section" style={{ paddingTop: 34 }}><div className="wrap">
      <div className={`video-layout ${chatOpen ? 'with-chat' : ''}`}>
        <div className="video-stage">
          <div className="video-main">
            {role === 'patient' && doctor && doctorImage(doctor)
              ? <img src={doctorImage(doctor)} alt={doctorName} />
              : <div className="video-avatar"><Avatar name={otherName} size={190} /></div>}
            <div className="video-name">
              <b>{otherName}</b><small>{otherSub}</small>
            </div>
            <span className={`video-status ${phase}`}>
              {phase === 'waiting' && 'Waiting to join'}
              {phase === 'connecting' && 'Connecting…'}
              {phase === 'connected' && `● Connected · ${mmss(seconds)}`}
            </span>
            <div className="video-self" aria-label="Your camera preview">
              <video ref={videoRef} autoPlay muted playsInline style={{ display: camState === 'on' && cam ? 'block' : 'none' }} />
              {(camState !== 'on' || !cam) && <div className="video-self-off">
                <Avatar name={role === 'admin' ? 'DHMC Team' : patientName} size={64} />
                <small>{camState === 'denied' ? 'Camera unavailable' : cam ? 'Camera preview' : 'Camera off'}</small>
              </div>}
              <span className="video-self-tag">{role === 'admin' ? 'DHMC team (you)' : 'You'}{!mic ? ' · muted' : ''}</span>
            </div>
            {phase !== 'connected' && <div className="video-overlay">
              <h3>{phase === 'waiting' ? 'Ready to join your video consultation?' : 'Connecting you securely…'}</h3>
              <p>{phase === 'waiting'
                ? 'We will ask for camera and microphone permission. If you decline, you can still join with your avatar.'
                : `Joining ${otherName} — please wait a moment.`}</p>
              {phase === 'waiting' && <button className="btn btn-gold" onClick={join}><Icon name="chat" size={18} /> Join video call</button>}
            </div>}
          </div>
          <div className="video-controls">
            <button className={`vc-btn ${mic ? '' : 'off'}`} onClick={toggleMic} aria-pressed={!mic} title={mic ? 'Mute microphone' : 'Unmute microphone'}>
              <Icon name="mic" size={21} /><small>{mic ? 'Mic on' : 'Muted'}</small></button>
            <button className={`vc-btn ${cam ? '' : 'off'}`} onClick={toggleCam} aria-pressed={!cam} title={cam ? 'Turn camera off' : 'Turn camera on'}>
              <Icon name="video" size={21} /><small>{cam ? 'Camera' : 'Cam off'}</small></button>
            <button className={`vc-btn ${speaker ? '' : 'off'}`} onClick={() => setSpeaker(s => !s)} aria-pressed={!speaker} title="Toggle speaker">
              <Icon name="volume" size={21} /><small>Speaker</small></button>
            <button className={`vc-btn ${chatOpen ? 'on' : ''}`} onClick={() => setChatOpen(o => !o)} aria-pressed={chatOpen} title="In-call chat">
              <Icon name="chat" size={21} /><small>Chat</small></button>
            <button className="vc-btn end" onClick={end} title="End call">
              <Icon name="phone" size={21} /><small>End call</small></button>
          </div>
          <p className="video-note">Demo telehealth room — the consultant side is simulated and no audio/video leaves this device.
            In production this connects to a secure WebRTC service. Emergency? Call {HOSPITAL.phone}.</p>
        </div>
        {chatOpen && <aside className="video-chat" aria-label="In-call chat">
          <div className="video-chat-head"><b>In-call chat</b><small>{otherName}</small></div>
          <div className="chat-body" ref={chatRef} style={{ flex: 1 }}>
            {msgs.length === 0 && <div className="msg">Messages you send during the call appear here.</div>}
            {msgs.map((m, i) => <div key={i} className={`msg ${m.from === 'me' ? 'me' : ''}`}>{m.text}</div>)}
          </div>
          <form className="chat-foot" onSubmit={send}>
            <input value={text} onChange={e => setText(e.target.value)} placeholder="Type a message…" aria-label="In-call chat message" />
            <button className="btn btn-pine btn-sm" type="submit">Send</button>
          </form>
        </aside>}
      </div>
    </div></section>
  </>;
}
