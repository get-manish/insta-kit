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

export const CustomMediaViewer = ({ mediaList, initialId, onChange, activeThread, viewer }: CustomMediaViewerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  const currentIndex = mediaList.findIndex(m => m.id === initialId);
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
  const peerUser = activeThread?.users.find(u => u.pk === media.sender_pk);
  const displayName = isSent ? "You" : (peerUser?.full_name || peerUser?.username || "Unknown");
  const pfpUrl = isSent ? viewer?.profile_pic_url : peerUser?.profile_pic_url;

  const renderHeader = () => (
    <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-[100] flex items-center gap-3 bg-black/40 backdrop-blur-xl px-4 py-2.5 rounded-full border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.5)] pointer-events-auto transition-transform">
      <div className="w-10 h-10 rounded-full overflow-hidden bg-zinc-800 shrink-0 border-[1.5px] border-white/10 flex items-center justify-center shadow-inner relative">
        {pfpUrl ? (
          <img src={pfpUrl} alt={displayName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        ) : (
          <UserCircle className="w-6 h-6 text-zinc-400 absolute" />
        )}
      </div>
      <div className="flex flex-col min-w-0 pr-3">
        <span className="text-sm font-semibold text-white leading-tight truncate tracking-tight">{displayName}</span>
        <span className="text-[10px] text-zinc-400 font-medium leading-tight truncate mt-0.5">
          {new Date(media.timestamp).toLocaleString(undefined, {
            month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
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
        <button onClick={handlePrev} className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/40 hover:bg-black/60 rounded-full text-white backdrop-blur-md z-50 transition-colors pointer-events-auto">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
        </button>
      )}
      {currentIndex < mediaList.length - 1 && (
        <button onClick={handleNext} className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/40 hover:bg-black/60 rounded-full text-white backdrop-blur-md z-50 transition-colors pointer-events-auto">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
        </button>
      )}
    </>
  );

  const touchStartX = useRef<number>(0);
  const handleTouchStart = (e: React.TouchEvent) => touchStartX.current = e.touches[0].clientX;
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
      if (e.key === 'ArrowRight' && currentIndex < mediaList.length - 1) onChange(mediaList[currentIndex + 1].id);
      if (e.key === 'ArrowLeft' && currentIndex > 0) onChange(mediaList[currentIndex - 1].id);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, mediaList, onChange]);

  if (!media) return null;

  return (
    <div
      className="w-full h-full flex items-center justify-center relative touch-none bg-black/95 select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="absolute inset-0 max-w-7xl mx-auto flex items-center justify-center">
        {renderHeader()}
        {renderNavArrows()}

        <div className="relative w-full h-[85vh] sm:h-[90vh] flex items-center justify-center px-4 sm:px-16 pointer-events-none">
          {media.content_type === 'video' ? (
            <div className="relative w-full h-full max-w-4xl flex items-center justify-center mt-8">
              <video
                ref={videoRef}
                src={media.url}
                className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl pointer-events-auto"
                autoPlay
                playsInline
                loop
                onTimeUpdate={handleTimeUpdate}
                onClick={togglePlay}
              />
              <div
                className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[90%] max-w-md h-1.5 bg-white/20 rounded-full overflow-hidden pointer-events-auto z-[100]"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!videoRef.current) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const percent = (e.clientX - rect.left) / rect.width;
                  videoRef.current.currentTime = percent * videoRef.current.duration;
                }}
              >
                <div className="h-full bg-pink-500 rounded-full" style={{ width: `${progress}%` }} />
              </div>
              <button onClick={togglePlay} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 p-6 rounded-full bg-black/40 text-white backdrop-blur-md opacity-0 hover:opacity-100 transition-opacity pointer-events-auto z-[100]">
                {isPlaying ? <Pause className="w-10 h-10" /> : <Play className="w-10 h-10 ml-1" />}
              </button>
            </div>
          ) : media.content_type === 'audio' ? (
            <div className="w-full max-w-md bg-zinc-900 rounded-3xl p-8 flex flex-col items-center gap-6 shadow-2xl border border-white/10 pointer-events-auto mt-8">
              <div className="w-24 h-24 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center shadow-[0_0_40px_rgba(168,85,247,0.2)]">
                <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" x2="12" y1="19" y2="22" /></svg>
              </div>
              <div className="text-center">
                <h3 className="text-zinc-100 font-semibold mb-1">Voice Message</h3>
                <p className="text-zinc-500 text-sm">Transferred Audio</p>
              </div>
              <audio
                ref={audioRef}
                src={media.url}
                className="w-full mt-2"
                controls
                autoPlay
                onTimeUpdate={handleTimeUpdate}
              />
            </div>
          ) : (
            <div className="relative w-full h-full flex items-center items-center justify-center mt-8">
              <img
                src={media.url}
                alt="Full preview"
                className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl pointer-events-auto"
                referrerPolicy="no-referrer"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
