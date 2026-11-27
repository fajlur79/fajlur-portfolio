import { useEffect, useRef } from "react";

const COLS = 18;
const ROWS = 10;
const WIDTH = 620;
const HEIGHT = 460;

function point(u: number, v: number, phase: number) {
  const wave = Math.sin(u * 5.2 + phase + v * 1.8) * Math.cos(v * 3.5 - phase * 0.58);
  const swell = Math.sin(u * 2.7 - v * 2.2 - phase * 0.45) * 0.34;
  const height = wave * 37 + swell * 24;
  return [
    42 + u * 536 + height * 0.22,
    232 + (v - 0.5) * 222 - height,
  ] as const;
}

function pathFor(line: "row" | "column", index: number, phase: number) {
  const segments = 44;
  let d = "";
  for (let step = 0; step <= segments; step += 1) {
    const t = step / segments;
    const [x, y] = line === "row"
      ? point(t, index / (ROWS - 1), phase)
      : point(index / (COLS - 1), t, phase);
    d += `${step === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d;
}

export function WaveSurface() {
  const host = useRef<HTMLDivElement>(null);
  const rowPaths = useRef<Array<SVGPathElement | null>>([]);
  const columnPaths = useRef<Array<SVGPathElement | null>>([]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let pageVisible = !document.hidden;
    let reduced = motionPreference.matches;
    let frame = 0;
    let lastDraw = 0;
    let phase = 0;

    const draw = (time: number) => {
      if (time - lastDraw >= 42 || reduced) {
        lastDraw = time;
        rowPaths.current.forEach((path, i) => path?.setAttribute("d", pathFor("row", i, phase)));
        columnPaths.current.forEach((path, i) => path?.setAttribute("d", pathFor("column", i, phase)));
      }
      if (!reduced) phase += 0.0045;
    };
    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    const sync = () => {
      stop();
      if (visible && pageVisible) {
        if (reduced) draw(0);
        else {
          lastDraw = 0;
          frame = requestAnimationFrame(function animate(time) {
            draw(time);
            frame = requestAnimationFrame(animate);
          });
        }
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.05 });
    observer.observe(el);
    const onVisibility = () => {
      pageVisible = !document.hidden;
      sync();
    };
    const onMotion = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      sync();
    };
    document.addEventListener("visibilitychange", onVisibility);
    motionPreference.addEventListener("change", onMotion);
    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      motionPreference.removeEventListener("change", onMotion);
    };
  }, []);

  return (
    <div ref={host} className="relative mx-auto w-full max-w-[580px]" role="img" aria-label="A softly flowing mathematical wireframe surface">
      <svg className="mesh-surface" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
        <defs>
          <radialGradient id="surface-wash" cx="52%" cy="50%" r="55%">
            <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity=".13" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="surface-line" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity=".34" />
            <stop offset="52%" stopColor="hsl(var(--accent))" stopOpacity=".58" />
            <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity=".3" />
          </linearGradient>
        </defs>
        <ellipse cx="310" cy="236" rx="275" ry="170" fill="url(#surface-wash)" />
        {Array.from({ length: ROWS }, (_, i) => (
          <path key={`r${i}`} ref={(node) => { rowPaths.current[i] = node; }}
            d={pathFor("row", i, 0)} fill="none" stroke="url(#surface-line)"
            strokeWidth={i === 4 || i === 5 ? 1.25 : 0.85} opacity={i === 4 || i === 5 ? 0.78 : 0.48} />
        ))}
        {Array.from({ length: COLS }, (_, i) => (
          <path key={`c${i}`} ref={(node) => { columnPaths.current[i] = node; }}
            d={pathFor("column", i, 0)} fill="none" stroke="url(#surface-line)"
            strokeWidth={i === 8 || i === 9 ? 1.15 : 0.8} opacity={i === 8 || i === 9 ? 0.68 : 0.4} />
        ))}
        <path d="M76 383 C203 423 425 421 544 378" fill="none" stroke="hsl(var(--foreground))" strokeOpacity=".08" />
      </svg>
      <div className="pointer-events-none absolute bottom-[5%] left-1/2 h-px w-[64%] -translate-x-1/2 bg-gradient-to-r from-transparent via-foreground/10 to-transparent" />
    </div>
  );
}
