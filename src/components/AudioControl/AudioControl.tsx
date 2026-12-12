import { useEffect, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface AudioControlProps {
  visible: boolean;
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  getProgress: () => number;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onVolumeChange: (val: number) => void;
  onClickSfx: () => void;
}

export function AudioControl({
  visible,
  isPlaying,
  isMuted,
  volume,
  getProgress,
  onTogglePlay,
  onToggleMute,
  onVolumeChange,
  onClickSfx,
}: AudioControlProps) {
  const [showVolume, setShowVolume] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible || !isPlaying) return;
    const id = window.setInterval(() => {
      setProgress(getProgress());
    }, 250);
    return () => clearInterval(id);
  }, [visible, isPlaying, getProgress]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          aria-label="Background music controls"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed top-4 right-4 z-40 flex items-center gap-1 rounded-full border border-white/10 bg-[#050816]/75 px-2 py-1 backdrop-blur-md sm:top-6 sm:right-6"
          onMouseLeave={() => setShowVolume(false)}
        >
          <button
            type="button"
            onClick={() => {
              onClickSfx();
              onTogglePlay();
            }}
            aria-label={isPlaying ? "Pause music" : "Play music"}
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-white/80 transition-colors hover:text-[#FFD166] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD166]"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-[1px]" />}
          </button>

          {/* Subtle progress track */}
          <div
            aria-hidden="true"
            className="relative h-[2px] w-10 overflow-hidden rounded-full bg-white/15 sm:w-14"
          >
            <div
              className="h-full bg-[#FFD166]/80 transition-[width] duration-200"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>

          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => {
                onClickSfx();
                onToggleMute();
              }}
              onMouseEnter={() => setShowVolume(true)}
              aria-label={isMuted ? "Unmute music" : "Mute music"}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full text-white/75 transition-colors hover:text-[#FFD166] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD166]"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="h-4 w-4 text-white/45" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>

            <AnimatePresence>
              {showVolume && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 72 }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="hidden items-center overflow-hidden pr-2 sm:flex"
                >
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                    aria-label="Music volume"
                    className="h-1 w-16 cursor-pointer accent-[#FFD166]"
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
