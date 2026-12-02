export default function HelmetIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="helmet">
      <defs>
        <radialGradient id="helmetGold" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFE9A3" />
          <stop offset="60%" stopColor="#F2C94C" />
          <stop offset="100%" stopColor="#C9971B" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="30" r="21" fill="#5A1208" />
      <circle cx="32" cy="30" r="19" fill="url(#helmetGold)" opacity="0.25" />
      <path
        d="M25 13c6-5 15-4 19 3-4-1-8 1-10 5-2-4-5-7-9-8z"
        fill="#C8102E"
        stroke="#7A0A18"
        strokeWidth="1.2"
      />
      <path
        d="M19 35c0-9 6-16 14-16s14 7 14 16v6H19z"
        fill="url(#helmetGold)"
        stroke="#8A5A00"
        strokeWidth="1.6"
      />
      <path d="M23 33h20v6H23z" fill="#8A5A00" opacity="0.55" />
      <path d="M27 39l-2 11h7l1-11z" fill="url(#helmetGold)" stroke="#8A5A00" strokeWidth="1.4" />
      <path d="M36 39l2 11h-6l-1-11z" fill="#D9A62E" stroke="#8A5A00" strokeWidth="1.2" />
      <circle cx="46" cy="31" r="3" fill="none" stroke="#8A5A00" strokeWidth="1.6" />
    </svg>
  );
}
