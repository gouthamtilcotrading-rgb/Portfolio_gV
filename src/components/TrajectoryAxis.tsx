import { useState, useEffect, useCallback, useMemo, type KeyboardEvent } from 'react';

/* ────────────────────────────────────────────────────────────
 *  TrajectoryAxis — SVG horizontal timeline with gliding marker
 * ──────────────────────────────────────────────────────────── */

interface TrajectoryAxisProps {
  total: number;
  activeIndex: number;
  years: (string | undefined)[];
  onNodeClick: (index: number) => void;
}

const AXIS_H = 80;
const PAD_X = 40;              // horizontal padding inside the SVG
const VIEWBOX_W = 960;         // virtual coordinate width
const INNER_W = VIEWBOX_W - PAD_X * 2;

export default function TrajectoryAxis({
  total,
  activeIndex,
  years,
  onNodeClick,
}: TrajectoryAxisProps) {
  /* ── reduced-motion preference ── */
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  /* ── helpers ── */
  const nodeX = useCallback(
    (i: number) => PAD_X + (total <= 1 ? INNER_W / 2 : (i / (total - 1)) * INNER_W),
    [total],
  );

  const baselineY = 34;

  /* ── defs: glow filter ── */
  const glowId = 'axis-glow';

  /* memoised active X */
  const activeX = useMemo(() => nodeX(activeIndex), [nodeX, activeIndex]);

  const handleNodeKey = useCallback(
    (i: number) => (e: KeyboardEvent<SVGGElement>) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onNodeClick(i);
      }
    },
    [onNodeClick],
  );

  return (
    <svg
      viewBox={`0 0 ${VIEWBOX_W} ${AXIS_H}`}
      width="100%"
      height={AXIS_H}
      role="img"
      aria-label="Project timeline axis"
      style={{ display: 'block', overflow: 'visible', userSelect: 'none' }}
    >
      {/* ── defs ── */}
      <defs>
        <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
        </filter>
      </defs>

      {/* ── baseline ── */}
      <line
        x1={PAD_X}
        y1={baselineY}
        x2={VIEWBOX_W - PAD_X}
        y2={baselineY}
        stroke="var(--hairline)"
        strokeWidth={1.5}
      />

      {/* ── ticks & labels ── */}
      {Array.from({ length: total }, (_, i) => {
        const cx = nodeX(i);
        return (
          <g key={`tick-${i}`}>
            {/* tick */}
            <line
              x1={cx}
              y1={baselineY - 6}
              x2={cx}
              y2={baselineY + 6}
              stroke="var(--hairline)"
              strokeWidth={1.2}
            />

            {/* year label */}
            {years[i] && (
              <text
                x={cx}
                y={baselineY + 24}
                textAnchor="middle"
                fill="var(--ink-muted)"
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: '11px',
                  letterSpacing: '0.04em',
                }}
              >
                {years[i]}
              </text>
            )}
          </g>
        );
      })}

      {/* ── gliding halo (behind marker) ── */}
      <circle
        cx={activeX}
        cy={baselineY}
        r={20}
        fill="var(--accent)"
        opacity={0.15}
        filter={`url(#${glowId})`}
        style={{
          transition: reducedMotion ? 'none' : `cx var(--dur-glide) var(--ease-glide)`,
        }}
      />

      {/* ── gliding marker ── */}
      <circle
        cx={activeX}
        cy={baselineY}
        r={10}
        fill="var(--accent)"
        style={{
          transition: reducedMotion ? 'none' : `cx var(--dur-glide) var(--ease-glide)`,
        }}
      />

      {/* ── interactive node circles ── */}
      {Array.from({ length: total }, (_, i) => {
        const cx = nodeX(i);
        const isActive = i === activeIndex;

        return (
          <g
            key={`node-${i}`}
            onClick={() => onNodeClick(i)}
            onKeyDown={handleNodeKey(i)}
            role="button"
            tabIndex={0}
            aria-label={`View project ${i + 1}`}
            aria-current={isActive ? 'true' : undefined}
            style={{ cursor: 'pointer', outline: 'none' }}
          >
            {/* larger transparent hit area */}
            <circle cx={cx} cy={baselineY} r={18} fill="transparent" />

            {/* visible node */}
            <circle
              cx={cx}
              cy={baselineY}
              r={isActive ? 10 : 8}
              fill={isActive ? 'var(--accent)' : 'transparent'}
              stroke={isActive ? 'var(--accent)' : 'var(--hairline)'}
              strokeWidth={2}
              style={{
                transition: reducedMotion
                  ? 'none'
                  : `r var(--dur-micro) ease, fill var(--dur-micro) ease, stroke var(--dur-micro) ease`,
              }}
            />
          </g>
        );
      })}
    </svg>
  );
}
