import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AudioControl } from "./components/AudioControl/AudioControl";
import { StarDensityMode, StarField } from "./components/StarField/StarField";
import { useSoundEngine } from "./hooks/useSoundEngine";
import { BirthdayWish } from "./sections/BirthdayWish/BirthdayWish";
import { FinalLetter } from "./sections/FinalLetter/FinalLetter";
import { Memories } from "./sections/Memories/Memories";
import { Opening } from "./sections/Opening/Opening";
import { getStoryPhotos } from "./utils/photoHelpers";

type Chapter = "intro" | "memories" | "wish" | "letter";

export default function App() {
  const [chapter, setChapter] = useState<Chapter>("intro");
  const [starMode, setStarMode] = useState<StarDensityMode>("firstStar");
  const [audioVisible, setAudioVisible] = useState(false);
  const [runKey, setRunKey] = useState(0);

  const sound = useSoundEngine();
  const photos = useMemo(() => getStoryPhotos(), []);

  const handleStarTransform = useCallback(() => {
    sound.playSfx("sparkle");
    sound.startMusic();
    setAudioVisible(true);
    setStarMode("galaxy");
  }, [sound]);

  const handleIntroComplete = useCallback(() => {
    setStarMode("galaxy");
    setChapter("memories");
  }, []);

  const handleCardStep = useCallback(() => {
    sound.playSfx("click");
  }, [sound]);

  const handleMemoriesComplete = useCallback(() => {
    setStarMode("darkness");
    setChapter("wish");
  }, []);

  const handleDarkenSky = useCallback(() => {
    setStarMode("darkness");
  }, []);

  const handleWarmGlowToLetter = useCallback(() => {
    setStarMode("still");
  }, []);

  const handleWishComplete = useCallback(() => {
    setStarMode("still");
    setChapter("letter");
  }, []);

  const handleClickSfx = useCallback(() => {
    sound.playSfx("click");
  }, [sound]);

  const handleReplay = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    sound.resetAudio();
    setAudioVisible(false);
    setStarMode("firstStar");
    setChapter("intro");
    setRunKey((k) => k + 1);
  }, [sound]);

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#02030A] text-white">
      <StarField mode={starMode} />

      <AudioControl
        visible={audioVisible}
        isPlaying={sound.isPlaying}
        isMuted={sound.isMuted}
        volume={sound.volume}
        getProgress={sound.getProgress}
        onTogglePlay={sound.togglePlay}
        onToggleMute={sound.toggleMute}
        onVolumeChange={sound.setVolume}
        onClickSfx={handleClickSfx}
      />

      <main className="relative z-10 min-h-[100dvh] w-full">
        <AnimatePresence mode="wait">
          {chapter === "intro" && (
            <motion.div
              key={`intro-${runKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            >
              <Opening
                openingPhoto={photos.opening}
                onStarTransform={handleStarTransform}
                onComplete={handleIntroComplete}
              />
            </motion.div>
          )}

          {chapter === "memories" && (
            <motion.div
              key={`memories-${runKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            >
              <Memories
                driftPhotos={photos.drift}
                deckPhotos={photos.deck}
                interludeItems={photos.interludes}
                interludePhoto={photos.interlude}
                onCardStep={handleCardStep}
                onMusicDuckChange={sound.setMusicDucked}
                onComplete={handleMemoriesComplete}
              />
            </motion.div>
          )}

          {chapter === "wish" && (
            <motion.div
              key={`wish-${runKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <BirthdayWish
                portraitPhoto={photos.portrait}
                portraitPhotos={photos.portraits}
                onPlaySfx={sound.playSfx}
                onDarkenSky={handleDarkenSky}
                onWarmGlowToLetter={handleWarmGlowToLetter}
                onComplete={handleWishComplete}
              />
            </motion.div>
          )}

          {chapter === "letter" && (
            <motion.div
              key={`letter-${runKey}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            >
              <FinalLetter
                letterPhotos={photos.letter}
                montagePhotos={photos.montage}
                onPlaySfx={sound.playSfx}
                onReplay={handleReplay}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
