/**
 * Reusable PlayWonder Toy Prism & Wonder Spark brand mark and wordmark.
 */
export function PlayWonderMark({ size = 38, className = '' }) {
  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        flexShrink: 0,
      }}
      aria-hidden="true"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 168 168"
        width={size}
        height={size}
        style={{ display: 'block', borderRadius: Math.round(size * 0.24) }}
      >
        <rect width="168" height="168" rx="40" fill="#0B1120" />
        <g transform="translate(84, 86)">
          <circle cx="0" cy="0" r="66" fill="#131C31" stroke="#1E293B" strokeWidth="2.5" />
          {/* Left Facet: Coral Orange */}
          <polygon points="0,8 -48,-17 -48,31 0,56" fill="#FF5A36" />
          {/* Right Facet: Electric Indigo */}
          <polygon points="0,8 48,-17 48,31 0,56" fill="#4F46E5" />
          {/* Top Facet: Vibrant Cyan */}
          <polygon points="0,-40 48,-17 0,8 -48,-17" fill="#06B6D4" />
          {/* Toy Block Studs */}
          <ellipse cx="-18" cy="-17" rx="9" ry="5" fill="#67E8F9" />
          <ellipse cx="18" cy="-17" rx="9" ry="5" fill="#67E8F9" />
          <ellipse cx="0" cy="-27" rx="9" ry="5" fill="#A5F3FC" />
          {/* Side Facet Ribbon Highlights */}
          <polygon points="-35,-1 -12,10 -12,34 -35,23" fill="#FF8A65" fillOpacity="0.45" />
          <polygon points="12,10 35,-1 35,23 12,34" fill="#818CF8" fillOpacity="0.45" />
          {/* Sunny Gold Wonder Spark */}
          <path d="M 0 -68 L 9 -45 L 30 -37 L 9 -30 L 0 -8 L -9 -30 L -30 -37 L -9 -45 Z" fill="#FBBF24" />
          <path d="M 0 -68 L 9 -45 L 30 -37 L 9 -30 L 0 -8 Z" fill="#F59E0B" />
          <circle cx="0" cy="-37" r="5" fill="#FFFBEB" />
          {/* Accent Sparks */}
          <circle cx="-50" cy="-42" r="4.5" fill="#38BDF8" />
          <circle cx="50" cy="-40" r="3.8" fill="#FF5A36" />
          <circle cx="48" cy="42" r="4" fill="#FBBF24" />
        </g>
      </svg>
    </span>
  );
}

export function PlayWonderWordmark({ suffix = '' }) {
  return (
    <>
      <span>PLAY</span>
      <span className="brand-wonder-accent">WONDER</span>
      {suffix ? <span> {suffix}</span> : null}
    </>
  );
}

export default PlayWonderMark;
