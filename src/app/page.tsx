"use client";

import { useState, useEffect } from "react";
import { KeyRound, ArrowRight, CheckCircle2, LogsIcon, LogOut } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function AuthPage() {
  const [authMethod, setAuthMethod] = useState<"instagram" | "session">("instagram");
  
  // UI states
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    // 1. Detect Mobile Architecture explicitly to trigger fallbacks natively
    const mobileStatus = /Mobi|Android|iPhone/i.test(navigator.userAgent);
    setIsMobile(mobileStatus);

    // 2. Pre-mount Check
    const stored = localStorage.getItem("insta_session_id");
    if (stored) {
      setHasSession(true);
      setAuthMethod("session");
    }

    // 3. Process URL Injections (Mobile Redirect Hook parsing) seamlessly tracking incoming session queries
    const params = new URLSearchParams(window.location.search);
    const sessionUrl = params.get("sessionid");
    if (sessionUrl) {
      // 4. Scrub URL dynamically enforcing browser history remains permanently spotless
      window.history.replaceState({}, document.title, window.location.pathname);
      processSessionData({ sessionid: sessionUrl });
    } else if (!mobileStatus && !stored) {
      // 5. Ping Extension immediately parsing if Desktop
      window.postMessage({ type: 'CHECK_INSTA_SESSION' }, '*');
    }
  }, []);

  const storeSessionAndComplete = (id: string) => {
    localStorage.setItem("insta_session_id", id);
    setHasSession(true);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
    setAuthMethod("session");
  };

  const processSessionData = async (payload: any) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch("/api/auth/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.sessionId) {
        storeSessionAndComplete(data.sessionId);
      } else {
        setErrorMsg(data?.error || "Validation failed: Dead or expired cookies.");
      }
    } catch (err: any) {
      setErrorMsg("Backend verification wrapper critically failed.");
    } finally {
      setIsLoading(false);
    }
  };

  // Bridge Message Listener (Desktop Component)
  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      if (event.data && event.data.type === 'INSTA_AUTH_SUCCESS') {
        processSessionData(event.data.payload);
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const handleManualSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const id = formData.get("sessionId")?.toString().trim();
    if (id) {
      processSessionData({ sessionid: id });
    }
  };

  const openInstagramLogin = () => {
    setErrorMsg("");
    setIsLoading(true);
    
    const igWindow = window.open(
      "https://www.instagram.com/accounts/login/", 
      "ig_login", 
      "width=500,height=700"
    );

    const timer = setInterval(() => {
      if (igWindow?.closed) {
        clearInterval(timer);
        setIsLoading(false);
      }
    }, 500);
  };

  const disconnectSession = () => {
    localStorage.removeItem("insta_session_id");
    setHasSession(false);
    setAuthMethod("instagram");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-950 via-zinc-900 to-black text-white p-4 font-sans selection:bg-pink-500/30">
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] mix-blend-overlay pointer-events-none"></div>
      
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-[1.5rem] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 mb-6 shadow-[0_0_40px_rgba(236,72,153,0.3)]">
            <LogsIcon className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">Welcome Back</h1>
          <p className="text-zinc-400">Connect your account to continue</p>
        </div>

        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-pink-500/20 rounded-full blur-[64px] pointer-events-none"></div>
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-500/20 rounded-full blur-[64px] pointer-events-none"></div>
          
          <div className="relative z-10">
            <div className="flex bg-black/40 p-1.5 rounded-2xl mb-8 relative border border-white/5">
              <div 
                className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white/10 border border-white/10 shadow-lg rounded-xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  authMethod === 'instagram' ? 'left-1.5' : 'left-[calc(50%+3px)]'
                }`}
              ></div>
              
              <button 
                onClick={() => setAuthMethod("instagram")}
                className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium rounded-xl transition-colors relative z-10 duration-200 ${
                  authMethod === 'instagram' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <LogsIcon className="w-4 h-4" />
                Instagram
              </button>

              <button 
                onClick={() => setAuthMethod("session")}
                className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium rounded-xl transition-colors relative z-10 duration-200 ${
                  authMethod === 'session' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <KeyRound className="w-4 h-4" />
                Session ID
              </button>
            </div>

            <div className="relative min-h-[160px]">
              {/* Instagram Strategy Wrapper */}
              <div 
                className={`absolute inset-x-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  authMethod === 'instagram' 
                    ? 'opacity-100 scale-100 pointer-events-auto' 
                    : 'opacity-0 scale-95 pointer-events-none'
                }`}
              >
                <div className="flex flex-col h-full justify-center">
                  {errorMsg && (
                    <div className="w-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl mb-4 text-center">
                      {errorMsg}
                    </div>
                  )}

                  {!isMobile ? (
                    <>
                      <p className="text-sm text-zinc-400 text-center mb-6 leading-relaxed">
                        Sign in securely via Instagram instantly universally relying upon the Insta-Kit Extension Bridge flow!
                      </p>
                      <Button 
                        variant="gradient"
                        onClick={openInstagramLogin}
                        className="w-full text-base group"
                        isLoading={isLoading}
                      >
                        {isLoading ? "Waiting for login..." : "Connect via Extension"}
                        {!isLoading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />}
                      </Button>
                    </>
                  ) : (
                    <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl text-center">
                       <p className="text-orange-400 font-medium text-sm mb-2">Mobile Browser Detected</p>
                       <p className="text-zinc-400 text-xs leading-relaxed">
                          Chrome Web Extensions completely block session interactions natively executing inside mobile apps. To connect properly natively onto Mobile, firmly open Instagram Settings locally within Developer Mode to copy-paste the `sessionid` immediately over the secondary tab natively.
                       </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Secure Secondary Hook */}
              <div 
                className={`absolute inset-x-0 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  authMethod === 'session' 
                    ? 'opacity-100 scale-100 pointer-events-auto' 
                    : 'opacity-0 scale-95 pointer-events-none'
                }`}
              >
                 {hasSession ? (
                   <div className="flex flex-col h-full justify-center gap-5">
                     <div className="text-center rounded-xl bg-white/5 border border-white/10 p-5 mt-2 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                       <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
                       <p className="text-zinc-200 font-medium text-lg">Session Activated</p>
                       <p className="text-xs text-zinc-500 mt-2">Your backend securely verified local persistent token states!</p>
                     </div>
                     <button
                       onClick={disconnectSession}
                       className="flex items-center justify-center gap-2 py-3 w-full border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-medium text-sm rounded-xl transition-all"
                     >
                       <LogOut className="w-4 h-4" />
                       Disconnect Active Route
                     </button>
                   </div>
                 ) : (
                   <form onSubmit={handleManualSave} className="flex flex-col h-full justify-center gap-5">
                     <div className="space-y-2">
                       <label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest pl-1">
                         Session ID Cookie
                       </label>
                       <Input 
                          name="sessionId"
                          placeholder="Paste explicit HttpOnly string..."
                          icon={<KeyRound className="w-5 h-5" />}
                          required
                       />
                     </div>
                     <Button 
                       type="submit"
                       variant="secondary"
                       className="w-full mt-2"
                       isLoading={isLoading}
                     >
                       {isLoading ? "Verifying..." : "Validate & Save Session"}
                     </Button>
                     {errorMsg && (
                      <div className="w-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl mt-2 text-center">
                        {errorMsg}
                      </div>
                    )}
                   </form>
                 )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
