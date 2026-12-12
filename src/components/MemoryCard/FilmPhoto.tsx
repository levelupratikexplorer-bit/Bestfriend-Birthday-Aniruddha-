import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { getToneFilter } from "../../utils/photoHelpers";

interface FilmPhotoProps {
  src: string;
  alt: string;
  mediaType?: string;
  mutedByDefault?: boolean;
  showSoundToggle?: boolean;
  loop?: boolean;
  onEnded?: () => void;
  isPreview?: boolean;
  onAudioActiveChange?: (active: boolean) => void;
  videoPaddingClass?: string;
  objectPosition?: string;
  tone?: string;
  fit?: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
  grain?: boolean;
}

export function FilmPhoto({
  src,
  alt,
  mediaType = "image",
  mutedByDefault = true,
  showSoundToggle = true,
  loop = true,
  onEnded,
  isPreview = false,
  onAudioActiveChange,
  videoPaddingClass = "px-2 pt-3 pb-20",
  objectPosition = "50% 50%",
  tone,
  fit = "cover",
  className = "",
  imgClassName = "",
  eager = false,
  grain = true,
}: FilmPhotoProps) {
  const [failed, setFailed] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(mutedByDefault);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onAudioActiveRef = useRef(onAudioActiveChange);
  onAudioActiveRef.current = onAudioActiveChange;

  const isVideo = mediaType === "video" || /\.(mp4|webm|mov)$/i.test(src);

  useEffect(() => {
    setFailed(false);
    setIsVideoMuted(mutedByDefault);
  }, [src, mutedByDefault]);

  useEffect(() => {
    if (!isVideo || isPreview) return;
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    const startPlayback = async () => {
      video.muted = mutedByDefault;
      try {
        await video.play();
        if (!cancelled) {
          setIsVideoMuted(video.muted);
          onAudioActiveRef.current?.(!video.muted);
        }
      } catch {
        // Fallback to muted playback if browser blocks unmuted play
        video.muted = true;
        setIsVideoMuted(true);
        onAudioActiveRef.current?.(false);
        try {
          await video.play();
        } catch {
          // Ignore secondary play errors
        }
      }
    };

    startPlayback();

    return () => {
      cancelled = true;
      video.pause();
      onAudioActiveRef.current?.(false);
    };
  }, [isVideo, isPreview, src, mutedByDefault]);

  const handleToggleVideoMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !isVideoMuted;
    video.muted = nextMuted;
    if (video.paused) {
      video.play().catch(() => {});
    }
    setIsVideoMuted(nextMuted);
    onAudioActiveRef.current?.(!nextMuted);
  };

  return (
    <div className={`relative overflow-hidden bg-[#0B1020] ${className}`}>
      {!failed ? (
        isVideo ? (
          isPreview ? (
            <div className="flex h-full w-full items-center justify-center bg-[#070B18] px-2 pt-3 pb-16">
              <video
                src={src}
                muted
                playsInline
                preload="metadata"
                className={`max-h-full max-w-full rounded-sm object-contain opacity-80 ${getToneFilter(tone)}`}
              />
            </div>
          ) : (
            <div className={`relative flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(255,209,102,0.08),rgba(6,9,20,0.98)_72%)] ${videoPaddingClass}`}>
              <video
                ref={videoRef}
                src={src}
                playsInline
                loop={loop}
                autoPlay
                muted={isVideoMuted}
                preload="auto"
                onEnded={onEnded}
                onError={() => setFailed(true)}
                className={`max-h-full max-w-full rounded-sm object-contain shadow-[0_12px_36px_rgba(0,0,0,0.75)] select-none ${getToneFilter(tone)}`}
              />

              {showSoundToggle && (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={handleToggleVideoMute}
                  aria-label={isVideoMuted ? "Unmute video sound" : "Mute video sound"}
                  className="absolute top-3.5 left-3.5 z-20 flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/15 bg-[#02030A]/65 px-3 py-1.5 text-[11px] tracking-wider text-white/85 backdrop-blur-md transition-colors hover:border-[#FFD166]/60 hover:text-[#FFD166] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD166]"
                >
                  {isVideoMuted ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5" />
                      <span>Sound</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-[#FFD166]" />
                      <span className="text-[#FFD166]">Sound on</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )
        ) : fit === "contain" ? (
          <>
            <img
              src={src}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl brightness-50 select-none"
              draggable={false}
            />
            <div className="relative flex h-full w-full items-center justify-center px-2 pt-3 pb-16">
              <img
                src={src}
                alt={alt}
                loading={eager ? "eager" : "lazy"}
                referrerPolicy="no-referrer"
                onError={() => setFailed(true)}
                className={`max-h-full max-w-full rounded-sm object-contain shadow-[0_12px_36px_rgba(0,0,0,0.65)] select-none ${getToneFilter(tone)} ${imgClassName}`}
                draggable={false}
              />
            </div>
          </>
        ) : (
          <img
            src={src}
            alt={alt}
            loading={eager ? "eager" : "lazy"}
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            style={{ objectPosition }}
            className={`h-full w-full object-cover select-none ${getToneFilter(tone)} ${imgClassName}`}
            draggable={false}
          />
        )
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#0B1020] to-[#050816] p-6 text-center">
          <div className="mb-3 h-px w-8 bg-[#FFD166]/40" />
          <p className="font-serif-editorial text-sm italic text-white/70">{alt}</p>
        </div>
      )}
      {grain && (
        <div
          aria-hidden="true"
          className="film-grain pointer-events-none absolute inset-0 opacity-35 mix-blend-overlay"
        />
      )}
    </div>
  );
}
