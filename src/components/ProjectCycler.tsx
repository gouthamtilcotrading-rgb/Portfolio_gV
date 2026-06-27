import {
  useState,
  useCallback,
  useRef,
  useEffect,
  type KeyboardEvent,
  type TouchEvent,
} from 'react';
import { projects } from '../data/projects';
import TrajectoryAxis from './TrajectoryAxis';
import ProjectPanel from './ProjectPanel';

/* ────────────────────────────────────────────────────────────
 *  ProjectCycler — main state container / carousel island
 * ──────────────────────────────────────────────────────────── */

/** Simple left/right chevron SVG */
function Chevron({ dir }: { dir: 'left' | 'right' }) {
  const d = dir === 'left' ? 'M15 4l-8 8 8 8' : 'M9 4l8 8-8 8';
  return (
    <svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points={d} />
    </svg>
  );
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export default function ProjectCycler() {
  const total = projects.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<'left' | 'right' | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);
  const touchStartY = useRef(0);

  /* ── navigation helpers ── */
  const goTo = useCallback(
    (i: number) => {
      setDirection(i > activeIndex ? 'right' : i < activeIndex ? 'left' : null);
      setActiveIndex(i);
    },
    [activeIndex],
  );

  const goNext = useCallback(() => {
    setDirection('right');
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setDirection('left');
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  /* ── keyboard ── */
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      switch (e.key) {
        case 'ArrowRight':
          e.preventDefault();
          goNext();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          goPrev();
          break;
        case 'Home':
          e.preventDefault();
          goTo(0);
          break;
        case 'End':
          e.preventDefault();
          goTo(total - 1);
          break;
      }
    },
    [goNext, goPrev, goTo, total],
  );

  /* ── touch / swipe ── */
  const handleTouchStart = useCallback((e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e: TouchEvent<HTMLDivElement>) => {
      const dx = e.changedTouches[0].clientX - touchStartX.current;
      const dy = e.changedTouches[0].clientY - touchStartY.current;
      // Only fire if horizontal swipe is dominant and exceeds threshold
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) goNext();  // swipe left → next
        else goPrev();         // swipe right → prev
      }
    },
    [goNext, goPrev],
  );

  /* ── Preconnect focus outline supression for mouse, restore for keyboard ── */
  const [focusVisible, setFocusVisible] = useState(false);
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Tab') setFocusVisible(true);
    };
    const onMouse = () => setFocusVisible(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onMouse);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onMouse);
    };
  }, []);

  /* ── derived ── */
  const activeProject = projects[activeIndex];
  const years = projects.map((p) => p.year);

  /* ── shared nav-button style ── */
  const navBtnStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
    borderRadius: 'var(--radius-pill)',
    border: '1px solid var(--hairline)',
    backgroundColor: 'var(--surface)',
    color: 'var(--ink)',
    cursor: 'pointer',
    transition: `background-color var(--dur-micro) ease, border-color var(--dur-micro) ease`,
    flexShrink: 0,
    padding: 0,
  };

  return (
    <>
      {/* ── scoped layout styles ── */}
      <style>{`
        .pc-wrapper {
          position: relative;
          max-width: var(--container);
          margin: 0 auto;
          padding: 0 var(--gutter);
        }
        .pc-panels {
          position: relative;
          min-height: 320px;
        }
        .pc-desktop-nav {
          display: none;
        }
        .pc-mobile-bar {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          padding-top: 24px;
        }
        @media (min-width: 640px) {
          .pc-panels {
            min-height: 360px;
          }
        }
        @media (min-width: 1024px) {
          .pc-panels {
            min-height: 400px;
          }
          .pc-desktop-nav {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-top: 16px;
          }
          .pc-mobile-bar {
            display: none;
          }
        }
        .pc-nav-btn:hover {
          background-color: var(--surface-2) !important;
          border-color: var(--accent) !important;
        }
        .pc-nav-btn:active {
          background-color: var(--accent) !important;
          color: var(--surface) !important;
        }
      `}</style>

      <div
        ref={wrapperRef}
        role="group"
        aria-roledescription="carousel"
        aria-label="Projects"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="pc-wrapper"
        style={{
          outline: focusVisible ? '2px solid var(--focus-ring)' : 'none',
          outlineOffset: 4,
          borderRadius: 'var(--radius-card)',
        }}
      >
        {/* ── aria-live announcement ── */}
        <span
          aria-live="polite"
          aria-atomic="true"
          style={{
            position: 'absolute',
            width: 1,
            height: 1,
            padding: 0,
            margin: -1,
            overflow: 'hidden',
            clip: 'rect(0,0,0,0)',
            whiteSpace: 'nowrap',
            border: 0,
          }}
        >
          {activeProject.name} — project {activeIndex + 1} of {total}
        </span>

        {/* ── panels (all rendered for SEO, only active visible) ── */}
        <div className="pc-panels">
          {projects.map((project, i) => (
            <div
              key={project.id}
              style={{ display: i === activeIndex ? 'block' : 'none' }}
            >
              <ProjectPanel
                project={project}
                total={total}
                direction={direction}
                isActive={i === activeIndex}
              />
            </div>
          ))}
        </div>

        {/* ── trajectory axis ── */}
        <div style={{ paddingTop: 32 }}>
          <TrajectoryAxis
            total={total}
            activeIndex={activeIndex}
            years={years}
            onNodeClick={goTo}
          />
        </div>

        {/* ── desktop nav (side buttons) ── */}
        <div className="pc-desktop-nav">
          <button
            className="pc-nav-btn"
            type="button"
            onClick={goPrev}
            aria-label="Previous project"
            style={navBtnStyle}
          >
            <Chevron dir="left" />
          </button>

          <span
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 'var(--fs-eyebrow)',
              color: 'var(--ink-muted)',
              letterSpacing: '0.06em',
            }}
          >
            {pad2(activeIndex + 1)}&thinsp;/&thinsp;{pad2(total)}
          </span>

          <button
            className="pc-nav-btn"
            type="button"
            onClick={goNext}
            aria-label="Next project"
            style={navBtnStyle}
          >
            <Chevron dir="right" />
          </button>
        </div>

        {/* ── mobile bottom bar ── */}
        <div className="pc-mobile-bar">
          <button
            className="pc-nav-btn"
            type="button"
            onClick={goPrev}
            aria-label="Previous project"
            style={navBtnStyle}
          >
            <Chevron dir="left" />
          </button>

          <span
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 'var(--fs-eyebrow)',
              color: 'var(--ink-muted)',
              letterSpacing: '0.06em',
              minWidth: 56,
              textAlign: 'center',
            }}
          >
            {pad2(activeIndex + 1)}&thinsp;/&thinsp;{pad2(total)}
          </span>

          <button
            className="pc-nav-btn"
            type="button"
            onClick={goNext}
            aria-label="Next project"
            style={navBtnStyle}
          >
            <Chevron dir="right" />
          </button>
        </div>
      </div>
    </>
  );
}
