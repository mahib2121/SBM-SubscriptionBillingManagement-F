/**
 * The footer's giant LEDGERLY wordmark. A resting outline in the border colour, and a lit copy in
 * the primary colour that shows only through a band with wavy edges. The band sweeps left to
 * right (CSS `wordmark-wave` in globals.css); with reduced motion it rests over the middle.
 * Solid fills only, colours from tokens, so it follows the theme. Decorative: aria-hidden.
 */

// A 300-unit band whose left and right edges are sine-like waves (Q, then smooth T curves).
const WAVE_BAND =
  "M0 -20 Q28 5 0 30 T0 80 T0 130 T0 180 T0 230 H300 Q272 205 300 180 T300 130 T300 80 T300 30 T300 -20 Z";

const TEXT = { x: 172, y: 146, textLength: 1024, fontSize: 150 } as const;

function Mark({ className, glyph }: { className: string; glyph: string }) {
  return (
    <>
      <rect x="4" y="22" width="136" height="136" rx="36" className={className} />
      <path d="M50 56V122H100" fill="none" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" className={glyph} />
    </>
  );
}

function Word({ className }: { className: string }) {
  return (
    <text
      {...TEXT}
      lengthAdjust="spacing"
      className={`font-sans font-bold ${className}`}
    >
      LEDGERLY
    </text>
  );
}

export function WaveWordmark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 180"
      aria-hidden
      focusable="false"
      className={className}
    >
      <defs>
        <mask id="ledgerly-wordmark-wave" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="180">
          <path d={WAVE_BAND} fill="white" className="wordmark-wave" />
        </mask>
      </defs>

      {/* At rest: an outline in the border colour. */}
      <g strokeWidth="2">
        <Mark className="fill-none stroke-border" glyph="stroke-border" />
        <Word className="fill-none stroke-border" />
      </g>

      {/* Lit: the same shapes in primary, seen only through the moving band. */}
      <g mask="url(#ledgerly-wordmark-wave)" strokeWidth="2.5">
        <Mark className="fill-primary/20 stroke-primary" glyph="stroke-foreground" />
        <Word className="fill-primary/15 stroke-primary" />
      </g>
    </svg>
  );
}
