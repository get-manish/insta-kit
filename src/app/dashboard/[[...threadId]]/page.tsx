"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { Loader2, ArrowLeft, LayoutDashboard, UserCircle } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Thread, ExtractedMedia } from "@/types/dashboard";
import { extractItem } from "@/utils/instagramFormatters";

import { Sidebar } from "@/components/dashboard/Sidebar";
import { MediaGrid } from "@/components/dashboard/MediaGrid";
import { CustomMediaViewer } from "@/components/dashboard/CustomMediaViewer";

export default function Dashboard() {
  const router = useRouter();
  const params = useParams();
  const [session, setSession] = useState<string>("");
  const [viewer, setViewer] = useState<any>(null);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThread, setActiveThread] = useState<Thread | null>(null);
  const [isFetchingInbox, setIsFetchingInbox] = useState(false);
  const activeThreadRef = useRef<string | null>(null);

  // Scraper & Media States
  const [media, setMedia] = useState<ExtractedMedia[]>([]);
  const [isScraping, setIsScraping] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  const [totalParsed, setTotalParsed] = useState(0);
  const [activeTab, setActiveTab] = useState<'media' | 'reels' | 'urls'>('media');

  // Filtering & Selection logic
  const [filterMode, setFilterMode] = useState<'all' | 'sent' | 'received'>('all');
  const [previewMediaId, setPreviewMediaId] = useState<string | null>(null);
  const [renderLimit, setRenderLimit] = useState(30);

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Auto reset chunk renderer on tab or filter shifts
  useEffect(() => {
    setRenderLimit(30);
  }, [activeTab, filterMode, activeThread]);

  // Validate Mount Loop
  useEffect(() => {
    const key = localStorage.getItem("insta_session_id");
    if (!key) {
      router.push("/");
      return;
    }
    setSession(key);
    fetchInbox(key);
  }, []);

  // Hydrate directly from Dynamic Route
  useEffect(() => {
    if (threads.length > 0 && params?.threadId?.[0] && !activeThread) {
      const urlThreadId = params.threadId[0];
      const match = threads.find(t => t.thread_id === urlThreadId);
      if (match) {
        scrapeThreadHistory(match);
      }
    }
  }, [threads, params, activeThread]);

  const handleDisconnect = () => {
    localStorage.removeItem("insta_session_id");
    router.push("/");
  };

  const fetchInbox = async (sId: string) => {
    try {
      setIsFetchingInbox(true);
      let cursor: string | null = null;
      let hasMore = true;
      let failsafe = 0;

      while (hasMore && failsafe < 400) {
        failsafe++;
        const res = await fetch("/api/proxy/inbox", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: sId, cursor })
        }) as any;
        
        if (!res.ok) {
          console.error("Inbox auth validation failed natively.");
          handleDisconnect();
          break;
        }

        const data = await res.json();
        
        if (data.error || data.status === 'fail') {
          handleDisconnect();
          break;
        }

        if (data.viewer) {
          setViewer((prev: any) => prev || data.viewer);
        }

        if (data.threads) {
          setThreads(prev => {
            const combined = [...prev, ...data.threads];
            const unique = Array.from(new Map(combined.map(item => [item.thread_id, item])).values()) as Thread[];
            return unique.sort((a, b) => (a.is_pin === b.is_pin ? 0 : a.is_pin ? -1 : 1));
          });
        }

        if (data.has_older && data.oldest_cursor) {
          cursor = data.oldest_cursor;
        } else {
          hasMore = false;
        }
      }
    } catch (e) {
      console.error("Inbox load failed:", e);
      handleDisconnect();
    } finally {
      setIsFetchingInbox(false);
    }
  };

  const scrapeThreadHistory = async (thread: Thread) => {
    // Break any running scraping instance instantly
    activeThreadRef.current = thread.thread_id;

    // Anti-Flicker Synchronous Sweeps
    setActiveTab('media');
    setFilterMode('all');
    setMedia([]);
    setTotalParsed(0);
    setActiveThread(thread);
    setIsSidebarOpen(false);
    setIsScraping(true);

    // Update URL dynamically
    window.history.pushState(null, '', `/dashboard/${thread.thread_id}`);

    let cursor = null;
    let localParsed = 0;
    let iterations = 0;
    const SAFETY_LIMIT = 1000;

    while (iterations < SAFETY_LIMIT) {
      if (activeThreadRef.current !== thread.thread_id) {
        break; // A new thread was selected, forcibly abort this trailing loop!
      }

      iterations++;
      setLoadingText(`Scraping block ${iterations}... (${localParsed} interactions mapped)`);
      try {
        const res = await fetch("/api/proxy/thread", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: session, threadId: thread.thread_id, cursor })
        }) as any;
        
        if (!res.ok) {
          handleDisconnect();
          break;
        }

        const data = await res.json();
        
        if (data.error || data.status === 'fail') {
          handleDisconnect();
          break;
        }

        if (!data.items || data.items.length === 0) break;

        localParsed += data.items.length;
        setTotalParsed(localParsed);

        const peerIds = thread.users.map(u => u.pk?.toString() || '');
        const extracted = data.items.map((i: any) => extractItem(i, peerIds)).filter(Boolean) as ExtractedMedia[];

        // Re-check safety abort immediately before committing massive DOM updates structurally
        if (activeThreadRef.current !== thread.thread_id) {
          break;
        }

        setMedia(prev => prev.concat(extracted));

        if (data.has_older && data.oldest_cursor) {
          cursor = data.oldest_cursor;
        } else {
          break;
        }
      } catch (e) {
        break;
      }
    }

    setLoadingText("");
    setIsScraping(false);
  };

  const unsendSelected = async (selectedIds: Set<string>) => {
    if (selectedIds.size === 0) return;
    setIsScraping(true);

    let deletedCount = 0;
    for (const itemId of selectedIds) {
      setLoadingText(`Unsending ${deletedCount}/${selectedIds.size}...`);
      try {
        const res = await fetch("/api/proxy/unsend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: session, threadId: activeThread?.thread_id, itemId })
        });
        
        if (!res.ok) {
          const resData = await res.json();
          if (resData.error?.includes('checkpoint') || resData.error?.includes('login')) {
            handleDisconnect();
            return;
          }
        }
        deletedCount++;
      } catch (e) {
        console.error("Unsend proxy relay block failure handling:", itemId);
      }
    }

    setMedia(prev => prev.filter(m => !selectedIds.has(m.id)));
    setIsScraping(false);
    setLoadingText("");
  };

  return (
    <div className="flex h-screen bg-zinc-950 text-white font-sans overflow-hidden selection:bg-pink-500/30">
      <Sidebar 
        isSidebarOpen={isSidebarOpen}
        threads={threads}
        activeThread={activeThread}
        onSelectThread={scrapeThreadHistory}
        onDisconnect={handleDisconnect}
        isFetchingInbox={isFetchingInbox}
      />

      <div className={`${!isSidebarOpen ? 'flex' : 'max-[870px]:hidden flex'} flex-1 flex-col relative bg-zinc-950`}>
        {activeThread ? (
          <div className="flex-1 flex flex-col overflow-hidden relative">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] pointer-events-none"></div>

            <div className="flex flex-col items-center justify-center pt-8 pb-6 shrink-0 relative z-10 shadow-[0_10px_40px_rgba(0,0,0,0.3)] bg-linear-to-b from-white/5 to-transparent">
              <button onClick={() => setIsSidebarOpen(true)} className="min-[870px]:hidden absolute left-4 top-4 p-2 text-zinc-400 hover:text-white transition-colors z-50">
                <ArrowLeft className="w-5 h-5" />
              </button>

              <div className="relative mb-3">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-zinc-900 border-2 border-white/10 relative shadow-2xl shadow-pink-500/10 flex items-center justify-center">
                  {activeThread.users?.[0]?.profile_pic_url ? (
                    <img src={activeThread.users[0].profile_pic_url} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <UserCircle className="w-10 h-10 text-zinc-500" />
                  )}
                </div>
                {isScraping && (
                  <div className="absolute -bottom-1 -left-1 w-7 h-7 bg-zinc-950 rounded-full flex items-center justify-center border-2 border-pink-500/30 shadow-[0_0_15px_rgba(236,72,153,0.5)] z-20" title={loadingText}>
                    <Loader2 className="w-4 h-4 animate-spin text-pink-500" />
                  </div>
                )}
              </div>
              <h2 className="font-semibold text-lg text-zinc-100 tracking-tight">
                {activeThread.thread_title || activeThread.users?.[0]?.full_name || 'Active Thread'}
              </h2>
              {activeThread.users?.[0]?.username && (
                <span className="text-xs text-zinc-400 mt-0.5 font-medium">@{activeThread.users[0].username}</span>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 w-full px-4">
                <div className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-semibold text-zinc-300 whitespace-nowrap">
                  Interactions: <span className="text-white">{totalParsed}</span>
                </div>
              </div>
            </div>

            <MediaGrid 
              media={media}
              activeThread={activeThread}
              viewer={viewer}
              isScraping={isScraping}
              onOpenMedia={(id) => setPreviewMediaId(id)}
              onUnsend={unsendSelected}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              filterMode={filterMode}
              setFilterMode={setFilterMode}
              renderLimit={renderLimit}
              setRenderLimit={setRenderLimit}
              loadingText={loadingText}
            />
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-center items-center h-full p-8 text-center bg-[url('https://grainy-gradients.vercel.app/noise.svg')] backdrop-opacity-10">
            <div className="w-20 h-20 bg-white/5 rounded-3xl border border-white/10 flex items-center justify-center mb-6 shadow-2xl">
              <LayoutDashboard className="w-10 h-10 text-zinc-500" />
            </div>
            <h3 className="text-xl font-medium mb-2 text-zinc-100">Inbox Media Dashboard</h3>
            <p className="text-zinc-500 text-sm max-w-sm leading-relaxed">
              Select an active thread laterally on the sidebar natively. It initializes an accelerated DOM scraping hook aggregating all historical Medias, IG Reels, and URIs cleanly safely without hoarding heavy JSON payloads automatically.
            </p>
          </div>
        )}
      </div>

      <Dialog isOpen={!!previewMediaId} onClose={() => setPreviewMediaId(null)} fullScreen={true}>
        {previewMediaId && (
          <CustomMediaViewer
            mediaList={media.filter(m => {
              const mappedType = activeTab === 'reels' ? 'reel' : activeTab === 'urls' ? 'url' : 'media';
              const tabCheck = m.type === mappedType;
              const senderCheck = filterMode === 'all' ? true : filterMode === 'sent' ? m.is_sent : !m.is_sent;
              return tabCheck && senderCheck;
            })}
            initialId={previewMediaId} 
            onChange={(id) => setPreviewMediaId(id)} 
            activeThread={activeThread!}
            viewer={viewer}
          />
        )}
      </Dialog>
    </div>
  );
}
