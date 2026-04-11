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

export const Sidebar = ({
  isSidebarOpen,
  threads,
  activeThread,
  onSelectThread,
  onDisconnect,
  isFetchingInbox,
}: SidebarProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [renderLimit, setRenderLimit] = useState(30);

  useEffect(() => {
    setRenderLimit(30);
  }, [searchQuery]);

  // Inbox Search Logic
  const getThreadScore = (t: Thread, query: string) => {
    if (!query) return 0;
    const q = query.toLowerCase();
    const title = (
      t.thread_title ||
      t.users?.[0]?.full_name ||
      t.users?.[0]?.username ||
      ""
    ).toLowerCase();
    const username = (t.users?.[0]?.username || "").toLowerCase();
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
      .map((t) => ({ thread: t, score: getThreadScore(t, searchQuery) }))
      .filter((item) => item.score >= 0 || !searchQuery)
      .sort((a, b) => {
        if (!searchQuery) return a.thread.is_pin === b.thread.is_pin ? 0 : a.thread.is_pin ? -1 : 1;
        return b.score - a.score;
      })
      .map((item) => item.thread);
  }, [threads, searchQuery]);

  return (
    <div
      className={`${isSidebarOpen ? "flex" : "flex max-[870px]:hidden"} relative z-10 w-full shrink-0 flex-col border-r border-white/10 bg-zinc-950/80 backdrop-blur-xl min-[870px]:w-80 lg:w-96`}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <div className="flex min-w-0 items-center gap-2 pr-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 shadow-lg shadow-pink-500/20">
            <LogsIcon className="h-4 w-4 text-white" />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-lg leading-tight font-semibold tracking-tight text-zinc-100">
              Insta-Kit
            </span>
            <span className="truncate text-[10px] font-bold tracking-widest text-pink-500 uppercase shadow-sm">
              Live Threads: {threads.length}
            </span>
          </div>
        </div>
        <button
          onClick={onDisconnect}
          className="rounded-xl p-2 text-zinc-500 transition-colors hover:bg-white/5 hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>

      <div className="border-b border-white/5 bg-zinc-950/50 px-4 py-3">
        <div className="group relative">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-500 transition-colors group-focus-within:text-pink-400" />
          <input
            type="text"
            placeholder="Search inbox users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pr-4 pl-9 text-sm text-white transition-all outline-none placeholder:text-zinc-600 hover:bg-white/10 focus:bg-white/10 focus:ring-1 focus:ring-pink-500/50"
          />
        </div>
      </div>

      <div className="custom-scrollbar w-full flex-1 overflow-y-auto">
        {threads.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-10 text-zinc-500">
            <Loader2 className="h-6 w-6 animate-spin text-pink-500" />
            <p className="text-sm">Syncing Inbox...</p>
          </div>
        ) : displayedThreads.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-10 text-zinc-600">
            <Search className="h-6 w-6 opacity-50" />
            <p className="text-center text-sm">No chats match "{searchQuery}"</p>
          </div>
        ) : (
          <div className="flex w-full flex-col gap-1 p-2 pb-10">
            {displayedThreads.slice(0, renderLimit).map((thread) => {
              const user = thread.users?.[0];
              const isActive = activeThread?.thread_id === thread.thread_id;

              return (
                <button
                  key={thread.thread_id}
                  onClick={() => onSelectThread(thread)}
                  className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-all duration-200 ${isActive ? "bg-white/10" : "hover:bg-white/5"}`}
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-white/10 bg-white/5">
                    {user?.profile_pic_url ? (
                      <img
                        src={user.profile_pic_url}
                        alt="Profile"
                        className="h-full w-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <UserCircle className="h-full w-full p-1 text-zinc-500" />
                    )}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[15px] font-medium text-zinc-100">
                        {thread.thread_title || user?.full_name || user?.username || "Unknown"}
                      </p>
                      {thread.is_pin && (
                        <Pin className="h-3.5 w-3.5 shrink-0 fill-zinc-500 text-zinc-500" />
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-[13px] tracking-tight text-zinc-500">
                      {user?.username ? `@${user.username}` : "LogsIcon Chat"}
                    </p>
                  </div>
                </button>
              );
            })}

            {renderLimit < displayedThreads.length && (
              <div className="flex w-full justify-center py-6">
                <button
                  onClick={() => setRenderLimit((p) => p + 30)}
                  className="group flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-6 py-3 font-medium text-zinc-300 shadow-xl transition-all hover:bg-white/10 active:scale-95"
                >
                  Load More Threads ({displayedThreads.length - renderLimit})
                  <ChevronDown className="h-4 w-4 transition-all group-hover:translate-y-0.5 group-hover:text-pink-400" />
                </button>
              </div>
            )}

            {isFetchingInbox && displayedThreads.length >= renderLimit && (
              <div className="flex w-full items-center justify-center p-4">
                <Loader2 className="h-5 w-5 animate-spin text-pink-500/50" />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
