import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { birthdayConfig } from "../../data/birthdayConfig";
import { PhotoItem } from "../../utils/photoHelpers";
import { FilmPhoto } from "../MemoryCard/FilmPhoto";

interface LetterCardProps {
  embeddedPhotos: PhotoItem[];
  onRevealComplete: () => void;
  onUnlockStarMap: () => void;
}

export function LetterCard({
  embeddedPhotos,
  onRevealComplete,
  onUnlockStarMap,
}: LetterCardProps) {
  const paragraphs = birthdayConfig.letter || [];
  const [visibleCount, setVisibleCount] = useState(1);
  const tapTimesRef = useRef<number[]>([]);
  const onRevealCompleteRef = useRef(onRevealComplete);
  onRevealCompleteRef.current = onRevealComplete;

  useEffect(() => {
    if (visibleCount >= paragraphs.length) {
      const doneTimer = window.setTimeout(() => onRevealCompleteRef.current(), 750);
      return () => clearTimeout(doneTimer);
    }
    const nextTimer = window.setTimeout(() => {
      setVisibleCount((c) => Math.min(paragraphs.length, c + 1));
    }, 460);
    return () => clearTimeout(nextTimer);
  }, [visibleCount, paragraphs.length]);

  // Hidden star requires 3 deliberate taps without any visible cue
  const handleHiddenStarTap = () => {
    const now = Date.now();
    const recent = tapTimesRef.current.filter((t) => now - t < 3500);
    recent.push(now);
    tapTimesRef.current = recent;
    if (recent.length >= 3) {
      tapTimesRef.current = [];
      onUnlockStarMap();
    }
  };

  // Helper to gently highlight nickname moments if present in prose
  const renderProse = (text: string) => {
    const tokens = [
      birthdayConfig.nickname,
      birthdayConfig.playfulNickname,
      "অনিরুদ্ধ",
      "ANIRUDDHA",
    ].filter(Boolean);
    if (tokens.length === 0) return text;
    const escaped = tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const regex = new RegExp(`(${escaped.join("|")})`, "g");
    const parts = text.split(regex);
    return parts.map((part, i) => {
      if (part === birthdayConfig.nickname) {
        return (
          <span key={i} className="font-handwritten text-[1.25em] text-[#FFD166]/95">
            {part}
          </span>
        );
      }
      if (part === birthdayConfig.playfulNickname) {
        return (
          <span key={i} className="font-handwritten text-[1.25em] text-[#F8A5C2]/95">
            {part}
          </span>
        );
      }
      if (part === "অনিরুদ্ধ" || part === "ANIRUDDHA") {
        return (
          <span key={i} className="font-medium text-[#FFD166]/95">
            {part}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
      className="relative mx-auto w-full max-w-xl rounded-xl border border-[#FFD166]/15 bg-[#0B1020]/75 px-6 py-9 shadow-[0_32px_90px_rgba(0,0,0,0.8)] backdrop-blur-md sm:px-12 sm:py-12"
    >
      {/* Subtle warm moonlight glow at top of the page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-32 rounded-t-xl bg-gradient-to-b from-[#FFD166]/[0.05] to-transparent"
      />

      {/* Salutation */}
      <header className="relative mb-7">
        <p className="font-handwritten text-3xl text-[#FFD166] sm:text-4xl">
          Dear {birthdayConfig.name},
        </p>
      </header>

      {/* Letter paragraphs with up to 2 tucked envelope memories */}
      <div className="relative space-y-6 text-[15px] leading-[1.85] font-light text-white/88 sm:text-base">
        {paragraphs.slice(0, visibleCount).map((paragraph, idx) => {
          const isPoem = paragraph.includes("\n");
          const tuckedList = embeddedPhotos.filter((p, pIdx) => {
            const targetIdx =
              typeof p.afterParagraph === "number" && p.afterParagraph < paragraphs.length
                ? p.afterParagraph
                : Math.min(pIdx, Math.max(0, paragraphs.length - 1));
            return targetIdx === idx;
          });

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              {isPoem ? (
                <p className="whitespace-pre-line border-y border-[#FFD166]/12 py-3.5 text-center text-[15px] leading-[1.95] italic text-[#FFD166]/90 sm:text-base">
                  {renderProse(paragraph)}
                </p>
              ) : (
                <p className="whitespace-pre-line">{renderProse(paragraph)}</p>
              )}

              {tuckedList.map((tuckedPhoto, tIdx) => {
                const isVideo =
                  tuckedPhoto.mediaType === "video" ||
                  /\.(mp4|webm|mov)$/i.test(tuckedPhoto.src);
                const tiltClass = (idx + tIdx) % 2 === 0 ? "-rotate-2" : "rotate-2";

                return (
                  <figure
                    key={tuckedPhoto.id || `${idx}-${tIdx}`}
                    className={`mx-auto my-3 ${isVideo ? "w-64 sm:w-72" : "w-56 sm:w-64"} ${tiltClass}`}
                  >
                    <div className="overflow-hidden rounded-sm border border-white/20 bg-[#050816] p-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.65)]">
                      <div
                        className={`${isVideo ? "aspect-video" : "aspect-square"} w-full overflow-hidden`}
                      >
                        <FilmPhoto
                          src={tuckedPhoto.src}
                          alt={tuckedPhoto.caption || "Tucked memory"}
                          mediaType={tuckedPhoto.mediaType}
                          mutedByDefault={tuckedPhoto.mutedByDefault ?? true}
                          showSoundToggle={false}
                          loop
                          videoPaddingClass="p-0"
                          objectPosition={tuckedPhoto.objectPosition}
                          tone={tuckedPhoto.tone}
                          className="h-full w-full"
                        />
                      </div>
                      {tuckedPhoto.caption && (
                        <figcaption className="font-handwritten pt-2 pb-0.5 text-center text-base text-white/75">
                          {tuckedPhoto.caption}
                        </figcaption>
                      )}
                    </div>
                  </figure>
                );
              })}
            </motion.div>
          );
        })}
      </div>

      {/* Signature & Hidden Decorative Star */}
      {visibleCount >= paragraphs.length && (
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 1.0 }}
          className="relative mt-10 flex items-end justify-between border-t border-white/10 pt-6"
        >
          <div>
            <p className="text-xs tracking-wide text-white/45">Always yours,</p>
            <p className="font-handwritten mt-1 text-3xl text-[#FFD166]">
              {birthdayConfig.creatorName}
            </p>
          </div>

          {/* Genuinely hidden tiny star — no tooltip, no label, no pulse */}
          <button
            type="button"
            onClick={handleHiddenStarTap}
            aria-label="Decorative night star"
            className="flex min-h-[44px] min-w-[44px] items-center justify-end text-white/25 transition-colors hover:text-[#FFD166]/45 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#FFD166]/40"
          >
            <svg viewBox="0 0 16 16" className="h-3 w-3 fill-current" aria-hidden="true">
              <path d="M8 0 L9.4 6.6 L16 8 L9.4 9.4 L8 16 L6.6 9.4 L0 8 L6.6 6.6 Z" />
            </svg>
          </button>
        </motion.footer>
      )}
    </motion.article>
  );
}
