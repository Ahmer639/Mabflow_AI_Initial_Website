import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  CalendarCheck2,
  Check,
  Clock3,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';

type Phase = 'idle' | 'incoming' | 'typing' | 'replied' | 'choosing' | 'booked' | 'reminders';

type Patient = {
  id: string;
  name: string;
  initials: string;
  treatment: string;
  interest: string;
  incoming: string;
  reply: string;
};

const patients: Patient[] = [
  { id: 'sofia', name: 'Sofia', initials: 'S', treatment: 'Botox', interest: 'Botox interest', incoming: 'Hi! Do you have any Botox openings this week?', reply: 'Hi Sofia! Glad you reached out. We have a few Botox consult openings this week. Which works best for you?' },
  { id: 'marcus', name: 'Marcus', initials: 'M', treatment: 'Laser Hair Removal', interest: 'Laser Hair Removal', incoming: 'Looking into laser hair removal pricing. Can someone reach out?', reply: 'Hi Marcus! Happy to help with laser hair removal. We offer free consults to map out a plan. Which time suits you?' },
  { id: 'priya', name: 'Priya', initials: 'P', treatment: 'Dermal Filler', interest: 'Dermal Filler', incoming: "I've been thinking about lip filler. Do you do consultations?", reply: 'Hi Priya! Yes, we do a full facial assessment before any filler. We have consult slots below — want to grab one?' },
];

const slots = ['Thu · 3:30 PM', 'Fri · 11:00 AM', 'Sat · 9:15 AM'];
const reminders = [
  { label: '48 hr reminder', detail: 'Sent · "C" confirmed', status: 'sent' },
  { label: '24 hr reminder', detail: 'Sent · "C" confirmed', status: 'sent' },
  { label: '2 hr reminder', detail: 'Queued · inbound', status: 'queued' },
];

const flowSteps = [
  { number: '01', title: 'Lead captured', icon: Users },
  { number: '02', title: 'Instant <60s SMS', icon: MessageSquareText },
  { number: '03', title: 'Appointment booked', icon: CalendarCheck2 },
  { number: '04', title: 'Automated reminders', icon: Clock3 },
];

const activeForPhase: Record<Phase, number> = {
  idle: -1, incoming: 0, typing: 1, replied: 1, choosing: 1, booked: 2, reminders: 3,
};

function FlowSimulator() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [patient, setPatient] = useState<Patient>(patients[0]);
  const [slot, setSlot] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const timers = useRef<number[]>([]);

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const addTimer = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const reset = useCallback(() => {
    clearTimers();
    setPhase('idle');
    setSlot(null);
    setElapsed(0);
  }, []);

  const finishSlot = (chosen: string) => {
    setSlot(chosen);
    setPhase('booked');
    addTimer(() => setPhase('reminders'), 1900);
  };

  const start = (selected: Patient) => {
    clearTimers();
    setPatient(selected);
    setSlot(null);
    setElapsed(0);
    setPhase('incoming');
    addTimer(() => setPhase('typing'), 1400);
    addTimer(() => setPhase('replied'), 2900);
  };

  useEffect(() => {
    if (phase !== 'incoming' && phase !== 'typing') return;
    setElapsed((prev) => prev + 1);
    const id = window.setTimeout(() => setElapsed((prev) => prev + 1), 1000);
    return () => clearTimeout(id);
  }, [phase, elapsed]);

  useEffect(() => () => clearTimers(), []);

  const activeIndex = activeForPhase[phase];
  const running = phase === 'incoming' || phase === 'typing';

  return (
    <div className="flow-card">
      <div className="flow-top">
        <div>
          <span className="live-label"><i /> LIVE SYSTEM PREVIEW</span>
          <h3>Patient conversion flow</h3>
        </div>
        <span className="flow-time">
          {running ? <>{elapsed}s <span className="green-dot" /></> : phase === 'replied' || phase === 'choosing' || phase === 'booked' || phase === 'reminders' ? <>Completed in {Math.max(elapsed, 47)}s <span className="green-dot" /></> : <>Ready <span className="green-dot" /></>}
        </span>
      </div>

      <div className="flow-steps">
        {flowSteps.map((step, index) => {
          const Icon = step.icon;
          const done = phase !== 'idle' && index < activeIndex;
          const active = index === activeIndex;
          return (
            <div className={`flow-step ${active ? 'step-active' : ''} ${done ? 'step-done' : ''}`} key={step.number}>
              <div className="step-icon">{done ? <Check size={16} /> : <Icon size={17} />}</div>
              <div className="step-copy">
                <span>{step.number} / {step.title}</span>
                <small>{index === 1 && running ? 'Reply sending...' : index === 1 && phase === 'replied' ? 'Reply sent to ' + patient.name : index === 2 && phase === 'booked' ? slot + ' secured' : index === 3 && phase === 'reminders' ? 'No-show protection active' : ['', 'New ' + patient.treatment + ' inquiry', 'Personalized response', 'Calendar slot secured', 'No-show protection active'][index]}</small>
              </div>
              {index < flowSteps.length - 1 && <div className={`flow-line ${phase !== 'idle' && index < activeIndex ? 'line-done' : active ? 'line-active' : ''}`} />}
            </div>
          );
        })}
      </div>

      {phase === 'idle' && (
        <div className="sim-panel">
          <p className="sim-hint">Pick a patient to simulate an inbound inquiry:</p>
          <div className="patient-picker">
            {patients.map((p) => (
              <button key={p.id} className={`patient-chip ${patient.id === p.id ? 'chip-active' : ''}`} onClick={() => setPatient(p)}>
                <span className="chip-avatar">{p.initials}</span>
                <span><b>{p.name}</b><small>{p.interest}</small></span>
              </button>
            ))}
          </div>
          <button className="simulate-button" onClick={() => start(patient)}>
            <Sparkles size={16} /> Simulate Inbound Patient
          </button>
        </div>
      )}

      {(phase === 'incoming' || phase === 'typing' || phase === 'replied' || phase === 'choosing') && (
        <div className="chat-thread">
          <div className="chat-bubble chat-incoming">
            <span className="chat-avatar">{patient.initials}</span>
            <div>
              <span>{patient.name} · {patient.treatment}</span>
              <p>{patient.incoming}</p>
            </div>
          </div>
          {phase === 'typing' && (
            <div className="chat-bubble chat-outgoing chat-typing">
              <span className="chat-avatar bot">AI</span>
              <div><span>MabFlow System</span><div className="typing-dots"><i /><i /><i /></div></div>
            </div>
          )}
          {(phase === 'replied' || phase === 'choosing') && (
            <>
              <div className="chat-bubble chat-outgoing">
                <span className="chat-avatar bot">AI</span>
                <div><span>MabFlow System</span><p>{patient.reply}</p>
                  {phase === 'replied' && (
                    <div className="slot-options">
                      {slots.map((s) => <button key={s} className="slot-button" onClick={() => { setPhase('choosing'); finishSlot(s); }}>{s}</button>)}
                    </div>
                  )}
                </div>
              </div>
              {phase === 'choosing' && <div className="chat-bubble chat-incoming"><span className="chat-avatar">{patient.initials}</span><div><span>{patient.name}</span><p>Thursday 3:30 PM works. Book it.</p></div></div>}
            </>
          )}
        </div>
      )}

      {(phase === 'booked' || phase === 'reminders') && (
        <div className="booked-panel">
          <div className="booked-card">
            <div className="booked-icon"><CalendarCheck2 size={18} /></div>
            <div>
              <span>Appointment booked</span>
              <strong>{patient.name} · {patient.treatment}</strong>
              <small>{slot} · Consult confirmed</small>
            </div>
          </div>
          {phase === 'reminders' && (
            <div className="reminder-sequence">
              <span className="reminder-title"><Bell size={13} /> 3-Touch no-show protection</span>
              {reminders.map((r) => (
                <div className="reminder-row" key={r.label}>
                  <span className={`reminder-dot ${r.status === 'sent' ? 'dot-sent' : 'dot-queued'}`} />
                  <span className="reminder-label">{r.label}</span>
                  <small>{r.detail}</small>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {phase !== 'idle' && (
        <button className="simulate-button simulate-again" onClick={reset}>
          <RotateCcw size={15} /> Run Another Patient
        </button>
      )}
    </div>
  );
}

export default FlowSimulator;
