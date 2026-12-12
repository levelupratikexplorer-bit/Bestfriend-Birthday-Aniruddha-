import { useCallback, useEffect, useRef, useState } from "react";
import { Howl, Howler } from "howler";
import { birthdayConfig } from "../data/birthdayConfig";

export type SfxName = keyof typeof birthdayConfig.sfx;

export function useSoundEngine() {
  const musicRef = useRef<Howl | null>(null);
  const sfxRef = useRef<Partial<Record<SfxName, Howl>>>({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(0.62);
  const isDuckedRef = useRef(false);
  const volumeRef = useRef(0.62);
  const isMutedRef = useRef(false);

  volumeRef.current = volume;
  isMutedRef.current = isMuted;

  useEffect(() => {
    const music = new Howl({
      src: [birthdayConfig.music],
      loop: true,
      volume: 0,
      preload: true,
      html5: false,
      onplay: () => setIsPlaying(true),
      onpause: () => setIsPlaying(false),
      onstop: () => setIsPlaying(false),
    });
    musicRef.current = music;

    (Object.keys(birthdayConfig.sfx) as SfxName[]).forEach((key) => {
      sfxRef.current[key] = new Howl({
        src: [birthdayConfig.sfx[key]],
        volume: key === "fireworks" ? 0.32 : key === "click" ? 0.25 : 0.4,
        preload: true,
      });
    });

    return () => {
      music.unload();
      Object.values(sfxRef.current).forEach((sound) => sound?.unload());
    };
  }, []);

  const getProgress = useCallback(() => {
    const music = musicRef.current;
    if (!music) return 0;
    const dur = music.duration() || 1;
    const seek = (music.seek() as number) || 0;
    return Math.min(1, Math.max(0, seek / dur));
  }, []);

  const startMusic = useCallback(() => {
    const music = musicRef.current;
    if (!music) return;
    if (!music.playing()) {
      music.volume(0);
      music.play();
      const target = isMutedRef.current ? 0 : isDuckedRef.current ? Math.min(volumeRef.current, 0.12) : volumeRef.current;
      music.fade(0, target, 1500);
    }
  }, []);

  const togglePlay = useCallback(() => {
    const music = musicRef.current;
    if (!music) return;
    if (music.playing()) {
      music.pause();
    } else {
      const target = isMutedRef.current ? 0 : isDuckedRef.current ? Math.min(volumeRef.current, 0.12) : volumeRef.current;
      music.volume(target);
      music.play();
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      Howler.mute(next);
      if (musicRef.current) {
        const target = next ? 0 : isDuckedRef.current ? Math.min(volumeRef.current, 0.12) : volumeRef.current;
        musicRef.current.volume(target);
      }
      return next;
    });
  }, []);

  const setVolume = useCallback(
    (nextVol: number) => {
      const clamped = Math.max(0, Math.min(1, nextVol));
      setVolumeState(clamped);
      if (clamped > 0 && isMuted) {
        setIsMuted(false);
        Howler.mute(false);
      }
      if (musicRef.current) {
        musicRef.current.volume(isDuckedRef.current ? Math.min(clamped, 0.12) : clamped);
      }
    },
    [isMuted]
  );

  const setMusicDucked = useCallback((ducked: boolean) => {
    if (isDuckedRef.current === ducked) return;
    isDuckedRef.current = ducked;
    const music = musicRef.current;
    if (!music || !music.playing()) return;
    const currentVol = music.volume();
    const target = isMutedRef.current
      ? 0
      : ducked
        ? Math.min(volumeRef.current, 0.12)
        : volumeRef.current;
    music.fade(currentVol, target, ducked ? 400 : 650);
  }, []);

  const playSfx = useCallback(
    (name: SfxName) => {
      if (isMuted) return;
      const sound = sfxRef.current[name];
      if (sound) {
        sound.play();
      }
    },
    [isMuted]
  );

  const resetAudio = useCallback(() => {
    isDuckedRef.current = false;
    const music = musicRef.current;
    if (music) {
      music.stop();
    }
  }, []);

  return {
    isPlaying,
    isMuted,
    volume,
    getProgress,
    startMusic,
    togglePlay,
    toggleMute,
    setVolume,
    setMusicDucked,
    playSfx,
    resetAudio,
  };
}
