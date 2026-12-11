// Ember's shared parts, drawn once and reused by the nav, the tour card and the travelling rig.
export function Symbols() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <symbol id="head" viewBox="0 0 120 104">
          <g className="earL"><path d="M14 38 C8 18 16 4 30 6 C40 8 46 18 48 26Z" fill="#C8532A" /><path d="M20 32 C18 20 23 13 31 14 C37 15 40 21 41 26Z" fill="#3A1D12" /></g>
          <g className="earR"><path d="M106 38 C112 18 104 4 90 6 C80 8 74 18 72 26Z" fill="#C8532A" /><path d="M100 32 C102 20 97 13 89 14 C83 15 80 21 79 26Z" fill="#3A1D12" /></g>
          <ellipse cx="60" cy="58" rx="50" ry="41" fill="#C8532A" />
          <path d="M12 64 C12 50 22 44 32 48 C40 52 42 64 36 74 C30 84 14 80 12 64Z" fill="#FFF8EF" /><path d="M108 64 C108 50 98 44 88 48 C80 52 78 64 84 74 C90 84 106 80 108 64Z" fill="#FFF8EF" />
          <ellipse cx="43" cy="39" rx="7" ry="4.5" fill="#FFF8EF" /><ellipse cx="77" cy="39" rx="7" ry="4.5" fill="#FFF8EF" />
          <path d="M44 66 C44 58 50 54 52 60 L54 82 C48 82 44 76 44 66Z M76 66 C76 58 70 54 68 60 L66 82 C72 82 76 76 76 66Z" fill="#8E3416" />
          <ellipse cx="60" cy="80" rx="18" ry="14" fill="#FFF8EF" />
          <g className="eyes">
            <g className="blink"><ellipse cx="45" cy="57" rx="5.5" ry="6.5" fill="#151413" /><ellipse cx="75" cy="57" rx="5.5" ry="6.5" fill="#151413" /></g>
            <circle cx="47" cy="54.5" r="1.8" fill="#fff" /><circle cx="77" cy="54.5" r="1.8" fill="#fff" />
          </g>
          <path d="M54 72 Q60 69 66 72 Q63 78 60 78 Q57 78 54 72Z" fill="#151413" />
          <path d="M53 84 Q56.5 87.5 60 84 Q63.5 87.5 67 84" stroke="#151413" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </symbol>
        <symbol id="scarf" viewBox="0 0 80 40">
          <path d="M4 6 Q40 20 76 6 L68 16 Q40 28 12 16Z" fill="#151413" /><path d="M34 18 L28 38 L42 30 L50 38 L46 18Z" fill="#151413" /><circle cx="40" cy="19" r="5" fill="#2A2826" />
        </symbol>
        <symbol id="tail" viewBox="0 0 80 120">
          <path d="M18 116 C2 84 6 40 30 18 C44 6 64 8 70 20 C76 34 58 40 48 56 C38 72 40 96 46 116Z" fill="#C8532A" />
          <path d="M12 86 C22 90 34 90 42 84 M18 56 C28 62 40 62 48 56 M34 28 C44 34 56 34 64 28" stroke="#8E3416" strokeWidth="9" fill="none" strokeLinecap="round" />
        </symbol>
      </defs>
    </svg>
  );
}

export function Head() {
  return (
    <svg viewBox="0 0 120 104" aria-hidden="true">
      <use href="#head" />
    </svg>
  );
}
