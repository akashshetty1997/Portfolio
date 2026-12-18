'use client';
import { useEffect, useRef, useState } from 'react';
import { chatRound } from '@/lib/motion';

const CHATS = ['Chat A', 'Chat B', 'Chat C', 'Chat D'];
const MEALS = [0, 2, 6];

export default function QueueDemo() {
  const [after, setAfter] = useState(false);
  const [slow, setSlow] = useState(3);
  const [meals, setMeals] = useState(2);
  const [t, setT] = useState<number | null>(null); // simulated seconds since "Send"; null before the first run
  const [said, setSaid] = useState('');
  const raf = useRef(0);
  const round = chatRound(after, slow, meals);
  const end = Math.max(...round.delivered);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  // A changed control clears the last run, so the lanes never show numbers from other settings.
  useEffect(() => { cancelAnimationFrame(raf.current); setT(null); setSaid(''); }, [after, slow, meals]);

  const send = () => {
    cancelAnimationFrame(raf.current);
    const others = round.delivered.slice(1);
    const lo = Math.min(...others), hi = Math.max(...others);
    const summary = `Chat A delivered in ${round.delivered[0]} s; the other chats in ${lo === hi ? lo : `${lo} to ${hi}`} s.` +
      (after ? ` The first push waits ${round.pushWait} s for a worker slot.` : '');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setT(end); setSaid(summary); return; }
    const t0 = performance.now();
    const tick = (now: number) => {
      const s = (now - t0) / 1000;
      setT(Math.min(s, end));
      if (s < end) raf.current = requestAnimationFrame(tick); else setSaid(summary);
    };
    setT(0); raf.current = requestAnimationFrame(tick);
  };

  const busy = !after && t !== null && t < round.delivered[0];
  const waiting = after && meals > 0 ? `${Math.max(meals - 2, 0)} meal jobs and ${CHATS.length} pushes waiting` : 'nothing waiting';
  return (
    <>
      <div className="qd-ctl">
        <div className="qd-seg" role="group" aria-label="Version">
          <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>Before: push on the socket thread</button>
          <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>After: push on Celery</button>
        </div>
        <label className="demo-range">Chat A’s notification provider: {slow} s
          <input type="range" min={0} max={5} step={0.5} value={slow} onChange={(e) => setSlow(+e.target.value)} />
        </label>
        <div className="qd-seg sm" role="group" aria-label="Meal-analysis jobs queued">
          <span>Meal-analysis jobs queued</span>
          {MEALS.map((m) => <button key={m} type="button" aria-pressed={meals === m} onClick={() => setMeals(m)}>{m}</button>)}
        </div>
      </div>

      <div className="qd">
        <ul className="qd-chats" aria-label="Chats">
          {CHATS.map((c, i) => {
            const d = round.delivered[i], done = t !== null && t >= d;
            return (
              <li key={c} className={t === null ? '' : done ? 'done' : 'wait'}>
                <b>{c}</b>{i === 0 && <small>slow provider</small>}
                <span>{t === null ? 'Ready' : done ? `Delivered in ${d.toFixed(2)} s` : 'Waiting…'}</span>
              </li>
            );
          })}
        </ul>
        <div className="qd-boxes">
          <div className={`qd-box${busy ? ' hot' : ''}`}>
            <b>Chat socket thread</b>
            <span>{busy ? "Busy with Chat A's push" : after ? 'Saves and sends messages only' : 'Free'}</span>
          </div>
          <div className={`qd-box${after && meals > 0 ? ' hot' : ''}`}>
            <b>Celery worker · 2 slots</b>
            <span className="qd-slots" aria-hidden="true">
              {[0, 1].map((s) => <i key={s} className={s < meals ? 'meal' : after && t !== null ? 'push' : ''}>{s < meals ? 'Meal' : after && t !== null ? 'Push' : 'Idle'}</i>)}
            </span>
            <span>{after ? `${waiting} · first push starts after ${round.pushWait} s` : "Pushes don't use the worker"}</span>
          </div>
        </div>
      </div>

      <div className="demo-bar">
        <button type="button" className="demo-btn" onClick={send}>Send a message from each chat</button>
      </div>
      <p className="sr-only" aria-live="polite">{said}</p>
      <p className="demo-out">Measured locally with a 5 s provider: the other chats waited <b>5.1 s</b> (median) before the change and <b>0.03 s</b> after.</p>
      <figcaption className="demo-note">
        Simulation in your browser: the timings above the button are illustrative, not measured. Meal-analysis jobs are set to 40 s each, an assumption. The shared thread is how our Django Channels version and setup behaved, not Channels in general.
      </figcaption>
    </>
  );
}
