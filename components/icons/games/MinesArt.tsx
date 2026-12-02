export default function MinesArt() {
  const tiles = [];
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      tiles.push(
        <rect
          key={`${row}-${col}`}
          x={6 + col * 18}
          y={30 + row * 11}
          width={16}
          height={9.5}
          rx={2.4}
          fill={row === 0 ? "#6C4BE0" : "#5538C6"}
          stroke="#2A1660"
          strokeWidth="1"
        />
      );
    }
  }

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="crystal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#B6FBFF" />
          <stop offset="55%" stopColor="#4FD8F5" />
          <stop offset="100%" stopColor="#2E8BD8" />
        </linearGradient>
        <radialGradient id="minesGlow" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#7B5CFF" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#2A1660" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="64" height="64" rx="8" fill="#2A1660" />
      <circle cx="32" cy="24" r="26" fill="url(#minesGlow)" />

      {tiles}

      <path
        d="M26 10 L36 14 L40 24 L34 34 L24 32 L20 20 Z"
        fill="url(#crystal)"
        stroke="#D9FBFF"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M26 10 L30 22 L24 32" fill="none" stroke="#B6FBFF" strokeWidth="1" opacity="0.8" />
      <path d="M36 14 L30 22 L34 34" fill="none" stroke="#8FE9FF" strokeWidth="1" opacity="0.7" />

      <circle cx="47" cy="37" r="6.5" fill="#1B1B22" stroke="#0A0A0D" strokeWidth="1.4" />
      <circle cx="45" cy="35" r="1.6" fill="#fff" opacity="0.75" />
      <path d="M51 32c2-2 2-4 1-6" fill="none" stroke="#C9A06A" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M52 27l3-2-1 3 3 0-2 2 2 2-3 0 1 3-3-2-2 2 1-3-3 0 2-2-2-2 3 0z"
        fill="#FFD21F"
      />
    </svg>
  );
}
