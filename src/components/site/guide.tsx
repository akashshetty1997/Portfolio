import { Head } from './symbols';

// The single travelling Ember rig; playground.ts moves it between the .land points.
export function Ember({ facts, greeting = "", dizzy = "" }: { facts: readonly string[]; greeting?: string; dizzy?: string }) {
  return (
    <div id="ember" aria-hidden="true" data-pose="peek" data-facts={JSON.stringify(facts)} data-greeting={greeting} data-dizzy={dizzy}>
      <span className="say-b"></span>
      <svg className="ember" viewBox="0 0 160 172">
        <g className="flip">
          <g className="tl"><use href="#tail" x="98" y="70" width="60" height="94" /></g>
          <g className="bdy">
            <path d="M44 168 C38 124 56 100 80 100 C104 100 122 124 116 168Z" fill="#3A1D12" />
            <g className="ft"><ellipse cx="62" cy="166" rx="15" ry="6.5" fill="#2A140C" /><ellipse cx="98" cy="166" rx="15" ry="6.5" fill="#2A140C" /></g>
          </g>
          <g className="up">
            <g className="hg"><use className="hd" href="#head" x="20" y="0" width="120" height="104" /><use className="sc" href="#scarf" x="50" y="90" width="60" height="30" /></g>
            <g className="pw"><ellipse cx="50" cy="112" rx="16" ry="10" fill="#3A1D12" /><ellipse cx="110" cy="112" rx="16" ry="10" fill="#3A1D12" /></g>
          </g>
          <g className="aL"><path d="M58 116 C50 130 48 144 50 156" stroke="#2A140C" strokeWidth="14" strokeLinecap="round" fill="none" /></g>
          <g className="aR"><path d="M102 116 C110 130 112 144 110 156" stroke="#2A140C" strokeWidth="14" strokeLinecap="round" fill="none" /></g>
          <g className="bk">
            <path d="M80 132 L57 125 L57 150 L80 156Z" fill="#FFF8EF" stroke="#151413" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M80 132 L103 125 L103 150 L80 156Z" fill="#FFF8EF" stroke="#151413" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M62 133 l12 3 M62 139 l12 3 M86 136 l12 -3 M86 142 l12 -3" stroke="#B9B3A8" strokeWidth="1.6" />
          </g>
        </g>
        <g className="zz"><text x="124" y="20">z</text><text x="138" y="6">z</text></g>
      </svg>
    </div>
  );
}

type Mascot = { greeting: string; intro: string; tour: readonly { label: string; target: string; say: string }[] };

export function Tour({ mascot }: { mascot: Mascot }) {
  const steps = mascot.tour.filter((t) => t.say).map(({ target, say }) => ({ target, say }));
  return (
    <>
    {/* Guided tour: "Want the tour?" scrolls through these stops while Ember sums each one up; playground.ts drives it. */}
    <div id="tourbar" hidden role="region" aria-label="Guided tour" data-steps={JSON.stringify(steps)}>
      <Head />
      <p aria-live="polite"><small></small><span></span></p>
      <button className="nx" type="button">Next</button>
      <button className="st" type="button">Stop</button>
    </div>
    <div id="tour" popover="auto" role="dialog" aria-labelledby="tour-h">
      <div className="tcard">
        <header><Head /><div><b id="tour-h">{mascot.greeting}</b><p>{mascot.intro}</p></div></header>
        <ul>
          {mascot.tour.map((t) => <li key={t.target + t.label}><a href={t.target}>{t.label} <span aria-hidden="true">→</span></a></li>)}
        </ul>
        <button className="hide" type="button">Hide guide</button>
        <button className="x" type="button" popoverTarget="tour" popoverTargetAction="hide" aria-label="Close">×</button>
      </div>
    </div>
    </>
  );
}

export function VideoDialog() {
  return (
    <dialog id="vid" aria-labelledby="vid-cap">
      <div className="vbox">
        <div className="vframe"></div>
        <p className="vcap"><span id="vid-cap"></span><a className="ul" href="#" target="_blank" rel="noopener">Watch on YouTube ↗</a></p>
        <button className="x" type="button" aria-label="Close video">×</button>
      </div>
    </dialog>
  );
}
