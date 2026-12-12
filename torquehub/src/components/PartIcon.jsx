const paths = {
  brake: (
    <>
      <circle cx="32" cy="32" r="22" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="7" fill="none" stroke="currentColor" strokeWidth="2.5" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <line
          key={deg}
          x1="32"
          y1="32"
          x2={32 + 16 * Math.cos((deg * Math.PI) / 180)}
          y2={32 + 16 * Math.sin((deg * Math.PI) / 180)}
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.55"
        />
      ))}
    </>
  ),
  engine: (
    <>
      <rect x="14" y="24" width="26" height="20" rx="2" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <rect x="40" y="30" width="10" height="8" rx="1.5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <line x1="20" y1="24" x2="20" y2="17" stroke="currentColor" strokeWidth="2.5" />
      <line x1="28" y1="24" x2="28" y2="17" stroke="currentColor" strokeWidth="2.5" />
      <line x1="36" y1="24" x2="36" y2="17" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="20" cy="15" r="2" fill="currentColor" />
      <circle cx="28" cy="15" r="2" fill="currentColor" />
      <circle cx="36" cy="15" r="2" fill="currentColor" />
    </>
  ),
  spark: (
    <>
      <path d="M27 12 L37 12 L37 24 L41 24 L41 34 L23 34 L23 24 L27 24 Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="32" y1="34" x2="32" y2="46" stroke="currentColor" strokeWidth="2.5" />
      <path d="M27 46 L37 46 L34 52 L30 52 Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
    </>
  ),
  headlight: (
    <>
      <path d="M16 22 Q16 18 22 18 L40 18 Q48 22 48 32 Q48 42 40 46 L22 46 Q16 46 16 42 Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="24" y1="24" x2="40" y2="24" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      <line x1="24" y1="30" x2="42" y2="30" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      <line x1="24" y1="36" x2="40" y2="36" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      <line x1="24" y1="42" x2="36" y2="42" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
    </>
  ),
  filter: (
    <>
      <rect x="20" y="14" width="24" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M22 28 L26 50 L38 50 L42 28" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="25" y1="14" x2="25" y2="28" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
      <line x1="32" y1="14" x2="32" y2="28" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
      <line x1="39" y1="14" x2="39" y2="28" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
    </>
  ),
  battery: (
    <>
      <rect x="14" y="22" width="36" height="24" rx="2" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <line x1="22" y1="22" x2="22" y2="16" stroke="currentColor" strokeWidth="2.5" />
      <line x1="42" y1="22" x2="42" y2="16" stroke="currentColor" strokeWidth="2.5" />
      <line x1="24" y1="32" x2="32" y2="32" stroke="currentColor" strokeWidth="2.5" />
      <line x1="28" y1="28" x2="28" y2="36" stroke="currentColor" strokeWidth="2.5" />
      <line x1="36" y1="32" x2="44" y2="32" stroke="currentColor" strokeWidth="2.5" />
    </>
  ),
  suspension: (
    <>
      <line x1="32" y1="10" x2="32" y2="20" stroke="currentColor" strokeWidth="2.5" />
      <path d="M32 20 Q24 24 32 28 Q40 32 32 36 Q24 40 32 44" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <line x1="32" y1="44" x2="32" y2="54" stroke="currentColor" strokeWidth="2.5" />
      <rect x="26" y="6" width="12" height="6" rx="1" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <rect x="26" y="52" width="12" height="6" rx="1" fill="none" stroke="currentColor" strokeWidth="2.5" />
    </>
  ),
  tyre: (
    <>
      <circle cx="32" cy="32" r="20" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <circle cx="32" cy="32" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
      {[0, 72, 144, 216, 288].map((deg) => (
        <circle
          key={deg}
          cx={32 + 5.5 * Math.cos((deg * Math.PI) / 180)}
          cy={32 + 5.5 * Math.sin((deg * Math.PI) / 180)}
          r="1.6"
          fill="currentColor"
        />
      ))}
    </>
  ),
  mirror: (
    <>
      <path d="M18 26 Q18 18 28 18 L40 18 Q46 18 46 26 L46 34 Q46 42 40 42 L28 42 Q18 42 18 34 Z" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M30 42 L26 52 M34 42 L38 52" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
}

export default function PartIcon({ name, size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      {paths[name] || paths.engine}
    </svg>
  )
}
