import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Scene, { Safe } from './landing/Scene';
import { FlightLog, BookGauge, Timeline, Launch } from './landing/Overlays';
import { LINKS, NAV, HANGAR, BIO, LOG_STEP, TAXI, BOOK_STEP, GAME_STEP, LAST, LAUNCH_ROUTE } from './landing/config';
import BasicPage from './BasicPage';
import './TempLanding.css';

const isPhone = () => window.matchMedia('(max-width: 820px), (pointer: coarse) and (max-height: 600px)').matches;

export default function TempLanding({ onLaunchFlight }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [basic, setBasic] = useState(isPhone);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const dur = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1;

  const stepRef = useRef(0);
  const opened = useRef(false);
  const [cut, setCut] = useState(0); // fade when entering or leaving the taxi view
  const taxi = useRef(0); // 0 to 1 along the taxiway
  const go = useCallback((n) => {
    if (n === TAXI) taxi.current = stepRef.current > TAXI ? 1 : 0;
    if (n === TAXI || stepRef.current === TAXI) setCut((v) => v + 1);
    if (n) opened.current = true;
    stepRef.current = n;
    setStep(n);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => stepRef.current || go(HANGAR), 900);
    return () => clearTimeout(t);
  }, [ready, go]);

  useEffect(() => {
    if (basic) return;
    let lastMove = 0, lastWheel = 0;
    const input = (delta, fresh) => {
      const now = Date.now(), s = stepRef.current, d = Math.sign(delta);
      if (!opened.current || !d || now - lastMove < 900) return;
      if (s === TAXI) { // free scrolling, no snapping
        const end = d > 0 ? 1 : 0;
        if (taxi.current !== end) {
          taxi.current = Math.min(1, Math.max(0, taxi.current + delta / 5000));
          return;
        }
      }
      if (!fresh && now - lastMove < 1600) return;
      lastMove = now;
      go(Math.min(LAST, Math.max(0, s + d)));
    };
    const wheel = (e) => {
      const now = Date.now(), fresh = now - lastWheel > 180;
      lastWheel = now;
      const delta = e.deltaY * (e.deltaMode === 1 ? 33 : 1);
      if (Math.abs(delta) >= 4) input(delta, fresh);
    };
    const key = (e) => {
      const d = ['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key) ? 1
        : ['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key) ? -1 : 0;
      if (d) { e.preventDefault(); input(d * 300, true); }
    };
    window.addEventListener('wheel', wheel, { passive: true });
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('wheel', wheel); window.removeEventListener('keydown', key); };
  }, [basic, go]);

  const launch = useCallback(() => {
    if (onLaunchFlight) onLaunchFlight();
    else if (pathname === LAUNCH_ROUTE) setBasic(true);
    else navigate(LAUNCH_ROUTE);
  }, [onLaunchFlight, pathname, navigate]);

  if (basic) return <BasicPage />;

  return (
    <div className="fl-root">
      <Safe fallback={<BasicPage />}>
        <Scene step={step} taxi={taxi} dur={dur} onReady={() => setReady(true)} />
        {step === 0 && <p className="fl-title">{opened.current ? 'Scroll to open the hangar' : 'Pre-flight check...'}</p>}
        {step === HANGAR && <div className="fl-title"><h1 className="fl-sr">Cole Vanderkolk</h1><p>Scroll to taxi forward</p></div>}
        {step === BIO && (
          <div className="fl-bio">
            <h1>Western Washington University</h1>
            <h2>Computer Science, Class of June 2026</h2>
            <p>With a love of the outdoors, art and world creation, and a drive to live a life worth remembering.</p>
          </div>
        )}
        {step === LOG_STEP && <FlightLog />}
        {step === TAXI && <p className="fl-title">My goals. Scroll to taxi to the runway.</p>}
        {step === BOOK_STEP && <BookGauge />}
        {step === GAME_STEP && <Timeline />}
        {step === LAST && <Launch onLaunch={launch} />}
        {cut > 0 && <div className="fl-cut" key={cut} />}

        <nav className="fl-nav">
          <select aria-label="Jump to section" value="" onChange={(e) => { go(Number(e.target.value)); e.target.blur(); }}>
            <option value="" disabled>Skip to...</option>
            {NAV.map(([label, n]) => <option key={label} value={n}>{label}</option>)}
          </select>
          <button onClick={launch}>Start flying</button>
        </nav>
        <nav className="fl-links">
          {LINKS.map((l) => l.href
            ? <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
            : <span key={l.label} title="Coming soon">{l.label}</span>)}
        </nav>
      </Safe>
    </div>
  );
}
