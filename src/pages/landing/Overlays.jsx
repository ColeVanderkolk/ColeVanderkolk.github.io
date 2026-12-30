import React from 'react';
import { BOOK, GAME, LOG } from './config';

// Illustrated placeholder glove. Swap the SVG for your own art any time.
const Hand = ({ kind }) => (
  <svg className={`fl-hand fl-hand-${kind}`} viewBox="0 0 200 260" aria-hidden="true">
    {kind === 'pencil' && <path d="M22 12 L112 138" stroke="#e8b923" strokeWidth="11" />}
    <path d="M70 260 L75 190 Q40 150 55 120 Q68 105 90 135 L95 105 Q108 90 118 110 Q132 98 142 118 Q160 110 165 135 L170 190 L160 260 Z" fill="#4a5340" stroke="#0B0F17" strokeWidth="4" />
    <path d="M74 215 H165" stroke="#BAD80A" strokeWidth="6" />
  </svg>
);

export function FlightLog() {
  return (
    <div className="fl-knee">
      <div className="fl-page">
        <p>Flight log</p>
        <h2>{LOG.place}</h2>
        <p>{LOG.when}</p>
        <p>{LOG.text}</p>
        <svg viewBox="0 0 60 60" width="60" aria-label="completed">
          <rect x="6" y="12" width="40" height="40" fill="none" stroke="#1A2230" strokeWidth="3" />
          <path className="fl-check" d="M13 31 L24 43 L55 6" />
        </svg>
      </div>
      <Hand kind="pencil" />
    </div>
  );
}

// The gauges themselves are screens inside the cockpit (see Scene.jsx)
export const BookGauge = () => (<>
  <p className="fl-sr">{BOOK.title}: {BOOK.current} of {BOOK.target} words, {BOOK.weekly} per week</p>
  <Hand kind="tap" />
</>);

export const Timeline = () => (<>
  <p className="fl-sr">{GAME.title}: target {GAME.target}, current phase {GAME.phase}</p>
  <Hand kind="watch" />
</>);

export const Launch = ({ onLaunch }) => (<>
  <button className="fl-launch" onClick={onLaunch}>Start flying</button>
  <Hand kind="stick" />
</>);
