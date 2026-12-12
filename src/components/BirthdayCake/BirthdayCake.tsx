import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import { birthdayConfig } from "../../data/birthdayConfig";

export type CakeVisualStage =
  | "dark"
  | "glow"
  | "flames"
  | "silhouette"
  | "lit"
  | "anticipation"
  | "extinguished";

interface BirthdayCakeProps {
  stage: CakeVisualStage;
  canTap: boolean;
  onTapCandle: () => void;
}

// Exact wick coordinates mapped to the 3:4 midnight_ivory_cake photograph
const CANDLE_WICKS = [
  { x: 47.8, y: 20.6, delay: 0, scale: 0.96 },
  { x: 55.0, y: 19.9, delay: 0.35, scale: 0.92 },
  { x: 55.8, y: 21.0, delay: 0.15, scale: 1.0 },
  { x: 63.3, y: 21.3, delay: 0.45, scale: 0.97 },
  { x: 67.3, y: 21.9, delay: 0.22, scale: 0.95 },
];

export function BirthdayCake({ stage, canTap, onTapCandle }: BirthdayCakeProps) {
  const dustCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const showFlames =
    stage === "flames" || stage === "silhouette" || stage === "lit" || stage === "anticipation";
  const isBrightFlame = stage === "anticipation";
  const showWarmEmber = stage === "extinguished";

  // Subtle dust particles drifting through candlelight
  useEffect(() => {
    const canvas = dustCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const w = (canvas.width = 360);
    const h = (canvas.height = 480);

    const motes = Array.from({ length: 24 }, () => ({
      x: 70 + Math.random() * 220,
      y: 40 + Math.random() * 240,
      r: 0.6 + Math.random() * 1.1,
      vx: (Math.random() - 0.5) * 0.14,
      vy: -0.08 - Math.random() * 0.16,
      alpha: 0.15 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    const loop = (time: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      ctx.clearRect(0, 0, w, h);
      if (showFlames) {
        const t = time * 0.001;
        for (const m of motes) {
          m.x += m.vx + Math.sin(t + m.phase) * 0.08;
          m.y += m.vy;
          if (m.y < 30) {
            m.y = 260;
            m.x = 70 + Math.random() * 220;
          }
          const a = m.alpha * (0.5 + 0.5 * Math.sin(t * 1.6 + m.phase));
          ctx.fillStyle = `rgba(255, 224, 150, ${a})`;
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [showFlames]);

  // Camera push-in from afar -> close enough to see frosting, gold & "Bantu"
  const cameraScale =
    stage === "dark" || stage === "glow"
      ? 0.87
      : stage === "flames"
        ? 0.91
        : stage === "silhouette"
          ? 0.95
          : 1.02;

  const cakeOpacity =
    stage === "dark"
      ? 0
      : stage === "glow"
        ? 0.04
        : stage === "flames"
          ? 0.18
          : stage === "silhouette"
            ? 0.44
            : stage === "extinguished"
              ? 0.16
              : 1;

  const cakeBrightness =
    stage === "extinguished"
      ? "brightness-[0.28] contrast-[1.15]"
      : stage === "silhouette"
        ? "brightness-[0.55] contrast-[1.08]"
        : stage === "flames"
          ? "brightness-[0.35]"
          : "brightness-[0.98] contrast-[1.04]";

  return (
    <motion.div
      animate={{ scale: cameraScale }}
      transition={{ duration: 6.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative aspect-[3/4] w-[290px] select-none sm:w-[360px]"
    >
      {/* Ambient candlelight bloom in the dark room */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity:
            stage === "dark"
              ? 0
              : stage === "glow"
                ? 0.35
                : isBrightFlame
                  ? 0.95
                  : showFlames
                    ? 0.72
                    : showWarmEmber
                      ? 0.14
                      : 0,
          scale: isBrightFlame ? 1.14 : 1,
        }}
        transition={{ duration: 0.9, ease: "easeInOut" }}
        className="pointer-events-none absolute top-[6%] left-[30%] h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(255,209,102,0.42)_0%,rgba(255,168,76,0.14)_45%,transparent_75%)] blur-2xl"
      />

      {/* Luxury Ivory Cake Photograph blended seamlessly into #02030A */}
      <motion.div
        animate={{ opacity: cakeOpacity }}
        transition={{ duration: stage === "extinguished" ? 0.55 : 1.8, ease: "easeInOut" }}
        className="relative h-full w-full overflow-hidden rounded-2xl"
      >
        <img
          src={birthdayConfig.cakeImage}
          alt="Ivory birthday cake with Bantu written in gold icing and five slender candles"
          referrerPolicy="no-referrer"
          draggable={false}
          className={`h-full w-full object-cover transition-[filter] duration-1000 ${cakeBrightness}`}
        />

        {/* Warm candlelight reflection pooling onto the top ivory frosting & "Bantu" */}
        <motion.div
          aria-hidden="true"
          animate={{
            opacity: showFlames ? (isBrightFlame ? 0.65 : 0.42) : 0,
          }}
          transition={{ duration: 0.7 }}
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_55%_44%,rgba(255,209,102,0.34)_0%,rgba(255,180,90,0.08)_38%,transparent_68%)] mix-blend-screen"
        />

        {/* Edge-softening vignette so the cake sits in darkness, not a box */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_54%_50%,transparent_42%,#02030A_94%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#02030A] via-transparent to-[#02030A]/85"
        />
      </motion.div>

      {/* Dust motes in candlelight */}
      <canvas
        ref={dustCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* 5 Slender Ivory Candle Flames */}
      <div className="pointer-events-none absolute inset-0">
        {CANDLE_WICKS.map((wick, idx) => (
          <div
            key={idx}
            style={{ left: `${wick.x}%`, top: `${wick.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-full"
          >
            {/* Lit Flame */}
            {showFlames && (
              <motion.div
                initial={{ opacity: 0, scale: 0.3 }}
                animate={{
                  opacity: isBrightFlame ? [0.95, 1, 0.9] : [0.85, 1, 0.88, 0.96],
                  scale: isBrightFlame
                    ? [1.15 * wick.scale, 1.28 * wick.scale, 1.12 * wick.scale]
                    : [0.96 * wick.scale, 1.05 * wick.scale, 0.94 * wick.scale, 1.02 * wick.scale],
                  rotate: isBrightFlame ? [-4, 5, -3] : [-1.8, 2.2, -1.2, 1.5],
                }}
                transition={{
                  duration: isBrightFlame ? 0.35 : 1.5 + wick.delay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative flex origin-bottom flex-col items-center"
              >
                {/* Soft halo */}
                <span className="absolute -inset-3 rounded-full bg-[#FFD166]/45 blur-md" />
                {/* Outer teardrop flame */}
                <span className="relative block h-5 w-2.5 rounded-[50%_50%_50%_50%/72%_72%_28%_28%] bg-gradient-to-t from-[#FF9E2C] via-[#FFD166] to-[#FFFDF5] shadow-[0_0_12px_rgba(255,209,102,0.85)]" />
                {/* Inner incandescent core */}
                <span className="absolute bottom-[2px] h-2.5 w-1 rounded-full bg-white/95 blur-[0.4px]" />
              </motion.div>
            )}

            {/* Tiny warm ember after blowing out */}
            {showWarmEmber && idx === 2 && (
              <motion.span
                initial={{ opacity: 0.9, scale: 1 }}
                animate={{ opacity: [0.7, 0.35, 0.65], scale: [1, 0.85, 1] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                className="block h-1.5 w-1.5 rounded-full bg-[#FFD166] shadow-[0_0_10px_2px_rgba(255,175,70,0.7)]"
              />
            )}
          </div>
        ))}
      </div>

      {/* Accessible Interactive Candle Tap Zone */}
      {canTap && (
        <button
          type="button"
          onClick={onTapCandle}
          aria-label="Tap the candles to make a wish"
          style={{ left: "56%", top: "17%" }}
          className="group absolute z-20 flex h-24 w-36 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD166]"
        >
          <span className="sr-only">Tap the candle to make a wish</span>
          <span
            aria-hidden="true"
            className="h-16 w-24 rounded-full border border-[#FFD166]/0 transition-all duration-300 group-hover:border-[#FFD166]/25 group-hover:bg-[#FFD166]/5"
          />
        </button>
      )}
    </motion.div>
  );
}
