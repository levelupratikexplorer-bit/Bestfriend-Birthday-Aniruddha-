import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FilmPhoto } from "../../components/MemoryCard/FilmPhoto";
import { birthdayConfig } from "../../data/birthdayConfig";
import { PhotoItem } from "../../utils/photoHelpers";

interface OpeningProps {
  openingPhoto: PhotoItem | null;
  onStarTransform: () => void;
  onComplete: () => void;
}

type OpeningPhase = "awaiting" | "title" | "memory";

export function Opening({ openingPhoto, onStarTransform, onComplete }: OpeningProps) {
  const [phase, setPhase] = useState<OpeningPhase>("awaiting");
  const [introStep, setIntroStep] = useState(0);
  const [titleStep, setTitleStep] = useState(0);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const heroPhoto =
    birthdayConfig.photos.find((p) => p.slot === "teaser") ||
    openingPhoto;
  const childhoodPolaroid =
    birthdayConfig.photos.find((p) => p.id === "drift-02") ||
    birthdayConfig.photos.find((p) => p.slot === "drift") ||
    openingPhoto;

  // Sequential reveal in Scene One darkness
  useEffect(() => {
    if (phase !== "awaiting") return;
    const t1 = window.setTimeout(() => setIntroStep(1), 450);
    const t2 = window.setTimeout(() => setIntroStep(2), 1450);
    const t3 = window.setTimeout(() => setIntroStep(3), 2450);
    const t4 = window.setTimeout(() => setIntroStep(4), 3450);
    const t5 = window.setTimeout(() => setIntroStep(5), 4450);
    const t6 = window.setTimeout(() => setIntroStep(6), 5350);
    const t7 = window.setTimeout(() => setIntroStep(7), 6150);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
      clearTimeout(t6);
      clearTimeout(t7);
    };
  }, [phase]);

  // Title reveal -> Opening Memory -> Transition to Memories
  useEffect(() => {
    if (phase !== "title") return;
    const t1 = window.setTimeout(() => setTitleStep(1), 400);
    const t2 = window.setTimeout(() => setTitleStep(2), 1950);
    const t3 = window.setTimeout(() => setTitleStep(3), 3450);
    const t4 = window.setTimeout(() => {
      if (openingPhoto) {
        setPhase("memory");
      } else {
        onCompleteRef.current();
      }
    }, 7600);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [phase, openingPhoto]);

  useEffect(() => {
    if (phase !== "memory") return;
    const t = window.setTimeout(() => onCompleteRef.current(), 6800);
    return () => clearTimeout(t);
  }, [phase]);

  const handleOpen = () => {
    onStarTransform();
    setPhase("title");
  };

  return (
    <section
      aria-label="Opening scene"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-5 py-8 sm:px-6 sm:py-12"
    >
      <AnimatePresence mode="wait">
        {phase === "awaiting" && (
          <motion.div
            key="awaiting"
            exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } }}
            className="flex w-full max-w-lg flex-col items-center text-center"
          >
            {/* Softly pulsing golden star with delicate celestial flare */}
            <motion.div
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: [0.65, 1, 0.72], scale: [0.94, 1.16, 0.94] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              className="relative mb-6 flex h-7 w-7 items-center justify-center sm:mb-8"
            >
              <span className="absolute h-6 w-6 rounded-full bg-[#FFD166]/20 blur-md" />
              <span className="absolute h-[1px] w-4 bg-gradient-to-r from-transparent via-[#FFD166]/70 to-transparent" />
              <span className="absolute h-4 w-[1px] bg-gradient-to-b from-transparent via-[#FFD166]/70 to-transparent" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-[#FFD166] shadow-[0_0_18px_4px_rgba(255,209,102,0.85)]" />
            </motion.div>

            {/* Personalized Greeting & Staggered Invitation Message */}
            <div className="min-h-[210px] space-y-3 sm:min-h-[225px]">
              {introStep >= 1 && (
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="font-serif-editorial text-balance text-xl leading-snug text-white/95 sm:text-2xl"
                >
                  Hey Mere Bondhu Lolita... 😚😁 I made this for youuuu
                </motion.p>
              )}

              {introStep >= 2 && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 0.82, y: 0 }}
                  transition={{ duration: 0.65 }}
                  className="pt-1 text-sm font-light tracking-wide text-white/80 sm:text-base"
                >
                  Some moments are too beautiful to be forgotten.
                </motion.p>
              )}

              {introStep >= 3 && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 0.76, y: 0 }}
                  transition={{ duration: 0.65 }}
                  className="text-sm font-light tracking-wide text-white/75 sm:text-base"
                >
                  Some memories deserve to be revisited.
                </motion.p>
              )}

              {introStep >= 4 && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 0.72, y: 0 }}
                  transition={{ duration: 0.65 }}
                  className="text-sm font-light tracking-wide text-[#C8B6FF]/85 sm:text-base"
                >
                  And some people deserve something a little more special.
                </motion.p>
              )}

              {introStep >= 5 && (
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                  className="font-caveat mx-auto max-w-md pt-2 text-xl leading-snug text-[#FFD166]/95 drop-shadow-[0_2px_14px_rgba(255,209,102,0.18)] sm:text-2xl"
                >
                  So, I made this for you For 4 month almost 94 days almost 330 hours and 19,800 minutes Just For YOU ☺️🫀🫂
                </motion.p>
              )}
            </div>

            {/* Large Opening Hero Portrait + Small Tucked Childhood Polaroid */}
            <div className="relative mt-5 flex min-h-[260px] w-full items-center justify-center sm:mt-6 sm:min-h-[320px]">
              {introStep >= 6 && heroPhoto && (
                <motion.div
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                  className="relative w-[86vw] max-w-[360px] sm:max-w-[420px]"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(255,209,102,0.22)_0%,rgba(200,182,255,0.09)_48%,transparent_74%)] blur-2xl"
                  />

                  {/* Big Hero Portrait Frame */}
                  <div className="relative overflow-hidden rounded-xl border border-[#FFD166]/25 bg-[#050816] p-1.5 shadow-[0_28px_80px_rgba(0,0,0,0.88)]">
                    <div className="aspect-[4/4.2] w-full overflow-hidden rounded-lg bg-[#0B1020]">
                      <FilmPhoto
                        src={heroPhoto.src}
                        alt={heroPhoto.caption || "Opening memory"}
                        objectPosition={heroPhoto.objectPosition || "55% 22%"}
                        tone={heroPhoto.tone || "warm"}
                        eager
                        className="h-full w-full"
                        imgClassName="scale-[1.10] origin-[56%_22%]"
                      />
                    </div>
                  </div>

                  {/* Small Childhood Polaroid inside classic frame */}
                  {childhoodPolaroid && (
                    <motion.div
                      initial={{ opacity: 0, y: 12, scale: 0.9, rotate: 9 }}
                      animate={{ opacity: 1, y: 0, scale: 1, rotate: 5 }}
                      transition={{ delay: 0.28, duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute -right-2 -bottom-4 z-10 w-24 rounded-[3px] border border-white/20 bg-[#F6F1E7] p-1.5 pb-4 shadow-[0_20px_48px_rgba(0,0,0,0.88)] sm:-right-6 sm:-bottom-5 sm:w-28"
                    >
                      <div className="aspect-[4/5] w-full overflow-hidden rounded-[1px] bg-[#0B1020]">
                        <FilmPhoto
                          src={childhoodPolaroid.src}
                          alt={childhoodPolaroid.caption || "Childhood memory"}
                          objectPosition={childhoodPolaroid.objectPosition || "55% 22%"}
                          tone={childhoodPolaroid.tone || "amber"}
                          eager
                          className="h-full w-full"
                        />
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </div>

            {/* Polished Surprise CTA Button + Handwritten Signature */}
            <div className="mt-8 flex min-h-[108px] flex-col items-center sm:mt-9">
              {introStep >= 7 && (
                <>
                  <motion.button
                    type="button"
                    onClick={handleOpen}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      boxShadow: [
                        "0 0 18px rgba(255, 209, 102, 0.12)",
                        "0 0 28px rgba(255, 209, 102, 0.28)",
                        "0 0 18px rgba(255, 209, 102, 0.12)",
                      ],
                    }}
                    transition={{
                      opacity: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
                      y: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
                      boxShadow: { duration: 3.2, repeat: Infinity, ease: "easeInOut" },
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="group inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#FFD166]/65 bg-transparent px-7 py-2.5 text-sm tracking-wide text-[#FFD166] transition-colors duration-200 hover:border-[#FFD166] hover:bg-[#FFD166]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD166]"
                  >
                    <span>Open your birthday surprise</span>
                    <motion.span
                      aria-hidden="true"
                      animate={{ x: [0, 3, 0] }}
                      transition={{ duration: 2.0, repeat: Infinity, ease: "easeInOut" }}
                      className="inline-block transition-transform duration-200 group-hover:translate-x-1"
                    >
                      →
                    </motion.span>
                  </motion.button>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.9 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className="font-handwritten mt-5 space-y-0.5 text-center"
                  >
                    <p className="text-lg text-white/65">With Affection,</p>
                    <p className="text-2xl text-[#FFD166]/95">PRATIK (your pp)</p>
                  </motion.div>
                </>
              )}
            </div>
          </motion.div>
        )}

        {phase === "title" && (
          <motion.div
            key="title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.9 } }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-w-xl flex-col items-center text-center"
          >
            {/* Expanding golden bloom */}
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.2, opacity: 0.85 }}
              animate={{ scale: 3.0, opacity: 0 }}
              transition={{ duration: 2.8, ease: "easeOut" }}
              className="pointer-events-none absolute h-40 w-40 rounded-full bg-[#FFD166]/25 blur-3xl"
            />

            {titleStep >= 1 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-3"
              >
                <p className="font-serif-editorial text-lg tracking-wide text-[#FFD166]/90 sm:text-xl">
                  Happy Birthday
                </p>
                <h1 className="font-serif-editorial text-balance text-5xl font-normal tracking-tight text-white sm:text-6xl md:text-7xl">
                  {birthdayConfig.name}
                </h1>
              </motion.div>
            )}

            <div className="mt-8 min-h-[84px] space-y-4">
              {titleStep >= 2 && (
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75 }}
                  className="max-w-sm text-sm leading-relaxed font-light text-white/75 sm:text-base"
                >
                  I hope today becomes one of your happiest memories.
                </motion.p>
              )}

              {titleStep >= 3 && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.88 }}
                  transition={{ duration: 0.8 }}
                  className="font-handwritten text-2xl text-[#FFD166]/90 sm:text-3xl"
                >
                  ...{birthdayConfig.nickname}.
                </motion.p>
              )}
            </div>

            {titleStep >= 3 && (
              <motion.button
                type="button"
                onClick={() => (openingPhoto ? setPhase("memory") : onCompleteRef.current())}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.65 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="mt-6 min-h-[44px] px-4 text-xs tracking-widest text-white/60 transition-colors hover:text-[#FFD166]"
              >
                Continue →
              </motion.button>
            )}
          </motion.div>
        )}

        {phase === "memory" && openingPhoto && (
          <motion.div
            key="opening-memory"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full max-w-sm flex-col items-center text-center sm:max-w-md"
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
              <FilmPhoto
                src={openingPhoto.src}
                alt={openingPhoto.caption || "Opening memory"}
                objectPosition={openingPhoto.objectPosition}
                tone={openingPhoto.tone}
                eager
                className="h-full w-full"
                imgClassName="animate-ken-burns"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#02030A]/80 via-transparent to-[#02030A]/25"
              />
            </div>

            {openingPhoto.caption && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.75 }}
                className="font-serif-editorial mt-6 text-base italic text-white/80 sm:text-lg"
              >
                {openingPhoto.caption}
              </motion.p>
            )}

            <motion.button
              type="button"
              onClick={() => onCompleteRef.current()}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.75 }}
              whileHover={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="mt-6 min-h-[44px] px-4 text-xs tracking-widest text-white/65 transition-colors hover:text-[#FFD166]"
            >
              Continue →
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
