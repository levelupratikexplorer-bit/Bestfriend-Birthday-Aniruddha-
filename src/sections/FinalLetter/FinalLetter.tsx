import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { StarChartModal } from "../../components/EasterEgg/StarChartModal";
import { LetterCard } from "../../components/LetterCard/LetterCard";
import { FilmPhoto } from "../../components/MemoryCard/FilmPhoto";
import { birthdayConfig } from "../../data/birthdayConfig";
import { SfxName } from "../../hooks/useSoundEngine";
import { PhotoItem } from "../../utils/photoHelpers";

interface FinalLetterProps {
  letterPhotos: PhotoItem[];
  montagePhotos: PhotoItem[];
  onPlaySfx: (name: SfxName) => void;
  onReplay: () => void;
}

type FinalStage = "letter" | "montage" | "closing";

export function FinalLetter({
  letterPhotos,
  montagePhotos,
  onPlaySfx,
  onReplay,
}: FinalLetterProps) {
  const [stage, setStage] = useState<FinalStage>("letter");
  const [letterDone, setLetterDone] = useState(false);
  const [starMapOpen, setStarMapOpen] = useState(false);
  const [montageIndex, setMontageIndex] = useState(0);
  const [closingStep, setClosingStep] = useState(0);

  const onPlaySfxRef = useRef(onPlaySfx);
  onPlaySfxRef.current = onPlaySfx;

  useEffect(() => {
    onPlaySfxRef.current("envelope");
  }, []);

  // Final Memory Montage: 5-7 photos, calm 2.2s crossfade each -> closing title
  useEffect(() => {
    if (stage !== "montage") return;
    if (montagePhotos.length === 0) {
      setStage("closing");
      return;
    }

    const interval = window.setInterval(() => {
      setMontageIndex((prev) => {
        if (prev + 1 >= montagePhotos.length) {
          window.clearInterval(interval);
          window.setTimeout(() => setStage("closing"), 1500);
          return prev;
        }
        return prev + 1;
      });
    }, 2200);

    return () => clearInterval(interval);
  }, [stage, montagePhotos.length]);

  useEffect(() => {
    if (stage !== "closing") return;
    const t1 = window.setTimeout(() => setClosingStep(1), 400);
    const t2 = window.setTimeout(() => setClosingStep(2), 1850);
    const t3 = window.setTimeout(() => setClosingStep(3), 3300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [stage]);

  return (
    <section
      aria-label="Final letter and closing montage"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-16 sm:py-20"
    >
      <AnimatePresence mode="wait">
        {stage === "letter" && (
          <motion.div
            key="letter-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.6 } }}
            className="flex w-full flex-col items-center"
          >
            <LetterCard
              embeddedPhotos={letterPhotos}
              onRevealComplete={() => setLetterDone(true)}
              onUnlockStarMap={() => {
                onPlaySfxRef.current("chime");
                setStarMapOpen(true);
              }}
            />

            <div className="mt-10 min-h-[52px]">
              {letterDone && (
                <motion.button
                  type="button"
                  onClick={() => {
                    onPlaySfxRef.current("click");
                    setMontageIndex(0);
                    setStage(montagePhotos.length > 0 ? "montage" : "closing");
                  }}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 0.85, y: 0 }}
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: 0.6 }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/15 px-6 py-2 text-xs tracking-[0.2em] text-white/80 uppercase transition-colors hover:border-[#FFD166]/60 hover:text-[#FFD166] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD166]"
                >
                  <span>A few last frames</span>
                  <span aria-hidden="true">→</span>
                </motion.button>
              )}
            </div>
          </motion.div>
        )}

        {/* Photo G: Quiet Closing Montage */}
        {stage === "montage" && montagePhotos[montageIndex] && (
          <motion.div
            key="montage-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.65 } }}
            className="flex w-full max-w-sm flex-col items-center justify-center sm:max-w-md"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-lg border border-white/10 shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
              <AnimatePresence mode="sync">
                <motion.div
                  key={montagePhotos[montageIndex].id || montageIndex}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.05, ease: "easeInOut" }}
                  className="absolute inset-0"
                >
                  <FilmPhoto
                    src={montagePhotos[montageIndex].src}
                    alt={montagePhotos[montageIndex].caption || "Closing memory"}
                    objectPosition={montagePhotos[montageIndex].objectPosition}
                    tone={montagePhotos[montageIndex].tone}
                    eager
                    className="h-full w-full"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* Final Closing Words & Replay */}
        {stage === "closing" && (
          <motion.div
            key="closing-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.75 }}
            className="flex max-w-md flex-col items-center text-center"
          >
            <div className="min-h-[110px] space-y-4">
              {closingStep >= 1 && (
                <motion.h2
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="font-serif-editorial text-balance text-3xl text-white sm:text-4xl"
                >
                  Happy Birthday, {birthdayConfig.name}.
                </motion.h2>
              )}
              {closingStep >= 2 && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 0.78, y: 0 }}
                  transition={{ duration: 0.8 }}
                  className="text-sm font-light tracking-wide text-white/75 sm:text-base"
                >
                  Thank you for being you.
                </motion.p>
              )}
            </div>

            {closingStep >= 3 && (
              <motion.button
                type="button"
                onClick={() => {
                  onPlaySfxRef.current("click");
                  onReplay();
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.65 }}
                className="mt-10 min-h-[44px] rounded-full border border-[#FFD166]/45 px-7 py-2.5 text-xs tracking-[0.22em] text-[#FFD166] uppercase transition-colors hover:border-[#FFD166] hover:bg-[#FFD166]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD166]"
              >
                Replay
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <StarChartModal open={starMapOpen} onClose={() => setStarMapOpen(false)} />
    </section>
  );
}
