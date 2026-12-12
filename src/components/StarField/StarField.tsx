import { useEffect, useRef } from "react";

export type StarDensityMode = "darkness" | "firstStar" | "galaxy" | "calm" | "still";

interface StarFieldProps {
  mode: StarDensityMode;
}

interface Star {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  tint: string;
  depth: number;
}

interface DriftingParticle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  tint: string;
}

const OPENING_CONSTELLATION: [number, number][] = [
  [0.16, 0.22],
  [0.24, 0.16],
  [0.34, 0.19],
  [0.68, 0.17],
  [0.78, 0.23],
  [0.85, 0.15],
];

const CONSTELLATION_EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [3, 4],
  [4, 5],
];

export function StarField({ mode }: StarFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<StarDensityMode>(mode);
  const pointerRef = useRef({ x: 0, y: 0 });
  const firstStarStartRef = useRef<number>(performance.now());

  useEffect(() => {
    if (mode === "firstStar" && modeRef.current !== "firstStar") {
      firstStarStartRef.current = performance.now();
    }
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = (canvas.width = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2));
    let height = (canvas.height = window.innerHeight * Math.min(window.devicePixelRatio || 1, 2));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const starCount = Math.min(170, Math.max(85, Math.floor((window.innerWidth * window.innerHeight) / 9500)));
    const palette = ["#FFFFFF", "#FFFFFF", "#FFF7E0", "#FFD166", "#C8B6FF"];

    const stars: Star[] = Array.from({ length: starCount }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: i % 11 === 0 ? 1.55 : i % 4 === 0 ? 1.05 : 0.65,
      baseAlpha: 0.2 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 1.1,
      tint: palette[i % palette.length],
      depth: 0.3 + Math.random() * 0.7,
    }));

    // Subtle atmospheric drifting dust particles for the opening sky
    const particles: DriftingParticle[] = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.7 + Math.random() * 1.0,
      vx: (Math.random() - 0.5) * 0.000018,
      vy: -(0.000014 + Math.random() * 0.00002),
      alpha: 0.12 + Math.random() * 0.16,
      phase: Math.random() * Math.PI * 2,
      tint: i % 2 === 0 ? "#FFD166" : "#C8B6FF",
    }));

    const handleResize = () => {
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.width = window.innerWidth * nextDpr;
      height = canvas.height = window.innerHeight * nextDpr;
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 14;
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 14;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    let rafId = 0;
    let currentVisibility = mode === "darkness" || mode === "firstStar" ? 0.08 : mode === "still" ? 0.38 : 0.9;
    let firstStarOverlay = mode === "firstStar" ? 1 : 0;

    const render = (time: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const targetVis =
        modeRef.current === "darkness"
          ? 0.02
          : modeRef.current === "firstStar"
            ? 0.16
            : modeRef.current === "calm"
              ? 0.55
              : modeRef.current === "still"
                ? 0.32
                : 0.92;

      currentVisibility += (targetVis - currentVisibility) * 0.035;
      const targetFirstStar = modeRef.current === "firstStar" ? 1 : 0;
      firstStarOverlay += (targetFirstStar - firstStarOverlay) * 0.045;

      ctx.clearRect(0, 0, width, height);

      // Subtle moonlit indigo radial wash when galaxy is visible
      if (currentVisibility > 0.12) {
        const grad = ctx.createRadialGradient(
          width * 0.5,
          height * 0.38,
          0,
          width * 0.5,
          height * 0.45,
          Math.max(width, height) * 0.72
        );
        grad.addColorStop(0, `rgba(18, 26, 58, ${0.28 * currentVisibility})`);
        grad.addColorStop(0.55, `rgba(5, 8, 22, ${0.14 * currentVisibility})`);
        grad.addColorStop(1, "rgba(2, 3, 10, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      const t = prefersReducedMotion ? 0 : time * 0.001;
      const elapsedOpening = prefersReducedMotion ? 8 : Math.max(0, (time - firstStarStartRef.current) * 0.001);
      const motionMult = modeRef.current === "still" ? 0.25 : 1;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const px = s.x * width + pointerRef.current.x * s.depth * dpr;
        const py = s.y * height + pointerRef.current.y * s.depth * dpr;
        const twinkle = prefersReducedMotion
          ? 1
          : 0.65 + 0.35 * Math.sin(t * s.speed * motionMult + s.phase);

        // During firstStar mode, let ~18 distant stars gradually emerge first
        let revealFactor = 1;
        if (modeRef.current === "firstStar") {
          if (i < 18) {
            const starDelay = i * 0.28;
            revealFactor = Math.min(1, Math.max(0, (elapsedOpening - starDelay) / 1.4)) * 2.2;
          } else {
            revealFactor = 0.25;
          }
        }

        const alpha = Math.min(1, s.baseAlpha * twinkle * currentVisibility * revealFactor);
        if (alpha <= 0.01) continue;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(px, py, s.r * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Opening sky enhancements: delicate constellation & drifting particles
      if (firstStarOverlay > 0.02) {
        // 1. Delicate constellation arcs tracing softly in peripheral sky
        for (let eIdx = 0; eIdx < CONSTELLATION_EDGES.length; eIdx++) {
          const [aIdx, bIdx] = CONSTELLATION_EDGES[eIdx];
          const edgeStart = 1.0 + eIdx * 0.85;
          const progress = prefersReducedMotion
            ? 1
            : Math.min(1, Math.max(0, (elapsedOpening - edgeStart) / 1.15));
          if (progress <= 0) continue;

          const [ax, ay] = OPENING_CONSTELLATION[aIdx];
          const [bx, by] = OPENING_CONSTELLATION[bIdx];
          const x1 = ax * width + pointerRef.current.x * 0.35 * dpr;
          const y1 = ay * height + pointerRef.current.y * 0.35 * dpr;
          const x2 = bx * width + pointerRef.current.x * 0.35 * dpr;
          const y2 = by * height + pointerRef.current.y * 0.35 * dpr;

          ctx.strokeStyle = `rgba(200, 182, 255, ${0.18 * firstStarOverlay * progress})`;
          ctx.lineWidth = 0.7 * dpr;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 + (x2 - x1) * progress, y1 + (y2 - y1) * progress);
          ctx.stroke();
        }

        for (let pIdx = 0; pIdx < OPENING_CONSTELLATION.length; pIdx++) {
          const nodeAppear = prefersReducedMotion
            ? 1
            : Math.min(1, Math.max(0, (elapsedOpening - (0.6 + pIdx * 0.45)) / 1.0));
          if (nodeAppear <= 0) continue;

          const [nx, ny] = OPENING_CONSTELLATION[pIdx];
          const cx = nx * width + pointerRef.current.x * 0.35 * dpr;
          const cy = ny * height + pointerRef.current.y * 0.35 * dpr;
          const pulse = prefersReducedMotion ? 1 : 0.75 + 0.25 * Math.sin(t * 1.4 + pIdx);

          ctx.globalAlpha = 0.5 * firstStarOverlay * nodeAppear * pulse;
          ctx.fillStyle = pIdx % 2 === 0 ? "#FFD166" : "#C8B6FF";
          ctx.beginPath();
          ctx.arc(cx, cy, 1.35 * dpr, 0, Math.PI * 2);
          ctx.fill();
        }

        // 2. Very subtle drifting luminous particles
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!prefersReducedMotion) {
            p.x += p.vx + Math.sin(t * 0.6 + p.phase) * 0.000012;
            p.y += p.vy;
            if (p.y < -0.02) p.y = 1.02;
            if (p.x < -0.02) p.x = 1.02;
            if (p.x > 1.02) p.x = -0.02;
          }
          const shimmer = prefersReducedMotion ? 1 : 0.55 + 0.45 * Math.sin(t * 1.1 + p.phase);
          ctx.globalAlpha = p.alpha * shimmer * firstStarOverlay;
          ctx.fillStyle = p.tint;
          ctx.beginPath();
          ctx.arc(p.x * width, p.y * height, p.r * dpr, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
