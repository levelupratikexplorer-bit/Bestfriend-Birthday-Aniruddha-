import { useCallback, useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "motion/react";
import { BirthdayCake, CakeVisualStage } from "../../components/BirthdayCake/BirthdayCake";
import { FilmPhoto } from "../../components/MemoryCard/FilmPhoto";
import { birthdayConfig } from "../../data/birthdayConfig";
import { SfxName } from "../../hooks/useSoundEngine";
import { PhotoItem } from "../../utils/photoHelpers";

interface BirthdayWishProps {
  portraitPhoto: PhotoItem | null;
  portraitPhotos?: PhotoItem[];
  onPlaySfx: (name: SfxName) => void;
  onDarkenSky: () => void;
  onWarmGlowToLetter: () => void;
  onComplete: () => void;
}

type WishSequencePhase =
  | "portrait"
  | "cakeReveal"
  | "anticipation"
  | "darkness"
  | "wishPrompt"
  | "celebration"
  | "transitionToLetter";

export function BirthdayWish({
  portraitPhoto,
  portraitPhotos,
  onPlaySfx,
  onDarkenSky,
  onWarmGlowToLetter,
  onComplete,
}: BirthdayWishProps) {
  const portraits =
    portraitPhotos && portraitPhotos.length > 0
      ? portraitPhotos
      : portraitPhoto
        ? [portraitPhoto]
        : [];
  const [phase, setPhase] = useState<WishSequencePhase>(portraits.length > 0 ? "portrait" : "cakeReveal");
  const [portraitIndex, setPortraitIndex] = useState(0);
  const [cakeStage, setCakeStage] = useState<CakeVisualStage>("dark");
  const [promptStep, setPromptStep] = useState(0);
  const [celebrationStep, setCelebrationStep] = useState(0);
  const timersRef = useRef<number[]>([]);

  const callbacksRef = useRef({
    onPlaySfx,
    onDarkenSky,
    onWarmGlowToLetter,
    onComplete,
  });
  callbacksRef.current = {
    onPlaySfx,
    onDarkenSky,
    onWarmGlowToLetter,
    onComplete,
  };

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // Photo E: Brief sequential editorial portraits -> darkness -> candlelight
  useEffect(() => {
    if (phase !== "portrait") return;
    callbacksRef.current.onDarkenSky();
    if (portraits.length === 0) {
      setPhase("cakeReveal");
      return;
    }
    const t = window.setTimeout(() => {
      if (portraitIndex + 1 < portraits.length) {
        setPortraitIndex((i) => i + 1);
      } else {
        setPhase("cakeReveal");
      }
    }, 3000);
    return () => clearTimeout(t);
  }, [phase, portraitIndex, portraits.length]);

  // Cake reveal sequence: darkness -> glow -> flames -> silhouette -> full cake -> prompt
  useEffect(() => {
    if (phase !== "cakeReveal") return;
    callbacksRef.current.onDarkenSky();

    const t1 = window.setTimeout(() => setCakeStage("glow"), 250);
    const t2 = window.setTimeout(() => setCakeStage("flames"), 1100);
    const t3 = window.setTimeout(() => setCakeStage("silhouette"), 2200);
    const t4 = window.setTimeout(() => setCakeStage("lit"), 3400);

    const t5 = window.setTimeout(() => setPromptStep(1), 4500); // Close your eyes.
    const t6 = window.setTimeout(() => setPromptStep(2), 5900); // Make a wish.
    const t7 = window.setTimeout(() => setPromptStep(3), 7300); // Whenever you're ready...
    const t8 = window.setTimeout(() => setPromptStep(4), 8500); // Tap the candle.

    return () => {
      [t1, t2, t3, t4, t5, t6, t7, t8].forEach(clearTimeout);
    };
  }, [phase]);

  const fireRestrainedFireworks = useCallback(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const colors = ["#FFD166", "#FFFFFF", "#C8B6FF"];

    // 1. One tiny golden spark
    confetti({
      particleCount: 10,
      spread: 28,
      startVelocity: 18,
      gravity: 0.45,
      scalar: 0.65,
      ticks: 140,
      origin: { x: 0.5, y: 0.36 },
      colors: ["#FFD166"],
      disableForReducedMotion: true,
    });

    // 2. Second spark
    schedule(() => {
      confetti({
        particleCount: 16,
        spread: 42,
        startVelocity: 22,
        gravity: 0.42,
        scalar: 0.72,
        ticks: 160,
        origin: { x: 0.38, y: 0.31 },
        colors: ["#FFD166", "#FFFFFF"],
        disableForReducedMotion: true,
      });
    }, 420);

    // 3. Cinematic restrained bursts
    const burstSchedule = [
      { delay: 850, x: 0.64, y: 0.28, count: 28 },
      { delay: 1450, x: 0.32, y: 0.24, count: 26 },
      { delay: 2100, x: 0.5, y: 0.22, count: 34 },
      { delay: 2850, x: 0.7, y: 0.33, count: 22 },
    ];

    burstSchedule.forEach((b, idx) => {
      schedule(() => {
        if (idx === 0 || idx === 2) {
          callbacksRef.current.onPlaySfx("fireworks");
        }
        confetti({
          particleCount: b.count,
          spread: 68,
          startVelocity: 24,
          gravity: 0.38,
          decay: 0.93,
          scalar: 0.78,
          ticks: 220,
          origin: { x: b.x, y: b.y },
          colors,
          disableForReducedMotion: true,
        });
      }, b.delay);
    });
  }, [schedule]);

  const handleTapCandle = () => {
    if (phase !== "cakeReveal" || promptStep < 2) return;

    // Phase 1: Anticipation
    setPhase("anticipation");
    setCakeStage("anticipation");
    callbacksRef.current.onPlaySfx("click");

    // Phase 2: Darkness (~1.0s hold)
    schedule(() => {
      setPhase("darkness");
      setCakeStage("extinguished");
      callbacksRef.current.onPlaySfx("candle");
    }, 550);

    // Phase 3: Wish ("Wish made?")
    schedule(() => {
      setPhase("wishPrompt");
      callbacksRef.current.onPlaySfx("chime");
    }, 1600);

    // Phase 4: Celebration
    schedule(() => {
      setPhase("celebration");
      setCelebrationStep(1);
      fireRestrainedFireworks();
    }, 3100);

    schedule(() => {
      setCelebrationStep(2);
    }, 5600);

    // Cake -> Letter transition
    schedule(() => {
      setPhase("transitionToLetter");
      callbacksRef.current.onWarmGlowToLetter();
    }, 9400);

    schedule(() => {
      callbacksRef.current.onComplete();
    }, 10800);
  };

  return (
    <section
      aria-label="Midnight birthday wish"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-6 py-10"
    >
      <AnimatePresence mode="wait">
        {/* Photo E: Brief Sequential Editorial Portraits before Candlelight */}
        {phase === "portrait" && portraits[portraitIndex] && (
          <motion.div
            key={`cake-portrait-${portraits[portraitIndex].id || portraitIndex}`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center justify-center"
          >
            <div className="h-56 w-56 overflow-hidden rounded-full shadow-[0_0_80px_rgba(200,182,255,0.12)] sm:h-64 sm:w-64">
              <FilmPhoto
                src={portraits[portraitIndex].src}
                alt={birthdayConfig.name}
                objectPosition={portraits[portraitIndex].objectPosition}
                tone={portraits[portraitIndex].tone}
                eager
                grain={false}
                className="h-full w-full"
                imgClassName={
                  portraits[portraitIndex].src.includes("WA0013")
                    ? "scale-[1.08] origin-[58%_24%]"
                    : ""
                }
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cake & Wish Sequence */}
      {phase !== "portrait" && (
        <motion.div
          animate={{
            opacity: phase === "transitionToLetter" ? 0 : 1,
          }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
          className="relative flex w-full max-w-lg flex-col items-center justify-center text-center"
        >
          <BirthdayCake
            stage={cakeStage}
            canTap={phase === "cakeReveal" && promptStep >= 2}
            onTapCandle={handleTapCandle}
          />

          {/* Secondary Typography below the cake */}
          <div className="mt-4 flex min-h-[110px] flex-col items-center justify-start space-y-2.5">
            {phase === "cakeReveal" && (
              <>
                {promptStep >= 1 && (
                  <motion.p
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 0.85, y: 0 }}
                    transition={{ duration: 0.65 }}
                    className="font-serif-editorial text-lg text-white/85 sm:text-xl"
                  >
                    Close your eyes.
                  </motion.p>
                )}
                {promptStep >= 2 && (
                  <motion.p
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 0.8, y: 0 }}
                    transition={{ duration: 0.65 }}
                    className="text-sm font-light tracking-wide text-white/70 sm:text-base"
                  >
                    Make a wish.
                  </motion.p>
                )}
                {promptStep >= 3 && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.55 }}
                    transition={{ duration: 0.65 }}
                    className="text-xs tracking-wide text-white/55"
                  >
                    Whenever you&apos;re ready...
                  </motion.p>
                )}
                {promptStep >= 4 && (
                  <motion.button
                    type="button"
                    onClick={handleTapCandle}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0.55, 1, 0.55] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                    className="mt-1 min-h-[44px] px-4 text-xs tracking-[0.2em] text-[#FFD166] uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD166]"
                  >
                    Tap the candle
                  </motion.button>
                )}
              </>
            )}

            {phase === "wishPrompt" && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65 }}
                className="font-serif-editorial text-xl italic text-[#FFD166]/90 sm:text-2xl"
              >
                Wish made?
              </motion.p>
            )}

            {phase === "celebration" && (
              <div className="space-y-3">
                {celebrationStep >= 1 && (
                  <motion.h2
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.85 }}
                    className="font-handwritten text-4xl text-[#FFD166] sm:text-5xl"
                  >
                    Happy Birthday, {birthdayConfig.nickname}.
                  </motion.h2>
                )}
                {celebrationStep >= 2 && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.8 }}
                    transition={{ duration: 0.9 }}
                    className="font-serif-editorial text-sm italic text-white/80 sm:text-base"
                  >
                    I hope you wished for something beautiful.
                  </motion.p>
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Soft warm glow emerging elsewhere to lead into the final letter */}
      <AnimatePresence>
        {phase === "transitionToLetter" && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 0.75, scale: 1.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.0, ease: "easeOut" }}
            className="pointer-events-none absolute top-[35%] h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(255,209,102,0.22)_0%,rgba(200,182,255,0.08)_50%,transparent_75%)] blur-3xl"
          />
        )}
      </AnimatePresence>
    </section>
  );
}
