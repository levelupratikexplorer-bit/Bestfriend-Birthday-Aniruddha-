import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion, PanInfo } from "motion/react";
import { PhotoItem } from "../../utils/photoHelpers";
import { FilmPhoto } from "../MemoryCard/FilmPhoto";

interface SwipeGalleryProps {
  photos: PhotoItem[];
  onComplete: () => void;
  onCardStep?: () => void;
  onMusicDuckChange?: (ducked: boolean) => void;
}

export function SwipeGallery({
  photos,
  onComplete,
  onCardStep,
  onMusicDuckChange,
}: SwipeGalleryProps) {
  const [index, setIndex] = useState(0);
  const [exitDirection, setExitDirection] = useState<number>(1);

  const total = photos.length;
  const current = photos[index];
  const next = index + 1 < total ? photos[index + 1] : null;

  const advance = useCallback(
    (dir: 1 | -1) => {
      onCardStep?.();
      if (dir === 1) {
        if (index + 1 >= total) {
          onMusicDuckChange?.(false);
          onComplete();
        } else {
          setExitDirection(1);
          setIndex((i) => i + 1);
        }
      } else if (index > 0) {
        setExitDirection(-1);
        setIndex((i) => i - 1);
      }
    },
    [index, total, onComplete, onCardStep, onMusicDuckChange]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") advance(1);
      if (e.key === "ArrowLeft") advance(-1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [advance]);

  if (!current) return null;

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipePower = Math.abs(info.offset.x) * 0.6 + Math.abs(info.velocity.x) * 0.15;
    if (info.offset.x < -75 || (info.velocity.x < -380 && info.offset.x < -30) || (swipePower > 130 && info.offset.x < 0)) {
      advance(1);
    } else if (info.offset.x > 75 && index > 0) {
      advance(-1);
    }
  };

  const progressLabel = `${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-5 sm:max-w-lg">
      {/* Unboxed editorial metadata line */}
      <div className="mb-5 flex w-full items-center justify-between text-xs tracking-wide text-white/55">
        <span className="tabular-nums text-[#FFD166]/85">{progressLabel}</span>
        <div className="flex items-center gap-2 truncate">
          {current.date && <span>{current.date}</span>}
          {current.date && current.location && <span aria-hidden="true">·</span>}
          {current.location && <span>{current.location}</span>}
        </div>
      </div>

      {/* Card Stack Container */}
      <div className="relative aspect-[3/4] w-full max-w-[340px] select-none sm:max-w-[380px]">
        {/* Next Card Peeking Behind */}
        {next && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 origin-bottom translate-y-3 scale-[0.94] rounded-xl border border-white/10 bg-[#0B1020] opacity-55 shadow-2xl transition-transform duration-300"
          >
            <FilmPhoto
              src={next.src}
              alt=""
              mediaType={next.mediaType}
              isPreview
              objectPosition={next.objectPosition}
              tone={next.tone}
              fit={next.fit}
              className="h-full w-full rounded-xl opacity-70"
            />
            <div className="absolute inset-0 rounded-xl bg-[#02030A]/45" />
          </div>
        )}

        {/* Active Swipeable Card */}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.article
            key={current.id || index}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.48}
            onDragEnd={handleDragEnd}
            whileDrag={{ scale: 1.015, rotate: -1.5, cursor: "grabbing" }}
            initial={{ opacity: 0, scale: 0.95, x: exitDirection > 0 ? 36 : -36 }}
            animate={{ opacity: 1, scale: 1, x: 0, rotate: 0 }}
            exit={{
              opacity: 0,
              x: exitDirection > 0 ? -240 : 240,
              rotate: exitDirection > 0 ? -7 : 7,
              transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
            }}
            transition={{ type: "spring", stiffness: 175, damping: 24 }}
            className="relative h-full w-full cursor-grab overflow-hidden rounded-xl border border-white/15 bg-[#0B1020] shadow-[0_28px_70px_rgba(0,0,0,0.72)] touch-pan-y"
          >
            <FilmPhoto
              src={current.src}
              alt={current.caption || "Memory"}
              mediaType={current.mediaType}
              mutedByDefault={current.mutedByDefault ?? true}
              onAudioActiveChange={onMusicDuckChange}
              objectPosition={current.objectPosition}
              tone={current.tone}
              fit={current.fit}
              eager
              className="h-full w-full"
              imgClassName="animate-ken-burns"
            />

            {/* Measured bottom contrast scrim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#02030A]/92 via-[#02030A]/55 to-transparent"
            />

            {/* Handwritten private note (used sparingly) */}
            {current.privateNote && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.6 }}
                className="font-handwritten pointer-events-none absolute top-4 right-4 -rotate-3 text-xl text-[#FFD166] drop-shadow-[0_2px_10px_rgba(2,3,10,0.9)] sm:text-2xl"
              >
                {current.privateNote}
              </motion.p>
            )}

            {/* Caption */}
            {current.caption && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="font-serif-editorial text-base leading-relaxed text-white/95 sm:text-lg">
                  {current.caption}
                </p>
              </div>
            )}
          </motion.article>
        </AnimatePresence>
      </div>

      {/* Controls & Gesture Hint */}
      <div className="mt-6 flex w-full max-w-[340px] items-center justify-between sm:max-w-[380px]">
        <button
          type="button"
          onClick={() => advance(-1)}
          disabled={index === 0}
          aria-label="Previous memory"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/10 text-white/70 transition-colors hover:border-[#FFD166]/40 hover:text-[#FFD166] disabled:pointer-events-none disabled:opacity-25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD166]"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <span className="text-xs tracking-wide text-white/45">
          {index + 1 === total ? "Swipe to continue" : "Swipe or drag"}
        </span>

        <button
          type="button"
          onClick={() => advance(1)}
          aria-label={index + 1 === total ? "Continue to wish" : "Next memory"}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#FFD166]/35 text-[#FFD166] transition-colors hover:border-[#FFD166] hover:bg-[#FFD166]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD166]"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
