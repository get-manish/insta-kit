"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Image as ImageIcon, Link as LinkIcon, Film, Loader2, ArrowLeft, Pin, LayoutDashboard, LogsIcon, UserCircle, Mic } from "lucide-react";

// Minimal strongly-typed structure dynamically conserving runtime DOM memory
type ThreadUser = { pk: string; username: string; full_name: string; profile_pic_url: string; };
type Thread = { thread_id: string; is_pin: boolean; thread_title: string; users: ThreadUser[]; };
type ExtractedMedia = { type: 'photo' | 'video' | 'reel' | 'url' | 'audio'; url: string; preview?: string; text?: string; id: string; };

export default function Dashboard() {
  const router = useRouter();
  const [session, setSession] = useState<string>("");
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThread, setActiveThread] = useState<Thread | null>(null);

  // Scraper & Media States
  const [media, setMedia] = useState<ExtractedMedia[]>([]);
  const [isScraping, setIsScraping] = useState(false);
  const [loadingText, setLoadingText] = useState("");
  const [activeTab, setActiveTab] = useState<'photos' | 'reels' | 'urls'>('photos');

  const [isSidebarOpen, setIsSidebarOpen] = useState(true); // Responsive routing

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

  const fetchInbox = async (sId: string) => {
    try {
      let cursor: string | null = null;
      let hasMore = true;
      let failsafe = 0;

      while (hasMore && failsafe < 400) {
        failsafe++;
        const res = await fetch("/api/proxy/inbox", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: sId, cursor })
        });
        const data = await res.json();
        
        if (data.threads) {
          // Stream updates live to the DOM immediately on every page chunk, deduplicating aggressively 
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
    }
  };

  const handleDisconnect = () => {
    localStorage.removeItem("insta_session_id");
    router.push("/");
  };

  // Robust Deep Object Parser (Solves all structural IG graph API plotting issues natively)
  const extractItem = (item: any) => {
    try {
      const id = item.item_id;
      let extracted: ExtractedMedia = { id, type: 'photo', url: '', preview: '', text: '' };

      const jsonStr = JSON.stringify(item);
      const isVoice = jsonStr.includes('voice_media') || item.item_type === 'voice_media';
      const isLink = item.item_type === 'link';

      if (isVoice) {
         extracted.type = 'audio';
         // Fallback regex matching in case deeply nested inside XMA wrappers
         const urlMatch = jsonStr.match(/"audio_src":"([^"]+)"/);
         extracted.url = urlMatch ? urlMatch[1] : (item.voice_media?.media?.audio?.audio_src || '');
         extracted.text = "Voice Message";
      } else if (isLink) {
         extracted.type = 'url';
         extracted.url = item.link?.link_context?.link_url || item.link?.text || '';
         extracted.text = item.link?.link_context?.link_title || item.link?.text || '';
      } else {
         // Generic recursive metric extractor hunting explicitly for IG media payload arrays anywhere natively!
         let videoUrl = '';
         let imgUrl = '';
         
         JSON.parse(jsonStr, (key, value) => {
            if (key === 'video_versions' && Array.isArray(value) && value.length > 0 && !videoUrl) {
               videoUrl = value[0].url;
            }
            if (key === 'image_versions2' && value.candidates && value.candidates.length > 0 && !imgUrl) {
               imgUrl = value.candidates[0].url;
            }
            return value;
         });

         if (videoUrl || imgUrl) {
            const hasClip = jsonStr.includes('clip') || jsonStr.includes('media_share') || jsonStr.includes('reel_share');
            extracted.type = hasClip ? 'reel' : (videoUrl ? 'video' : 'photo');
            extracted.url = videoUrl || imgUrl || '';
            extracted.preview = imgUrl || videoUrl || '';
         }
      }

      return extracted.url ? extracted : null;
    } catch (e) {
      return null;
    }
  };

  const scrapeThreadHistory = async (thread: Thread) => {
    setActiveThread(thread);
    setIsSidebarOpen(false); // Snap mobile strictly towards Main-View properly
    setIsScraping(true);
    setMedia([]);

    let cursor = null;
    let extractedCache: ExtractedMedia[] = [];
    let iterations = 0;
    const SAFETY_LIMIT = 500; // Hard max bumped massively (500 * 20 items = 10,000 parsed) to get essentially all interactions.

    while (iterations < SAFETY_LIMIT) {
      iterations++;
      setLoadingText(`Parsing block ${iterations}... (${extractedCache.length} media indexed)`);
      try {
        const res = await fetch("/api/proxy/thread", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: session, threadId: thread.thread_id, cursor })
        }) as any;
        const data = await res.json();

        if (!data.items || data.items.length === 0) break;

        // Filter actively, bypassing raw unparsed JSON instantly to aggressively cut DOM RAM allocations
        const extracted = data.items.map(extractItem).filter(Boolean) as ExtractedMedia[];
        extractedCache = [...extractedCache, ...extracted];
        setMedia([...extractedCache]); // React streaming propagation natively

        if (data.has_older && data.oldest_cursor) {
          cursor = data.oldest_cursor;
        } else {
          break; // Reached historical limit
        }
      } catch (e) {
        break; // Network kill
      }
    }

    setLoadingText("");
    setIsScraping(false);
  };

  // Derivative Filtering
  const displayedMedia = media.filter(m => {
    if (activeTab === 'photos') return m.type === 'photo' || m.type === 'video' || m.type === 'audio'; // Include audio in photo/video tab per user request
    if (activeTab === 'reels') return m.type === 'reel';
    return m.type === 'url';
  });

  return (
    <div className="flex h-screen bg-zinc-950 text-white font-sans overflow-hidden selection:bg-pink-500/30">

      {/* 1. Universal Sidebar */}
      <div className={`${isSidebarOpen ? 'flex' : 'hidden md:flex'} w-full md:w-80 lg:w-96 flex-col border-r border-white/10 bg-zinc-950/80 backdrop-blur-xl shrink-0 z-10 relative`}>
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 flex items-center justify-center shadow-lg shadow-pink-500/20">
              <LogsIcon className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold tracking-tight text-lg">Insta-Kit</span>
          </div>
          <button onClick={handleDisconnect} className="p-2 text-zinc-500 hover:text-red-400 transition-colors rounded-xl hover:bg-white/5">
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto w-full custom-scrollbar">
          {threads.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-10 h-full text-zinc-500 gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-pink-500" />
              <p className="text-sm">Syncing Inbox...</p>
            </div>
          ) : (
            <div className="flex flex-col w-full p-2 gap-1">
              {threads.map(thread => {
                const user = thread.users?.[0]; // Single target proxy assumption natively
                const isActive = activeThread?.thread_id === thread.thread_id;

                return (
                  <button
                    key={thread.thread_id}
                    onClick={() => scrapeThreadHistory(thread)}
                    className={`flex items-center gap-3 p-3 w-full rounded-2xl transition-all duration-200 text-left ${isActive ? 'bg-white/10' : 'hover:bg-white/5'}`}
                  >
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-white/5 shrink-0 border border-white/10 relative">
                      {user?.profile_pic_url ? (
                        <img src={user.profile_pic_url} alt="Profile" className="w-full h-full object-cover" />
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
            </div>
          )}
        </div>
      </div>

      {/* 2. Main Extractor View */}
      <div className={`${!isSidebarOpen ? 'flex' : 'hidden md:flex'} flex-1 flex-col relative bg-zinc-950`}>

        {/* Tab Scraper Engine */}
        {activeThread ? (
          <div className="flex-1 flex flex-col overflow-hidden relative">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] pointer-events-none"></div>

            {/* Centered Circular Profile Headers */}
            <div className="flex flex-col items-center justify-center pt-10 pb-6 shrink-0 relative z-10 shadow-[0_10px_40px_rgba(0,0,0,0.3)]">
              <button onClick={() => setIsSidebarOpen(true)} className="md:hidden absolute left-4 top-4 p-2 text-zinc-400 hover:text-white transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </button>
              
              <div className="w-24 h-24 rounded-full overflow-hidden bg-zinc-900 border-2 border-white/10 relative shadow-2xl shadow-pink-500/10 mb-4 flex items-center justify-center">
                {activeThread.users?.[0]?.profile_pic_url ? (
                  <img src={activeThread.users[0].profile_pic_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <UserCircle className="w-12 h-12 text-zinc-500" />
                )}
              </div>
              <h2 className="font-semibold text-xl text-zinc-100 tracking-tight">
                {activeThread.thread_title || activeThread.users?.[0]?.full_name || 'Active Thread'}
              </h2>
              {activeThread.users?.[0]?.username && (
                <span className="text-[13px] text-zinc-400 mt-0.5 font-medium">@{activeThread.users[0].username}</span>
              )}

              {/* Seamless Spinner Hook natively embedded under header metadata without bloated external bars */}
              {isScraping && (
                <div className="mt-5 flex items-center gap-2 bg-pink-500/10 border border-pink-500/20 px-4 py-2 rounded-full backdrop-blur-md">
                  <Loader2 className="w-4 h-4 animate-spin text-pink-400" />
                  <span className="text-xs font-medium text-pink-400 max-w-[200px] truncate">{loadingText}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-3 px-4 lg:px-8 pb-4 border-b border-white/5 shrink-0 relative z-10 w-full mt-2">
              {[
                { id: 'photos', icon: ImageIcon, label: 'Photos / Videos' },
                { id: 'reels', icon: Film, label: 'IG Reels' },
                { id: 'urls', icon: LinkIcon, label: 'Hyperlinks' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${activeTab === tab.id ? 'bg-white text-black shadow-lg' : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'}`}
                >
                  <tab.icon className="w-4 h-4 shrink-0" />
                  {tab.label}
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ml-1 ${activeTab === tab.id ? 'bg-black/10' : 'bg-white/10'}`}>
                    {media.filter(m => (tab.id === 'reels' ? m.type === 'reel' : tab.id === 'urls' ? m.type === 'url' : ['photo', 'video', 'audio'].includes(m.type))).length}
                  </span>
                </button>
              ))}
            </div>

            {/* Extracted Render Surface */}
            <div className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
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
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {displayedMedia.map((m, i) => (
                    <div key={m.id + i} className="group relative aspect-square rounded-2xl bg-white/5 border border-white/10 overflow-hidden hover:border-white/20 transition-all shadow-xl block cursor-pointer">
                      {m.type === 'url' ? (
                        <div className="w-full h-full p-5 flex flex-col justify-center text-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-white/5 text-white flex items-center justify-center mx-auto">
                            <LinkIcon className="w-5 h-5" />
                          </div>
                          <p className="text-xs text-zinc-400 break-words line-clamp-3">{m.url}</p>
                        </div>
                      ) : m.type === 'audio' ? (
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
                          <img src={m.preview || m.url} alt="Media" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          {m.type === 'reel' && (
                            <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white border border-white/10">
                              <Film className="w-4 h-4" />
                            </div>
                          )}
                        </>
                      )}

                      <a href={m.url} target="_blank" rel="noreferrer" className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                        <span className="px-4 py-2 bg-white text-black text-xs font-semibold rounded-full shadow-xl">
                          Open Native Link
                        </span>
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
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

    </div>
  );
}
