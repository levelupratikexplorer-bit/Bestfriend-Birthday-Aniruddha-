import { useEffect } from "react";
import { X } from "lucide-react";
import { AnimatePresence, motion, PanInfo } from "motion/react";
import { birthdayConfig } from "../../data/birthdayConfig";

interface StarChartModalProps {
  open: boolean;
  onClose: () => void;
}

const CONSTELLATIONS = [
  {
    name: "Cassiopeia",
    labelPos: { x: 112, y: 82 },
    points: [
      [82, 108],
      [104, 126],
      [124, 104],
      [148, 122],
      [168, 96],
    ],
  },
  {
    name: "Lyra",
    labelPos: { x: 288, y: 102 },
    points: [
      [272, 118],
      [288, 134],
      [304, 132],
      [298, 152],
      [282, 154],
      [288, 134],
    ],
  },
  {
    name: "Cygnus",
    labelPos: { x: 212, y: 174 },
    points: [
      [212, 130],
      [212, 162],
      [212, 198],
      [176, 164],
      [212, 162],
      [248, 164],
    ],
  },
  {
    name: "Orion",
    labelPos: { x: 140, y: 274 },
    points: [
      [112, 224],
      [152, 220],
      [140, 250],
      [130, 252],
      [120, 254],
      [112, 224],
      [120, 254],
      [114, 294],
      [156, 290],
      [140, 250],
    ],
  },
  {
    name: "Pleiades",
    labelPos: { x: 274, y: 244 },
    points: [
      [258, 256],
      [268, 250],
      [276, 258],
      [266, 265],
    ],
  },
];

const BACKGROUND_STARS = Array.from({ length: 68 }, (_, i) => {
  const angle = i * 2.39996;
  const radius = 24 + ((i * 19) % 148);
  return {
    cx: 190 + Math.cos(angle) * radius,
    cy: 190 + Math.sin(angle) * radius,
    r: i % 7 === 0 ? 1.45 : i % 3 === 0 ? 0.95 : 0.6,
    opacity: 0.25 + ((i * 13) % 60) / 100,
  };
});

export function StarChartModal({ open, onClose }: StarChartModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 90 || info.velocity.y > 420) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Her sky, that night"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#02030A]/92 px-5 py-8 backdrop-blur-md"
        >
          <motion.div
            drag="y"
            dragConstraints={{ top: 0, bottom: 160 }}
            dragElastic={0.25}
            onDragEnd={handleDragEnd}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex w-full max-w-md flex-col items-center rounded-2xl border border-[#C8B6FF]/20 bg-[#050816]/95 p-6 text-center shadow-[0_32px_90px_rgba(0,0,0,0.85)] sm:p-8"
          >
            {/* Swipe-down affordance bar */}
            <div aria-hidden="true" className="mb-4 h-1 w-10 rounded-full bg-white/15 sm:hidden" />

            <button
              type="button"
              onClick={onClose}
              aria-label="Return to letter"
              className="absolute top-4 right-4 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-white/50 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD166]"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="text-[11px] tracking-[0.28em] text-[#FFD166]/85 uppercase">
              Her Sky, That Night
            </p>

            {/* Unboxed astronomical metadata */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-white/55">
              <span>{birthdayConfig.starMap.date}</span>
              <span aria-hidden="true">·</span>
              <span>{birthdayConfig.starMap.location}</span>
            </div>

            {/* Moonlit Astronomical Chart */}
            <div className="relative my-6 aspect-square w-full max-w-[300px]">
              <svg
                viewBox="0 0 380 380"
                className="h-full w-full overflow-visible"
                role="img"
                aria-label="Celestial star map showing constellations visible on her birth night"
              >
                <defs>
                  <radialGradient id="skyDomeGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#0F1733" stopOpacity="0.95" />
                    <stop offset="70%" stopColor="#060B1E" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#02030A" stopOpacity="1" />
                  </radialGradient>
                </defs>

                {/* Celestial Horizon Circle */}
                <circle
                  cx="190"
                  cy="190"
                  r="172"
                  fill="url(#skyDomeGrad)"
                  stroke="rgba(200, 182, 255, 0.22)"
                  strokeWidth="1"
                />

                {/* Subtle Celestial Grid */}
                <circle
                  cx="190"
                  cy="190"
                  r="128"
                  fill="none"
                  stroke="rgba(200, 182, 255, 0.09)"
                  strokeDasharray="2 5"
                />
                <circle
                  cx="190"
                  cy="190"
                  r="76"
                  fill="none"
                  stroke="rgba(200, 182, 255, 0.08)"
                  strokeDasharray="2 5"
                />
                <line
                  x1="18"
                  y1="190"
                  x2="362"
                  y2="190"
                  stroke="rgba(200, 182, 255, 0.08)"
                />
                <line
                  x1="190"
                  y1="18"
                  x2="190"
                  y2="362"
                  stroke="rgba(200, 182, 255, 0.08)"
                />
                {/* Ecliptic arc */}
                <path
                  d="M 28 242 Q 190 120 352 152"
                  fill="none"
                  stroke="rgba(255, 209, 102, 0.16)"
                  strokeDasharray="4 6"
                />

                {/* Cardinal Points */}
                <text x="190" y="11" textAnchor="middle" className="fill-white/40 text-[9px] tracking-widest">
                  N
                </text>
                <text x="190" y="376" textAnchor="middle" className="fill-white/40 text-[9px] tracking-widest">
                  S
                </text>
                <text x="371" y="193" textAnchor="middle" className="fill-white/40 text-[9px] tracking-widest">
                  E
                </text>
                <text x="9" y="193" textAnchor="middle" className="fill-white/40 text-[9px] tracking-widest">
                  W
                </text>

                {/* Field Stars */}
                {BACKGROUND_STARS.map((s, idx) => (
                  <circle key={idx} cx={s.cx} cy={s.cy} r={s.r} fill="#FFFFFF" opacity={s.opacity} />
                ))}

                {/* Softly Highlighted Constellations */}
                {CONSTELLATIONS.map((c) => {
                  const pathD = c.points
                    .map(([px, py], i) => `${i === 0 ? "M" : "L"} ${px} ${py}`)
                    .join(" ");
                  return (
                    <g key={c.name}>
                      <path
                        d={pathD}
                        fill="none"
                        stroke="rgba(255, 209, 102, 0.38)"
                        strokeWidth="0.9"
                      />
                      {c.points.map(([px, py], idx) => (
                        <g key={idx}>
                          <circle cx={px} cy={py} r="3.4" fill="rgba(255, 209, 102, 0.16)" />
                          <circle cx={px} cy={py} r="1.5" fill="#FFD166" />
                        </g>
                      ))}
                      <text
                        x={c.labelPos.x}
                        y={c.labelPos.y}
                        textAnchor="middle"
                        className="fill-[#C8B6FF]/75 text-[9.5px] italic"
                        style={{ fontFamily: "Playfair Display, serif" }}
                      >
                        {c.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <p className="font-serif-editorial text-sm italic text-white/90 sm:text-base">
              This is the sky that welcomed you into the world.
            </p>

            {birthdayConfig.starMap.note && (
              <p className="font-handwritten mt-2 text-lg text-[#FFD166]/85">
                {birthdayConfig.starMap.note}
              </p>
            )}

            <p className="mt-5 text-[11px] text-white/35">Tap outside or swipe down to return</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
