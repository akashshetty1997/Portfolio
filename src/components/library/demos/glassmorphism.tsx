'use client';
import { useId, useState } from 'react';

export default function Glassmorphism() {
  const [blur, setBlur] = useState(14);
  const id = useId();
  return (
    <div className="gl" style={{ '--blur': `${blur}px` } as React.CSSProperties}>
      <span className="gl-b gl-b1 loop" aria-hidden="true" />
      <span className="gl-b gl-b2 loop" aria-hidden="true" />
      <span className="gl-b gl-b3 loop" aria-hidden="true" />
      <div className="gl-card">
        <p className="gl-top">Lisbon · Now</p>
        <p className="gl-temp">21°</p>
        <p className="gl-sub">Partly cloudy</p>
      </div>
      <div className="gl-ctl">
        <label htmlFor={id}>Background blur</label>
        <input id={id} type="range" min={0} max={28} value={blur} onChange={(e) => setBlur(+e.target.value)} />
        <output htmlFor={id}>{blur}px</output>
      </div>
    </div>
  );
}
