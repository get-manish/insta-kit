import { useState, useMemo } from "react";
import { ExtractedMedia, Thread } from "@/types/dashboard";
import {
  Image as ImageIcon,
  Film,
  Link as LinkIcon,
  Filter,
  Check,
  Trash2,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { MediaItem } from "./MediaItem";

interface MediaGridProps {
  media: ExtractedMedia[];
  activeThread: Thread;
  viewer: any;
  isScraping: boolean;
  onOpenMedia: (id: string) => void;
  onUnsend: (ids: Set<string>) => void;
  activeTab: "media" | "reels" | "urls";
  setActiveTab: (tab: "media" | "reels" | "urls") => void;
  filterMode: "all" | "sent" | "received";
  setFilterMode: (mode: "all" | "sent" | "received") => void;
  renderLimit: number;
  setRenderLimit: React.Dispatch<React.SetStateAction<number>>;
  loadingText: string;
}

export const MediaGrid = ({
  media,
  activeThread,
  viewer,
  isScraping,
  onOpenMedia,
  onUnsend,
  activeTab,
  setActiveTab,
  filterMode,
  setFilterMode,
  renderLimit,
  setRenderLimit,
  loadingText,
}: MediaGridProps) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const displayedMedia = useMemo(() => {
    return media.filter((m) => {
      const mappedType = activeTab === "reels" ? "reel" : activeTab === "urls" ? "url" : "media";
      const tabCheck = m.type === mappedType;
      const senderCheck =
        filterMode === "all" ? true : filterMode === "sent" ? m.is_sent : !m.is_sent;
      return tabCheck && senderCheck;
    });
  }, [media, activeTab, filterMode]);

  const toggleSelection = (id: string, is_sent: boolean) => {
    if (!is_sent) return;
    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const handleMediaClick = (m: ExtractedMedia) => {
    if (isSelectMode) {
      toggleSelection(m.id, m.is_sent);
    } else {
      if (m.type === "url") {
        window.open(m.url, "_blank");
      } else {
        onOpenMedia(m.id);
      }
    }
  };

  const toggleSelectAll = () => {
    const sentMedia = displayedMedia.filter((m) => m.is_sent);
    if (selectedIds.size === sentMedia.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(sentMedia.map((m) => m.id)));
    }
  };

  const executeUnsend = () => {
    onUnsend(selectedIds);
    setSelectedIds(new Set());
    setIsSelectMode(false);
  };

  const getTabCount = (tabId: string) => {
    const mappedType = tabId === "reels" ? "reel" : tabId === "urls" ? "url" : "media";
    return media.filter((m) => {
      const tabCheck = m.type === mappedType;
      const senderCheck =
        filterMode === "all" ? true : filterMode === "sent" ? m.is_sent : !m.is_sent;
      return tabCheck && senderCheck;
    }).length;
  };

  return (
    <div className="relative z-10 mt-2 flex h-full w-full shrink-0 flex-col gap-2 border-b border-white/5 px-4 pb-4 lg:px-8">
      <div className="flex shrink-0 flex-col justify-between gap-4 min-[870px]:flex-row min-[870px]:items-center">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 min-[870px]:pb-0">
          {[
            { id: "media", icon: ImageIcon, label: "Media" },
            { id: "reels", icon: Film, label: "Reels" },
            { id: "urls", icon: LinkIcon, label: "Urls" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 rounded-xl object-none px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-all duration-300 min-[400px]:gap-2 ${
                activeTab === tab.id
                  ? "bg-white text-black shadow-lg"
                  : "bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              <tab.icon className="h-4 w-4 shrink-0" />
              <span className="max-[400px]:hidden">{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] min-[400px]:ml-1 ${activeTab === tab.id ? "bg-black/10" : "bg-white/10"}`}
              >
                {getTabCount(tab.id)}
              </span>
            </button>
          ))}
        </div>

        <div className="flex w-full shrink-0 flex-wrap items-center justify-between gap-2 min-[870px]:w-auto min-[870px]:justify-end">
          <div className="relative min-w-[120px] flex-1 shrink-0 min-[870px]:w-auto">
            <div
              className="flex h-full w-full min-w-[120px] cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-[13px] font-medium text-white transition-all hover:bg-white/10"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
            >
              <span className="flex items-center gap-1.5 truncate">
                <Filter className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                <span className="truncate">
                  {filterMode === "all"
                    ? "All Media"
                    : filterMode === "sent"
                      ? "Only Sent"
                      : "Only Received"}
                </span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform ${isFilterOpen ? "rotate-180" : ""}`}
              />
            </div>
            {isFilterOpen && (
              <div className="absolute top-[calc(100%+8px)] right-0 z-[100] w-full min-w-[145px] overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-2xl">
                <ul className="flex flex-col text-[13px] font-medium text-white">
                  <li
                    className="cursor-pointer px-4 py-3 transition-colors hover:bg-white/10"
                    onClick={() => {
                      setFilterMode("all");
                      setIsFilterOpen(false);
                    }}
                  >
                    All Media
                  </li>
                  <li
                    className="cursor-pointer border-t border-white/5 px-4 py-3 transition-colors hover:bg-white/10"
                    onClick={() => {
                      setFilterMode("sent");
                      setIsFilterOpen(false);
                    }}
                  >
                    Only Sent
                  </li>
                  <li
                    className="cursor-pointer border-t border-white/5 px-4 py-3 transition-colors hover:bg-white/10"
                    onClick={() => {
                      setFilterMode("received");
                      setIsFilterOpen(false);
                    }}
                  >
                    Only Received
                  </li>
                </ul>
              </div>
            )}
          </div>

          <button
            onClick={() => {
              setIsSelectMode(!isSelectMode);
              setSelectedIds(new Set());
            }}
            className={`rounded-xl border px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-all duration-300 ${
              isSelectMode
                ? "border-pink-500/50 bg-pink-500/20 text-pink-400 shadow-[0_0_20px_rgba(236,72,153,0.2)]"
                : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
            }`}
          >
            {isSelectMode ? "Cancel Selection" : "Select"}
          </button>
        </div>
      </div>

      {isSelectMode && (
        <div className="pointer-events-auto mt-2 flex shrink-0 flex-col items-start justify-between gap-3 rounded-xl border border-pink-500/20 bg-pink-500/10 px-4 py-3 shadow-inner sm:flex-row sm:items-center">
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <button
              onClick={toggleSelectAll}
              className="group flex items-center gap-2 text-pink-400 transition-colors hover:text-pink-300"
            >
              <div
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${selectedIds.size > 0 ? "border-pink-500 bg-pink-500" : "border-pink-500/50 group-hover:border-pink-400"}`}
              >
                {selectedIds.size > 0 && <Check className="h-3.5 w-3.5 text-white" />}
              </div>
              <span className="text-sm font-medium whitespace-nowrap">Select All</span>
            </button>
            <span className="rounded-md bg-pink-500/10 px-2 py-0.5 text-xs font-semibold tracking-wider whitespace-nowrap text-pink-500 uppercase">
              {selectedIds.size} Selected
            </span>
          </div>
          {selectedIds.size > 0 && (
            <button
              onClick={executeUnsend}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold whitespace-nowrap text-white shadow-[0_0_15px_rgba(239,68,68,0.4)] transition-all outline-none hover:-translate-y-0.5 hover:bg-red-600 sm:w-auto"
            >
              <Trash2 className="h-4 w-4 shrink-0" />
              Unsend Deeply
            </button>
          )}
        </div>
      )}

      {/* Extracted Render Surface */}
      <div className="custom-scrollbar mt-4 flex-1 overflow-y-auto rounded-xl">
        {displayedMedia.length === 0 ? (
          <div className="mt-10 flex h-full flex-col items-center justify-center gap-4 p-10 text-zinc-600">
            {isScraping ? (
              <Loader2 className="h-8 w-8 animate-spin text-pink-500/50" />
            ) : (
              <>
                <ImageIcon className="h-10 w-10 opacity-20" />
                <p className="text-sm">No exact media matches actively parsed in this tab yet.</p>
              </>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 pb-10 min-[300px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
              {displayedMedia.slice(0, renderLimit).map((m, i) => (
                <MediaItem
                  key={m.id + i}
                  media={m}
                  activeThread={activeThread}
                  viewer={viewer}
                  isSelectMode={isSelectMode}
                  isSelected={selectedIds.has(m.id)}
                  onSelect={toggleSelection}
                  onClick={handleMediaClick}
                />
              ))}
            </div>

            {renderLimit < displayedMedia.length && (
              <div className="flex w-full justify-center pb-10">
                <button
                  onClick={() => setRenderLimit((p) => p + 30)}
                  className="group flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-3 font-medium text-zinc-300 shadow-xl transition-all hover:bg-white/10 hover:shadow-pink-500/10 active:scale-95"
                >
                  Load More Remaining ({displayedMedia.length - renderLimit})
                  <ChevronDown className="h-4 w-4 transition-all group-hover:translate-y-0.5 group-hover:text-pink-400" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
