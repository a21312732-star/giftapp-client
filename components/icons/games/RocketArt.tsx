export default function RocketArt() {
  const stars = [
    [10, 8],
    [22, 5],
    [52, 9],
    [58, 20],
    [12, 24],
    [46, 4],
    [6, 40],
    [58, 44],
    [50, 30],
    [18, 14],
  ];

  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="planet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2FB89A" />
          <stop offset="100%" stopColor="#146B63" />
        </linearGradient>
        <linearGradient id="flame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFD21F" />
          <stop offset="100%" stopColor="#FF6B00" />
        </linearGradient>
      </defs>

      <rect width="64" height="64" rx="8" fill="#0B0A2A" />

      {stars.map(([x, y], index) => (
        <circle key={index} cx={x} cy={y} r={index % 3 === 0 ? 1.1 : 0.7} fill="#FFE9A3" opacity="0.8" />
      ))}

      <circle cx="12" cy="56" r="19" fill="url(#planet)" opacity="0.9" />
      <path d="M-4 44c10 4 26 6 40 2" fill="none" stroke="#8FE9C8" strokeWidth="1" opacity="0.35" />
      <circle cx="12" cy="56" r="25" fill="none" stroke="#7B5CFF" strokeWidth="1" opacity="0.35" />

      <g transform="rotate(-28 36 28)">
        <path d="M31 30h10l-2 14h-6z" fill="#E6E9F2" />
        <path
          d="M36 8c6 5 8 14 5 24H31C28 22 30 13 36 8z"
          fill="#F4F6FB"
          stroke="#C9CEDC"
          strokeWidth="1"
        />
        <path d="M36 8c4 3 6 8 6 13H30c0-5 2-10 6-13z" fill="#C8102E" />
        <circle cx="36" cy="24" r="3.4" fill="#2E8BD8" stroke="#0B0A2A" strokeWidth="1.2" />
        <path d="M31 30l-7 8 8-2z" fill="#C8102E" />
        <path d="M41 30l7 8-8-2z" fill="#C8102E" />
        <path d="M33 44h6l-3 9z" fill="url(#flame)" />
        <path d="M35 44h2l-1 5z" fill="#FFF3B0" opacity="0.9" />
      </g>
    </svg>
  );
}
