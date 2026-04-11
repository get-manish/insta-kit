import { useEffect, useState, useMemo } from "react";
import { Thread } from "@/types/dashboard";
import { LogOut, LogsIcon, Search, Loader2, UserCircle, Pin, ChevronDown } from "lucide-react";

interface SidebarProps {
  isSidebarOpen: boolean;
  threads: Thread[];
  activeThread: Thread | null;
  onSelectThread: (thread: Thread) => void;
  onDisconnect: () => void;
  isFetchingInbox: boolean;
}

export const Sidebar = ({ isSidebarOpen, threads, activeThread, onSelectThread, onDisconnect, isFetchingInbox }: SidebarProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [renderLimit, setRenderLimit] = useState(30);

  useEffect(() => {
    setRenderLimit(30);
  }, [searchQuery]);

  // Inbox Search Logic
  const getThreadScore = (t: Thread, query: string) => {
    if (!query) return 0;
    const q = query.toLowerCase();
    const title = (t.thread_title || t.users?.[0]?.full_name || t.users?.[0]?.username || '').toLowerCase();
    const username = (t.users?.[0]?.username || '').toLowerCase();
    const textToSearch = title + " " + username;

    if (textToSearch.includes(q)) return 10;
    
    let qIndex = 0;
    for (const char of textToSearch) {
      if (char === q[qIndex]) qIndex++;
      if (qIndex === q.length) return 7;
    }

    let someCharsMatch = false;
    let allCharsPresent = true;
    for (const char of q) {
      if (textToSearch.includes(char)) someCharsMatch = true;
      else allCharsPresent = false;
    }

    if (allCharsPresent) return 3;
    if (someCharsMatch) return 1;
    return -1;
  };

  const displayedThreads = useMemo(() => {
    return threads
      .map(t => ({ thread: t, score: getThreadScore(t, searchQuery) }))
      .filter(item => item.score >= 0 || !searchQuery)
      .sort((a, b) => {
        if (!searchQuery) return a.thread.is_pin === b.thread.is_pin ? 0 : a.thread.is_pin ? -1 : 1;
        return b.score - a.score;
      })
      .map(item => item.thread);
  }, [threads, searchQuery]);

  return (
    <div className={`${isSidebarOpen ? 'flex' : 'max-[870px]:hidden flex'} w-full min-[870px]:w-80 lg:w-96 flex-col border-r border-white/10 bg-zinc-950/80 backdrop-blur-xl shrink-0 z-10 relative`}>
      <div className="h-16 flex items-center justify-between px-5 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-2 min-w-0 pr-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 flex items-center justify-center shadow-lg shadow-pink-500/20 shrink-0">
            <LogsIcon className="w-4 h-4 text-white" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-semibold tracking-tight text-lg leading-tight text-zinc-100 truncate">Insta-Kit</span>
            <span className="text-[10px] text-pink-500 font-bold tracking-widest uppercase shadow-sm truncate">Live Threads: {threads.length}</span>
          </div>
        </div>
        <button onClick={onDisconnect} className="p-2 text-zinc-500 hover:text-red-400 transition-colors rounded-xl hover:bg-white/5">
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      <div className="px-4 py-3 border-b border-white/5 bg-zinc-950/50">
        <div className="relative group">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-pink-400 transition-colors" />
          <input
            type="text"
            placeholder="Search inbox users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 hover:bg-white/10 focus:bg-white/10 focus:ring-1 focus:ring-pink-500/50 text-sm text-white pl-9 pr-4 py-2.5 rounded-xl border border-white/10 outline-none transition-all placeholder:text-zinc-600"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto w-full custom-scrollbar">
        {threads.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-10 h-full text-zinc-500 gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-pink-500" />
            <p className="text-sm">Syncing Inbox...</p>
          </div>
        ) : displayedThreads.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-10 h-full text-zinc-600 gap-3">
            <Search className="w-6 h-6 opacity-50" />
            <p className="text-sm text-center">No chats match "{searchQuery}"</p>
          </div>
        ) : (
          <div className="flex flex-col w-full p-2 gap-1 pb-10">
            {displayedThreads.slice(0, renderLimit).map(thread => {
              const user = thread.users?.[0];
              const isActive = activeThread?.thread_id === thread.thread_id;

              return (
                <button
                  key={thread.thread_id}
                  onClick={() => onSelectThread(thread)}
                  className={`flex items-center gap-3 p-3 w-full rounded-2xl transition-all duration-200 text-left ${isActive ? 'bg-white/10' : 'hover:bg-white/5'}`}
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-white/5 shrink-0 border border-white/10 relative">
                    {user?.profile_pic_url ? (
                      <img src={user.profile_pic_url} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <UserCircle className="w-full h-full text-zinc-500 p-1" />
                    )}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium text-[15px] truncate text-zinc-100">
                        {thread.thread_title || user?.full_name || user?.username || 'Unknown'}
                      </p>
                      {thread.is_pin && <Pin className="w-3.5 h-3.5 text-zinc-500 shrink-0 fill-zinc-500" />}
                    </div>
                    <p className="text-[13px] text-zinc-500 truncate mt-0.5 tracking-tight">
                      {user?.username ? `@${user.username}` : 'LogsIcon Chat'}
                    </p>
                  </div>
                </button>
              );
            })}

            {renderLimit < displayedThreads.length && (
              <div className="w-full flex justify-center py-6">
                <button 
                  onClick={() => setRenderLimit(p => p + 30)} 
                  className="px-6 py-3 bg-white/5 border border-white/10 hover:bg-white/10 rounded-2xl text-zinc-300 font-medium transition-all shadow-xl active:scale-95 group flex items-center gap-2"
                >
                  Load More Threads ({displayedThreads.length - renderLimit})
                  <ChevronDown className="w-4 h-4 group-hover:text-pink-400 group-hover:translate-y-0.5 transition-all" />
                </button>
              </div>
            )}

            {isFetchingInbox && displayedThreads.length >= renderLimit && (
              <div className="w-full flex items-center justify-center p-4">
                <Loader2 className="w-5 h-5 animate-spin text-pink-500/50" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
