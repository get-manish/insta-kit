import { useRef, useState, useEffect } from "react";
import { Thread, ExtractedMedia } from "@/types/dashboard";
import { UserCircle, Play, Pause } from "lucide-react";

interface CustomMediaViewerProps {
  mediaList: ExtractedMedia[];
  initialId: string;
  onChange: (id: string) => void;
  activeThread: Thread;
  viewer?: any;
}

export const CustomMediaViewer = ({
  mediaList,
  initialId,
  onChange,
  activeThread,
  viewer,
}: CustomMediaViewerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const currentIndex = mediaList.findIndex((m) => m.id === initialId);
  const media = mediaList[currentIndex] || mediaList[0];

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex < mediaList.length - 1) onChange(mediaList[currentIndex + 1].id);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex > 0) onChange(mediaList[currentIndex - 1].id);
  };

  const isSent = media.is_sent;
  const peerUser = activeThread?.users.find((u) => u.pk === media.sender_pk);
  const displayName = isSent ? "You" : peerUser?.full_name || peerUser?.username || "Unknown";
  const pfpUrl = isSent ? viewer?.profile_pic_url : peerUser?.profile_pic_url;

  const renderHeader = () => (
    <div className="pointer-events-auto absolute top-4 left-4 z-[100] flex items-center gap-3 rounded-full border border-white/10 bg-black/40 px-4 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur-xl transition-transform sm:top-6 sm:left-6">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border-[1.5px] border-white/10 bg-zinc-800 shadow-inner">
        {pfpUrl ? (
          <img
            src={pfpUrl}
            alt={displayName}
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <UserCircle className="absolute h-6 w-6 text-zinc-400" />
        )}
      </div>
      <div className="flex min-w-0 flex-col pr-3">
        <span className="truncate text-sm leading-tight font-semibold tracking-tight text-white">
          {displayName}
        </span>
        <span className="mt-0.5 truncate text-[10px] leading-tight font-medium text-zinc-400">
          {new Date(media.timestamp).toLocaleString(undefined, {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    const mediaEl = videoRef.current || audioRef.current;
    if (!mediaEl) return;
    if (mediaEl.paused) {
      mediaEl.play();
      setIsPlaying(true);
    } else {
      mediaEl.pause();
      setIsPlaying(false);
    }
  };

  const handleTimeUpdate = () => {
    const mediaEl = videoRef.current || audioRef.current;
    if (!mediaEl) return;
    setProgress((mediaEl.currentTime / mediaEl.duration) * 100 || 0);
  };

  const renderNavArrows = () => (
    <>
      {currentIndex > 0 && (
        <button
          onClick={handlePrev}
          className="pointer-events-auto absolute top-1/2 left-4 z-50 -translate-y-1/2 rounded-full bg-black/40 p-3 text-white backdrop-blur-md transition-colors hover:bg-black/60"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
      )}
      {currentIndex < mediaList.length - 1 && (
        <button
          onClick={handleNext}
          className="pointer-events-auto absolute top-1/2 right-4 z-50 -translate-y-1/2 rounded-full bg-black/40 p-3 text-white backdrop-blur-md transition-colors hover:bg-black/60"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      )}
    </>
  );

  const touchStartX = useRef<number>(0);
  const handleTouchStart = (e: React.TouchEvent) => (touchStartX.current = e.touches[0].clientX);
  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0 && currentIndex < mediaList.length - 1) onChange(mediaList[currentIndex + 1].id);
      else if (diff < 0 && currentIndex > 0) onChange(mediaList[currentIndex - 1].id);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" && currentIndex < mediaList.length - 1)
        onChange(mediaList[currentIndex + 1].id);
      if (e.key === "ArrowLeft" && currentIndex > 0) onChange(mediaList[currentIndex - 1].id);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, mediaList, onChange]);

  if (!media) return null;

  return (
    <div
      className="relative flex h-full w-full touch-none items-center justify-center bg-black/95 select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="absolute inset-0 mx-auto flex max-w-7xl items-center justify-center">
        {renderHeader()}
        {renderNavArrows()}

        <div className="pointer-events-none relative flex h-[85vh] w-full items-center justify-center px-4 sm:h-[90vh] sm:px-16">
          {media.content_type === "video" ? (
            <div className="relative mt-8 flex h-full w-full max-w-4xl items-center justify-center">
              <video
                ref={videoRef}
                src={media.url}
                className="pointer-events-auto max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
                autoPlay
                playsInline
                loop
                onTimeUpdate={handleTimeUpdate}
                onClick={togglePlay}
              />
              <div
                className="pointer-events-auto absolute bottom-4 left-1/2 z-[100] h-1.5 w-[90%] max-w-md -translate-x-1/2 overflow-hidden rounded-full bg-white/20"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!videoRef.current) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const percent = (e.clientX - rect.left) / rect.width;
                  videoRef.current.currentTime = percent * videoRef.current.duration;
                }}
              >
                <div
                  className="h-full rounded-full bg-pink-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <button
                onClick={togglePlay}
                className="pointer-events-auto absolute top-1/2 left-1/2 z-[100] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/40 p-6 text-white opacity-0 backdrop-blur-md transition-opacity hover:opacity-100"
              >
                {isPlaying ? <Pause className="h-10 w-10" /> : <Play className="ml-1 h-10 w-10" />}
              </button>
            </div>
          ) : media.content_type === "audio" ? (
            <div className="pointer-events-auto mt-8 flex w-full max-w-md flex-col items-center gap-6 rounded-3xl border border-white/10 bg-zinc-900 p-8 shadow-2xl">
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-purple-500/20 text-purple-400 shadow-[0_0_40px_rgba(168,85,247,0.2)]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              </div>
              <div className="text-center">
                <h3 className="mb-1 font-semibold text-zinc-100">Voice Message</h3>
                <p className="text-sm text-zinc-500">Transferred Audio</p>
              </div>
              <audio
                ref={audioRef}
                src={media.url}
                className="mt-2 w-full"
                controls
                autoPlay
                onTimeUpdate={handleTimeUpdate}
              />
            </div>
          ) : (
            <div className="relative mt-8 flex h-full w-full items-center justify-center">
              <img
                src={media.url}
                alt="Full preview"
                className="pointer-events-auto max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
                referrerPolicy="no-referrer"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
