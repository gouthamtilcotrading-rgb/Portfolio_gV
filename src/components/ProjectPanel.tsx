import { useState, useEffect, useMemo } from 'react';
import type { Project } from '../data/projects';

/* ────────────────────────────────────────────────────────────
 *  ProjectPanel — focused project view (visual + content)
 * ──────────────────────────────────────────────────────────── */

interface ProjectPanelProps {
  project: Project;
  total: number;
  direction: 'left' | 'right' | null;
  isActive: boolean;
}

/* ── helpers ── */

/** Simple hash from a string → deterministic int */
function hashCode(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/** Pseudo-random float 0-1 derived from seed + offset */
function seeded(seed: number, offset: number): number {
  const x = Math.sin(seed + offset * 9301 + 49297) * 0.5 + 0.5;
  return x - Math.floor(x);
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

/* ── Generative motif SVG ── */
function GenerativeMotif({ id }: { id: string }) {
  const seed = hashCode(id);
  const W = 400;
  const H = 300;

  const shapes = useMemo(() => {
    const out: React.ReactNode[] = [];
    const count = 6 + (seed % 5); // 6-10 shapes

    for (let i = 0; i < count; i++) {
      const type = Math.floor(seeded(seed, i * 3) * 3); // 0=circle, 1=rect, 2=line
      const x = seeded(seed, i * 7 + 1) * W;
      const y = seeded(seed, i * 7 + 2) * H;
      const size = 20 + seeded(seed, i * 7 + 3) * 80;
      const useAccent = seeded(seed, i * 7 + 4) > 0.45;
      const color = useAccent ? 'var(--accent)' : 'var(--data)';
      const opacity = 0.12 + seeded(seed, i * 7 + 5) * 0.28;

      if (type === 0) {
        out.push(
          <circle key={i} cx={x} cy={y} r={size / 2} fill={color} opacity={opacity} />,
        );
      } else if (type === 1) {
        const rot = seeded(seed, i * 7 + 6) * 45 - 22;
        out.push(
          <rect
            key={i}
            x={x - size / 2}
            y={y - size / 3}
            width={size}
            height={size * 0.66}
            rx={4}
            fill={color}
            opacity={opacity}
            transform={`rotate(${rot} ${x} ${y})`}
          />,
        );
      } else {
        const x2 = x + (seeded(seed, i * 7 + 6) - 0.5) * 160;
        const y2 = y + (seeded(seed, i * 7 + 0) - 0.5) * 120;
        out.push(
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x2}
            y2={y2}
            stroke={color}
            strokeWidth={2 + seeded(seed, i * 7 + 3) * 4}
            opacity={opacity + 0.1}
            strokeLinecap="round"
          />,
        );
      }
    }

    /* decorative ring — always present */
    const ringX = seeded(seed, 99) * W * 0.6 + W * 0.2;
    const ringY = seeded(seed, 100) * H * 0.5 + H * 0.25;
    out.push(
      <circle
        key="ring"
        cx={ringX}
        cy={ringY}
        r={40 + seeded(seed, 101) * 30}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={2}
        opacity={0.25}
      />,
    );

    return out;
  }, [id, seed]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" aria-hidden="true">
      {shapes}
    </svg>
  );
}

/* ────────────────────────────── Component ── */

export default function ProjectPanel({
  project,
  total,
  direction,
  isActive,
}: ProjectPanelProps) {
  /* ── reduced-motion preference ── */
  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  /* ── animation offsets ── */
  const translateX = (() => {
    if (!isActive) {
      if (reducedMotion) return '0px';
      return direction === 'right' ? '12px' : '-12px';
    }
    return '0px';
  })();

  const panelStyle: React.CSSProperties = {
    opacity: isActive ? 1 : 0,
    transform: `translateX(${translateX})`,
    transition: reducedMotion
      ? `opacity var(--dur-panel) ease`
      : `opacity var(--dur-panel) ease, transform var(--dur-panel) var(--ease-glide)`,
    pointerEvents: isActive ? 'auto' : 'none',
    position: isActive ? 'relative' : 'absolute',
    top: 0,
    left: 0,
    width: '100%',
  };

  /* ── mono helper style ── */
  const mono: React.CSSProperties = {
    fontFamily: '"JetBrains Mono", monospace',
  };

  return (
    <article
      aria-hidden={!isActive}
      style={panelStyle}
    >
      {/* Scoped responsive styles */}
      <style>{`
        .pp-grid {
          display: grid;
          gap: 48px;
          grid-template-columns: 1fr;
        }
        @media (min-width: 1024px) {
          .pp-grid {
            grid-template-columns: 40% 1fr;
          }
        }
        .pp-visual {
          display: none;
        }
        @media (min-width: 640px) {
          .pp-visual {
            display: block;
          }
        }
      `}</style>

      <div className="pp-grid">
        {/* ──── Visual side ──── */}
        <div
          className="pp-visual rounded-[12px]"
          style={{
            backgroundColor: 'var(--surface-2)',
            aspectRatio: '4 / 3',
            overflow: 'hidden',
          }}
        >
          {project.image ? (
            <img
              src={project.image}
              alt={`${project.name} visual`}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          ) : (
            <GenerativeMotif id={project.id} />
          )}
        </div>

        {/* ──── Content side ──── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Index */}
          <span
            style={{
              ...mono,
              fontSize: 'var(--fs-eyebrow)',
              color: 'var(--ink-muted)',
              letterSpacing: '0.06em',
            }}
          >
            {pad2(project.index)}&thinsp;/&thinsp;{pad2(total)}
          </span>

          {/* Org */}
          <span
            style={{
              ...mono,
              fontSize: 'var(--fs-eyebrow)',
              color: 'var(--ink-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
            }}
          >
            {project.org}
          </span>

          {/* Name */}
          <h3
            style={{
              fontFamily: '"Space Grotesk Variable", "Space Grotesk", sans-serif',
              fontSize: 'var(--fs-h3)',
              fontWeight: 700,
              color: 'var(--ink)',
              lineHeight: 'var(--lh-tight)',
              margin: 0,
            }}
          >
            {project.name}
          </h3>

          {/* Thesis */}
          <p
            style={{
              fontSize: 'var(--fs-lead)',
              lineHeight: 'var(--lh-snug)',
              color: 'var(--ink)',
              margin: 0,
            }}
          >
            {project.thesis}
          </p>

          {/* Description */}
          <p
            style={{
              fontSize: 'var(--fs-body)',
              lineHeight: 'var(--lh-body)',
              color: 'var(--ink-muted)',
              margin: 0,
            }}
          >
            {project.description}
          </p>

          {/* Pillar pills */}
          {project.pillars.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {project.pillars.map((p) => (
                <span
                  key={p}
                  className="rounded-full"
                  style={{
                    ...mono,
                    fontSize: 'var(--fs-eyebrow)',
                    backgroundColor: 'var(--data-soft)',
                    color: 'var(--data)',
                    padding: '4px 12px',
                    textTransform: 'capitalize',
                  }}
                >
                  {p}
                </span>
              ))}
            </div>
          )}

          {/* Tool chips */}
          {project.tools.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {project.tools.map((t) => (
                <span
                  key={t}
                  className="rounded-full"
                  style={{
                    ...mono,
                    fontSize: 'var(--fs-eyebrow)',
                    color: 'var(--ink-muted)',
                    border: '1px solid var(--hairline)',
                    padding: '4px 12px',
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          {/* Metric */}
          {project.metric && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent)',
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  ...mono,
                  fontSize: 'var(--fs-body)',
                  fontWeight: 500,
                  color: 'var(--data)',
                }}
              >
                {project.metric}
              </span>
            </div>
          )}

          {/* Links */}
          {project.links.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
              {project.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full"
                  style={{
                    ...mono,
                    fontSize: 'var(--fs-eyebrow)',
                    color: 'var(--ink)',
                    border: '1px solid var(--hairline)',
                    padding: '6px 16px',
                    textDecoration: 'none',
                    transition: `background-color var(--dur-micro) ease, border-color var(--dur-micro) ease`,
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--surface-2)';
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--accent)';
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                    (e.currentTarget as HTMLElement).style.borderColor = 'var(--hairline)';
                  }}
                >
                  {link.label}&ensp;↗
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
