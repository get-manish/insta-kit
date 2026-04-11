import { useState, useMemo } from "react";
import { ExtractedMedia, Thread } from "@/types/dashboard";
import { Image as ImageIcon, Film, Link as LinkIcon, Filter, Check, Trash2, ChevronDown, Loader2 } from "lucide-react";
import { MediaItem } from "./MediaItem";

interface MediaGridProps {
  media: ExtractedMedia[];
  activeThread: Thread;
  viewer: any;
  isScraping: boolean;
  onOpenMedia: (id: string) => void;
  onUnsend: (ids: Set<string>) => void;
  activeTab: 'media' | 'reels' | 'urls';
  setActiveTab: (tab: 'media' | 'reels' | 'urls') => void;
  filterMode: 'all' | 'sent' | 'received';
  setFilterMode: (mode: 'all' | 'sent' | 'received') => void;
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
  loadingText
}: MediaGridProps) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const displayedMedia = useMemo(() => {
    return media.filter(m => {
      const mappedType = activeTab === 'reels' ? 'reel' : activeTab === 'urls' ? 'url' : 'media';
      const tabCheck = m.type === mappedType;
      const senderCheck = filterMode === 'all' ? true : filterMode === 'sent' ? m.is_sent : !m.is_sent;
      return tabCheck && senderCheck;
    });
  }, [media, activeTab, filterMode]);

  const toggleSelection = (id: string, is_sent: boolean) => {
    if (!is_sent) return;
    setSelectedIds(prev => {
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
      if (m.type === 'url') {
        window.open(m.url, '_blank');
      } else {
        onOpenMedia(m.id);
      }
    }
  };

  const toggleSelectAll = () => {
    const sentMedia = displayedMedia.filter(m => m.is_sent);
    if (selectedIds.size === sentMedia.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(sentMedia.map(m => m.id)));
    }
  };

  const executeUnsend = () => {
    onUnsend(selectedIds);
    setSelectedIds(new Set());
    setIsSelectMode(false);
  };

  const getTabCount = (tabId: string) => {
    const mappedType = tabId === 'reels' ? 'reel' : tabId === 'urls' ? 'url' : 'media';
    return media.filter(m => {
      const tabCheck = m.type === mappedType;
      const senderCheck = filterMode === 'all' ? true : filterMode === 'sent' ? m.is_sent : !m.is_sent;
      return tabCheck && senderCheck;
    }).length;
  };

  return (
    <div className="flex flex-col gap-2 px-4 lg:px-8 pb-4 border-b border-white/5 shrink-0 relative z-10 w-full mt-2 h-full">
      <div className="flex flex-col min-[870px]:flex-row min-[870px]:items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 min-[870px]:pb-0">
          {[
            { id: 'media', icon: ImageIcon, label: 'Media' },
            { id: 'reels', icon: Film, label: 'Reels' },
            { id: 'urls', icon: LinkIcon, label: 'Urls' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-1.5 min-[400px]:gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 object-none whitespace-nowrap ${
                activeTab === tab.id ? 'bg-white text-black shadow-lg' : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <tab.icon className="w-4 h-4 shrink-0" />
              <span className="max-[400px]:hidden">{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full min-[400px]:ml-1 ${activeTab === tab.id ? 'bg-black/10' : 'bg-white/10'}`}>
                {getTabCount(tab.id)}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full min-[870px]:w-auto shrink-0 justify-between min-[870px]:justify-end">
          <div className="relative flex-1 min-[870px]:w-auto shrink-0 min-w-[120px]">
            <div
              className="flex items-center justify-between w-full min-w-[120px] bg-white/5 hover:bg-white/10 text-[13px] font-medium text-white px-3 py-2.5 rounded-xl border border-white/10 cursor-pointer transition-all h-full"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
            >
              <span className="flex items-center gap-1.5 truncate">
                <Filter className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span className="truncate">{filterMode === 'all' ? 'All Media' : filterMode === 'sent' ? 'Only Sent' : 'Only Received'}</span>
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-zinc-500 shrink-0 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
            </div>
            {isFilterOpen && (
              <div className="absolute top-[calc(100%+8px)] right-0 w-full min-w-[145px] bg-zinc-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden z-[100]">
                <ul className="flex flex-col text-[13px] font-medium text-white">
                  <li className="px-4 py-3 hover:bg-white/10 cursor-pointer transition-colors" onClick={() => { setFilterMode('all'); setIsFilterOpen(false); }}>All Media</li>
                  <li className="px-4 py-3 hover:bg-white/10 cursor-pointer transition-colors border-t border-white/5" onClick={() => { setFilterMode('sent'); setIsFilterOpen(false); }}>Only Sent</li>
                  <li className="px-4 py-3 hover:bg-white/10 cursor-pointer transition-colors border-t border-white/5" onClick={() => { setFilterMode('received'); setIsFilterOpen(false); }}>Only Received</li>
                </ul>
              </div>
            )}
          </div>

          <button
            onClick={() => {
              setIsSelectMode(!isSelectMode);
              setSelectedIds(new Set());
            }}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 border whitespace-nowrap ${
              isSelectMode ? 'bg-pink-500/20 text-pink-400 border-pink-500/50 shadow-[0_0_20px_rgba(236,72,153,0.2)]' : 'bg-white/5 text-zinc-300 hover:bg-white/10 border-white/10'
            }`}
          >
            {isSelectMode ? 'Cancel Selection' : 'Select'}
          </button>
        </div>
      </div>

      {isSelectMode && (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-pink-500/10 border border-pink-500/20 px-4 py-3 rounded-xl mt-2 shadow-inner pointer-events-auto shrink-0">
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <button onClick={toggleSelectAll} className="flex items-center gap-2 group text-pink-400 hover:text-pink-300 transition-colors">
              <div className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${selectedIds.size > 0 ? 'bg-pink-500 border-pink-500' : 'border-pink-500/50 group-hover:border-pink-400'}`}>
                {selectedIds.size > 0 && <Check className="w-3.5 h-3.5 text-white" />}
              </div>
              <span className="text-sm font-medium whitespace-nowrap">Select All</span>
            </button>
            <span className="text-xs font-semibold tracking-wider text-pink-500 bg-pink-500/10 px-2 py-0.5 rounded-md uppercase whitespace-nowrap">
              {selectedIds.size} Selected
            </span>
          </div>
          {selectedIds.size > 0 && (
            <button onClick={executeUnsend} className="flex w-full sm:w-auto justify-center items-center gap-2 bg-red-500 hover:bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.4)] px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:-translate-y-0.5 outline-none whitespace-nowrap">
              <Trash2 className="w-4 h-4 shrink-0" />
              Unsend Deeply
            </button>
          )}
        </div>
      )}

      {/* Extracted Render Surface */}
      <div className="flex-1 overflow-y-auto mt-4 custom-scrollbar rounded-xl">
        {displayedMedia.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-10 h-full text-zinc-600 gap-4 mt-10">
            {isScraping ? (
              <Loader2 className="w-8 h-8 animate-spin text-pink-500/50" />
            ) : (
              <>
                <ImageIcon className="w-10 h-10 opacity-20" />
                <p className="text-sm">No exact media matches actively parsed in this tab yet.</p>
              </>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 min-[300px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 pb-10">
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
              <div className="w-full flex justify-center pb-10">
                <button onClick={() => setRenderLimit(p => p + 30)} className="px-6 py-3 bg-white/5 border border-white/10 hover:bg-white/10 rounded-2xl text-zinc-300 font-medium transition-all shadow-xl hover:shadow-pink-500/10 active:scale-95 group flex items-center gap-2">
                  Load More Remaining ({displayedMedia.length - renderLimit})
                  <ChevronDown className="w-4 h-4 group-hover:text-pink-400 group-hover:translate-y-0.5 transition-all" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
