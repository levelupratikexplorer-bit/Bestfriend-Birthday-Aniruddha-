import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FilmPhoto } from "../../components/MemoryCard/FilmPhoto";
import { SwipeGallery } from "../../components/SwipeGallery/SwipeGallery";
import { PhotoItem } from "../../utils/photoHelpers";

interface MemoriesProps {
  driftPhotos: PhotoItem[];
  deckPhotos: PhotoItem[];
  interludeItems?: PhotoItem[];
  interludePhoto?: PhotoItem | null;
  onCardStep: () => void;
  onMusicDuckChange?: (ducked: boolean) => void;
  onComplete: () => void;
}

type MemoryStage = "drift" | "deck" | "interlude";

export function Memories({
  driftPhotos,
  deckPhotos,
  interludeItems,
  interludePhoto,
  onCardStep,
  onMusicDuckChange,
  onComplete,
}: MemoriesProps) {
  const [stage, setStage] = useState<MemoryStage>(driftPhotos.length > 0 ? "drift" : "deck");
  const [interludeIndex, setInterludeIndex] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const onMusicDuckRef = useRef(onMusicDuckChange);
  onMusicDuckRef.current = onMusicDuckChange;

  const resolvedInterludes =
    interludeItems && interludeItems.length > 0
      ? interludeItems
      : interludePhoto
        ? [interludePhoto]
        : [];
  const currentInterlude = resolvedInterludes[interludeIndex] || null;

  const advanceInterlude = () => {
    if (interludeIndex + 1 < resolvedInterludes.length) {
      setInterludeIndex((i) => i + 1);
    } else {
      onMusicDuckRef.current?.(false);
      onCompleteRef.current();
    }
  };

  // Photo B: Memory Drift smoothly settles into Main Memory Deck
  useEffect(() => {
    if (stage !== "drift") return;
    const t = window.setTimeout(() => setStage("deck"), 9500);
    return () => clearTimeout(t);
  }, [stage]);

  // Interlude image auto-advance (videos advance via onEnded so full clip plays)
  useEffect(() => {
    if (stage !== "interlude" || !currentInterlude) return;
    const isVideo =
      currentInterlude.mediaType === "video" || /\.(mp4|webm|mov)$/i.test(currentInterlude.src);
    if (isVideo) return;
    const t = window.setTimeout(() => {
      if (interludeIndex + 1 < resolvedInterludes.length) {
        setInterludeIndex((i) => i + 1);
      } else {
        onMusicDuckRef.current?.(false);
        onCompleteRef.current();
      }
    }, 5200);
    return () => clearTimeout(t);
  }, [stage, currentInterlude, interludeIndex, resolvedInterludes.length]);

  const driftLayouts = [
    "left-[4%] top-[8%] w-28 -rotate-6 sm:left-[8%] sm:top-[10%] sm:w-44",
    "right-[4%] top-[10%] w-28 rotate-5 sm:right-[8%] sm:top-[12%] sm:w-44",
    "left-[5%] bottom-[11%] w-40 -rotate-3 sm:left-[12%] sm:bottom-[12%] sm:w-56",
    "right-[5%] bottom-[10%] w-40 rotate-3 sm:right-[12%] sm:bottom-[12%] sm:w-56",
    "left-1/2 top-[4%] w-28 -translate-x-1/2 rotate-2 sm:top-[6%] sm:w-40",
  ];

  return (
    <section
      aria-label="Memories chapter"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden py-14"
    >
      <AnimatePresence mode="wait">
        {/* Photo B: Floating Memory Drift */}
        {stage === "drift" && (
          <motion.div
            key="drift"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.9 } }}
            transition={{ duration: 0.9 }}
            className="relative flex h-[82dvh] w-full max-w-5xl flex-col items-center justify-center px-6"
          >
            {driftPhotos.slice(0, 5).map((photo, idx) => (
              <motion.div
                key={photo.id || idx}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{
                  opacity: [0, 0.88, 0.8],
                  y: [20, 0, -12],
                  scale: 1,
                }}
                transition={{
                  duration: 5.8,
                  delay: idx * 0.55,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`pointer-events-none absolute overflow-hidden rounded-lg border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.75)] ${
                  idx === 2 || idx === 3 ? "aspect-[4/3]" : "aspect-[4/5]"
                } ${driftLayouts[idx % driftLayouts.length]}`}
              >
                <FilmPhoto
                  src={photo.src}
                  alt={photo.caption || "Floating memory"}
                  objectPosition={photo.objectPosition}
                  tone={photo.tone}
                  eager
                  className="h-full w-full"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[#02030A]/25"
                />
              </motion.div>
            ))}

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.7 }}
              className="relative z-10 max-w-xs text-center sm:max-w-sm"
            >
              <p className="font-serif-editorial text-lg italic text-white/90 drop-shadow-[0_4px_20px_rgba(2,3,10,0.95)] sm:text-xl">
                Little frames that stayed with me.
              </p>
              <button
                type="button"
                onClick={() => setStage("deck")}
                className="mt-5 min-h-[44px] px-4 text-xs tracking-widest text-[#FFD166]/85 transition-colors hover:text-[#FFD166]"
              >
                View memories →
              </button>
            </motion.div>
          </motion.div>
        )}

        {/* Photo C: Main Memory Deck */}
        {stage === "deck" && (
          <motion.div
            key="deck"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.45 } }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            <SwipeGallery
              photos={deckPhotos}
              onCardStep={onCardStep}
              onMusicDuckChange={onMusicDuckChange}
              onComplete={() => {
                onMusicDuckChange?.(false);
                if (resolvedInterludes.length > 0) {
                  setInterludeIndex(0);
                  setStage("interlude");
                } else {
                  onCompleteRef.current();
                }
              }}
            />
          </motion.div>
        )}

        {/* Interlude Videos / Memory Between Scenes */}
        {stage === "interlude" && currentInterlude && (
          <motion.div
            key="interlude"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
            className="fixed inset-0 z-20 flex flex-col items-center justify-center bg-[#02030A] px-5 py-10"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentInterlude.id || interludeIndex}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.01 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex w-full max-w-2xl flex-col items-center"
              >
                {currentInterlude.mediaType === "video" ||
                /\.(mp4|webm|mov)$/i.test(currentInterlude.src) ? (
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/15 bg-[#060914] shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
                    <FilmPhoto
                      src={currentInterlude.src}
                      alt={currentInterlude.caption || "Some memories don't really leave."}
                      mediaType="video"
                      mutedByDefault={currentInterlude.mutedByDefault ?? true}
                      showSoundToggle={currentInterlude.hasAudio !== false}
                      loop={false}
                      onEnded={advanceInterlude}
                      onAudioActiveChange={onMusicDuckChange}
                      videoPaddingClass="p-0"
                      objectPosition={currentInterlude.objectPosition}
                      tone={currentInterlude.tone}
                      eager
                      className="h-full w-full"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#02030A]/80 to-transparent"
                    />
                  </div>
                ) : (
                  <div
                    className={`relative overflow-hidden rounded-xl border border-white/15 shadow-[0_30px_90px_rgba(0,0,0,0.85)] ${
                      currentInterlude.fit === "contain"
                        ? "aspect-[3/4] w-full max-w-[300px] sm:max-w-[340px]"
                        : "aspect-[4/3] w-full"
                    }`}
                  >
                    <FilmPhoto
                      src={currentInterlude.src}
                      alt={currentInterlude.caption || "Some memories don't really leave."}
                      objectPosition={currentInterlude.objectPosition}
                      tone={currentInterlude.tone}
                      eager
                      className="h-full w-full"
                      imgClassName="animate-ken-burns"
                    />
                  </div>
                )}

                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.75 }}
                  className="font-serif-editorial mt-6 px-4 text-center text-2xl font-normal text-white/95 sm:text-3xl"
                >
                  {currentInterlude.caption || "Some memories don't really leave."}
                </motion.p>

                <div className="mt-5 flex items-center gap-4 text-xs tracking-widest text-white/55">
                  {resolvedInterludes.length > 1 && (
                    <span className="tabular-nums text-[#FFD166]/80">
                      {String(interludeIndex + 1).padStart(2, "0")} /{" "}
                      {String(resolvedInterludes.length).padStart(2, "0")}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={advanceInterlude}
                    className="min-h-[44px] px-3 text-xs tracking-widest text-white/70 transition-colors hover:text-[#FFD166] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD166]"
                  >
                    {interludeIndex + 1 < resolvedInterludes.length ? "Next memory →" : "Continue →"}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
