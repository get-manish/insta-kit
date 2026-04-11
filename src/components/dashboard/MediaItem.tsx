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

export const MediaItem = React.memo(
  ({
    media,
    activeThread,
    viewer,
    isSelectMode,
    isSelected,
    onSelect,
    onClick,
  }: MediaItemProps) => {
    const isSent = media.is_sent;
    const peerUser = activeThread.users.find((u) => u.pk === media.sender_pk);
    const displayName = isSent ? "You" : peerUser?.full_name || peerUser?.username || "Unknown";
    const pfpUrl = isSent ? viewer?.profile_pic_url : peerUser?.profile_pic_url;

    return (
      <div
        className="flex flex-col gap-2"
        style={{ contentVisibility: "auto", containIntrinsicSize: "250px" }}
      >
        <div
          onClick={() => onClick(media)}
          className={`group relative block aspect-square cursor-pointer overflow-hidden rounded-2xl border bg-white/5 shadow-xl transition-all hover:border-white/20 ${
            isSelected
              ? "scale-[0.98] border-pink-500 ring-[3px] ring-pink-500/40"
              : "border-white/10"
          } ${isSelectMode && !isSent ? "pointer-events-none opacity-30 grayscale" : ""}`}
        >
          {isSelectMode && isSent && (
            <div className="absolute top-3 right-3 z-20">
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-full border-[1.5px] transition-all ${
                  isSelected
                    ? "scale-110 border-pink-500 bg-pink-500 text-white shadow-[0_0_15px_rgba(236,72,153,0.6)]"
                    : "border-white/60 bg-black/40 backdrop-blur-sm group-hover:border-white"
                }`}
              >
                {isSelected && <Check className="h-3.5 w-3.5" />}
              </div>
            </div>
          )}

          {media.type === "url" ? (
            <div className="flex h-full w-full flex-col justify-center gap-3 p-5 text-center">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-white">
                <LinkIcon className="h-5 w-5" />
              </div>
              <p className="line-clamp-3 text-xs break-words text-zinc-400">{media.url}</p>
            </div>
          ) : media.content_type === "audio" ? (
            <div className="flex h-full w-full flex-col justify-center gap-3 bg-white/5 p-5 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-purple-500/20 text-purple-400 shadow-lg shadow-purple-500/10">
                <Mic className="h-6 w-6" />
              </div>
              <div className="mt-2">
                <p className="text-sm font-medium text-purple-400">Voice Message</p>
                <p className="mt-1 text-[10px] text-zinc-500">Audio Recording</p>
              </div>
            </div>
          ) : (
            <>
              <img
                src={media.preview || media.url}
                alt="Media"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              {media.type === "reel" && (
                <div className="absolute top-3 left-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-black/50 text-white backdrop-blur-md">
                  <Film className="h-4 w-4" />
                </div>
              )}
            </>
          )}

          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-black/60 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
            <span className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-black shadow-xl">
              {isSelectMode
                ? isSelected
                  ? "Deselect"
                  : "Select"
                : media.type === "url"
                  ? "Open Native Link"
                  : "Preview Media"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 px-1">
          <div className="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-white/10">
            {pfpUrl ? (
              <img
                src={pfpUrl}
                alt={displayName}
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <UserCircle className="h-4 w-4 text-zinc-400" />
            )}
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-xs leading-tight font-medium text-zinc-300">
              {displayName}
            </span>
            <span className="truncate text-[10px] leading-tight text-zinc-500">
              {new Date(media.timestamp).toLocaleString(undefined, {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>
      </div>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.media.id === nextProps.media.id &&
      prevProps.isSelected === nextProps.isSelected &&
      prevProps.isSelectMode === nextProps.isSelectMode
    );
  },
);
