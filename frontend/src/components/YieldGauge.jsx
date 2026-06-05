import { useState, useEffect, useRef } from "react";

/**
 * SVG arc gauge — needle and arc sweep from 0 → value on every result.
 * Uses rAF-driven interpolation so the counter ticks in lockstep with the needle.
 * Arc colour reflects confidence level.
 *
 * @param {{
 *   value:       number,               // t/ha (pre-converted)
 *   max?:        number,
 *   confidence?: "High"|"Medium"|"Low"
 * }} props
 */

// ── SVG geometry constants ────────────────────────────────────────────────────
const CX = 90;
const CY = 90;
const R  = 68;

function toRad(deg) { return (deg * Math.PI) / 180; }

function polarPoint(deg) {
  return {
    x: CX + R * Math.cos(toRad(deg - 90)),
    y: CY + R * Math.sin(toRad(deg - 90)),
  };
}

function arcPathStr(startDeg, endDeg) {
  const s = polarPoint(startDeg);
  const e = polarPoint(endDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${s.x.toFixed(3)} ${s.y.toFixed(3)} A ${R} ${R} 0 ${large} 1 ${e.x.toFixed(3)} ${e.y.toFixed(3)}`;
}

// ── Confidence colour map ─────────────────────────────────────────────────────
const CONF_COLORS = {
  High:   { start: "#5BE89A", end: "#1A7C3F", mid: "#27AE60" },
  Medium: { start: "#F5C56A", end: "#C47D0E", mid: "#E8A020" },
  Low:    { start: "#F87171", end: "#B91C1C", mid: "#E53E3E" },
};

// ── Easing ────────────────────────────────────────────────────────────────────
function easeOutExpo(t) {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

const DURATION_MS = 1100;

// ── Component ─────────────────────────────────────────────────────────────────
export function YieldGauge({ value, max = 12, confidence = "High" }) {
  const [display, setDisplay] = useState(0); // animated current value
  const frameRef  = useRef(null);
  const startRef  = useRef(null);
  const fromRef   = useRef(0);

  useEffect(() => {
    // Cancel any running animation
    if (frameRef.current) cancelAnimationFrame(frameRef.current);

    const from = fromRef.current; // start from wherever we currently are
    const to   = value;
    startRef.current = null;

    function tick(ts) {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = Math.min(elapsed / DURATION_MS, 1);
      const eased    = easeOutExpo(progress);

      const current = from + (to - from) * eased;
      fromRef.current = current;
      setDisplay(current);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
        setDisplay(to);
      }
    }

    frameRef.current = requestAnimationFrame(tick);
    return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
  }, [value]); // re-animate on every new prediction

  // ── Derived geometry ──────────────────────────────────────────────────────
  const pct      = Math.min(Math.max(display / max, 0), 1);
  const angleDeg = pct * 180;

  const needleTip = polarPoint(angleDeg);
  const needleLen = R - 14;
  const needleX2  = CX + needleLen * Math.cos(toRad(angleDeg - 90));
  const needleY2  = CY + needleLen * Math.sin(toRad(angleDeg - 90));

  const colors  = CONF_COLORS[confidence] ?? CONF_COLORS.High;
  const gradId  = `gaugeGrad-${confidence}`; // unique per variant

  return (
    <svg
      viewBox="0 0 180 110"
      style={{ width: "100%", maxWidth: 240 }}
      aria-label={`Yield: ${value.toFixed(2)} t/ha — ${confidence} confidence`}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stopColor={colors.start} />
          <stop offset="100%" stopColor={colors.end}   />
        </linearGradient>

        {/* Glow filter for the needle tip */}
        <filter id="tipGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Zone tick marks at 0%, 25%, 50%, 75%, 100% */}
      {[0, 45, 90, 135, 180].map((deg) => {
        const inner = polarPoint(deg);
        const outer = {
          x: CX + (R + 7) * Math.cos(toRad(deg - 90)),
          y: CY + (R + 7) * Math.sin(toRad(deg - 90)),
        };
        return (
          <line
            key={deg}
            x1={inner.x.toFixed(2)} y1={inner.y.toFixed(2)}
            x2={outer.x.toFixed(2)} y2={outer.y.toFixed(2)}
            stroke="rgba(255,255,255,0.18)"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        );
      })}

      {/* Background track */}
      <path
        d={arcPathStr(0, 180)}
        fill="none"
        stroke="rgba(255,255,255,0.07)"
        strokeWidth={11}
        strokeLinecap="round"
      />

      {/* Coloured fill arc — driven by rAF interpolation */}
      {pct > 0.005 && (
        <path
          d={arcPathStr(0, Math.max(0.5, angleDeg))}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={11}
          strokeLinecap="round"
        />
      )}

      {/* Glowing cap dot at arc tip */}
      {pct > 0.005 && (
        <circle
          cx={needleTip.x.toFixed(2)}
          cy={needleTip.y.toFixed(2)}
          r={5.5}
          fill={colors.mid}
          opacity={0.75}
          filter="url(#tipGlow)"
        />
      )}

      {/* Needle */}
      <line
        x1={CX} y1={CY}
        x2={needleX2.toFixed(3)}
        y2={needleY2.toFixed(3)}
        stroke="rgba(255,255,255,0.9)"
        strokeWidth={2.5}
        strokeLinecap="round"
      />

      {/* Pivot — outer ring + coloured centre */}
      <circle cx={CX} cy={CY} r={6}   fill="rgba(255,255,255,0.15)" />
      <circle cx={CX} cy={CY} r={4.5} fill="#fff" />
      <circle cx={CX} cy={CY} r={2.5} fill={colors.end} />

      {/* Live counter */}
      <text
        x={CX} y={106}
        textAnchor="middle"
        fontSize="21"
        fontWeight="700"
        fill="#fff"
        fontFamily="Inter,sans-serif"
      >
        {display.toFixed(2)}
      </text>

      {/* Unit label */}
      <text
        x={CX} y={88}
        textAnchor="middle"
        fontSize="8.5"
        fill="rgba(255,255,255,0.38)"
        fontFamily="Inter,sans-serif"
        fontWeight="600"
        letterSpacing="1.4"
      >
        T / HA
      </text>

      {/* Min / Max labels */}
      <text x={11}  y={103} fontSize="8.5" fill="rgba(255,255,255,0.22)" fontFamily="Inter,sans-serif">0</text>
      <text x={169} y={103} fontSize="8.5" fill="rgba(255,255,255,0.22)" fontFamily="Inter,sans-serif" textAnchor="end">{max}</text>
    </svg>
  );
}
