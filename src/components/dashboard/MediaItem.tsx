import React from "react";
import { ExtractedMedia, Thread } from "@/types/dashboard";
import { LinkIcon, Mic, Film, Check, UserCircle } from "lucide-react";

interface MediaItemProps {
  media: ExtractedMedia;
  activeThread: Thread;
  viewer: any;
  isSelectMode: boolean;
  isSelected: boolean;
  onSelect: (id: string, is_sent: boolean) => void;
  onClick: (m: ExtractedMedia) => void;
}

export const MediaItem = React.memo(({ media, activeThread, viewer, isSelectMode, isSelected, onSelect, onClick }: MediaItemProps) => {
  const isSent = media.is_sent;
  const peerUser = activeThread.users.find(u => u.pk === media.sender_pk);
  const displayName = isSent ? "You" : (peerUser?.full_name || peerUser?.username || "Unknown");
  const pfpUrl = isSent ? viewer?.profile_pic_url : peerUser?.profile_pic_url;

  return (
    <div className="flex flex-col gap-2" style={{ contentVisibility: 'auto', containIntrinsicSize: '250px' }}>
      <div
        onClick={() => onClick(media)}
        className={`group relative aspect-square rounded-2xl bg-white/5 border overflow-hidden hover:border-white/20 transition-all shadow-xl block cursor-pointer ${isSelected ? 'border-pink-500 ring-[3px] ring-pink-500/40 scale-[0.98]' : 'border-white/10'
          } ${isSelectMode && !isSent ? 'opacity-30 grayscale pointer-events-none' : ''}`}
      >
        {isSelectMode && isSent && (
          <div className="absolute top-3 right-3 z-20">
            <div className={`w-6 h-6 rounded-full border-[1.5px] flex items-center justify-center transition-all ${isSelected ? 'bg-pink-500 border-pink-500 text-white scale-110 shadow-[0_0_15px_rgba(236,72,153,0.6)]' : 'border-white/60 bg-black/40 backdrop-blur-sm group-hover:border-white'
              }`}>
              {isSelected && <Check className="w-3.5 h-3.5" />}
            </div>
          </div>
        )}

        {media.type === 'url' ? (
          <div className="w-full h-full p-5 flex flex-col justify-center text-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/5 text-white flex items-center justify-center mx-auto">
              <LinkIcon className="w-5 h-5" />
            </div>
            <p className="text-xs text-zinc-400 break-words line-clamp-3">{media.url}</p>
          </div>
        ) : media.content_type === 'audio' ? (
          <div className="w-full h-full p-5 flex flex-col justify-center text-center gap-3 bg-white/5">
            <div className="w-12 h-12 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center mx-auto shadow-lg shadow-purple-500/10">
              <Mic className="w-6 h-6" />
            </div>
            <div className="mt-2">
              <p className="text-sm font-medium text-purple-400">Voice Message</p>
              <p className="text-[10px] text-zinc-500 mt-1">Audio Recording</p>
            </div>
          </div>
        ) : (
          <>
            <img src={media.preview || media.url} alt="Media" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
            {media.type === 'reel' && (
              <div className="absolute top-3 left-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white border border-white/10 z-10">
                <Film className="w-4 h-4" />
              </div>
            )}
          </>
        )}

        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm z-10 pointer-events-none rounded-2xl">
          <span className="px-4 py-2 bg-white text-black text-xs font-semibold rounded-full shadow-xl">
            {isSelectMode ? (isSelected ? 'Deselect' : 'Select') : (media.type === 'url' ? 'Open Native Link' : 'Preview Media')}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 px-1">
        <div className="w-5 h-5 rounded-full overflow-hidden bg-white/10 shrink-0 border border-white/10 flex items-center justify-center">
          {pfpUrl ? (
            <img src={pfpUrl} alt={displayName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <UserCircle className="w-4 h-4 text-zinc-400" />
          )}
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-medium text-zinc-300 truncate leading-tight">{displayName}</span>
          <span className="text-[10px] text-zinc-500 truncate leading-tight">
            {new Date(media.timestamp).toLocaleString(undefined, {
              month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
            })}
          </span>
        </div>
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  return (
    prevProps.media.id === nextProps.media.id &&
    prevProps.isSelected === nextProps.isSelected &&
    prevProps.isSelectMode === nextProps.isSelectMode
  );
});
