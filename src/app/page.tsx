"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { KeyRound, ArrowRight, LogsIcon, HelpCircle } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";

export default function AuthPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Pre-mount Check
    const stored = localStorage.getItem("insta_session_id");
    if (stored) {
      router.push("/dashboard");
    }
  }, [router]);

  const validateAndSaveSession = async (id: string) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      // Validate by fetching the inbox directly (which requires a valid session)
      const res = await fetch("/api/proxy/inbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: id })
      });
      const data = await res.json().catch(() => null);
      
      if (res.ok && data?.threads) {
        localStorage.setItem("insta_session_id", id);
        router.push("/dashboard");
      } else {
        setErrorMsg("Validation failed: Invalid or expired session ID.");
      }
    } catch (err: any) {
      setErrorMsg("Network error or invalid session. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const id = formData.get("sessionId")?.toString().trim();
    if (id) {
      validateAndSaveSession(id);
    }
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
          <p className="text-zinc-400">Connect securely using your session</p>
        </div>

        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-pink-500/20 rounded-full blur-[64px] pointer-events-none"></div>
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-500/20 rounded-full blur-[64px] pointer-events-none"></div>
          
          <div className="relative z-10">
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between pl-1">
                   <label className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">
                     Session ID Cookie
                   </label>
                   <button type="button" onClick={() => setIsHelpOpen(true)} className="text-xs text-pink-400 hover:text-pink-300 flex items-center gap-1 transition-colors">
                     <HelpCircle className="w-3.5 h-3.5" /> How to find this?
                   </button>
                </div>
                <Input 
                   name="sessionId"
                   placeholder="Paste your sessionid string here..."
                   icon={<KeyRound className="w-5 h-5" />}
                   required
                />
              </div>
              
              <Button 
                type="submit"
                variant="gradient"
                className="w-full text-base group"
                isLoading={isLoading}
              >
                {isLoading ? "Verifying..." : "Validate & Connect"}
                {!isLoading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />}
              </Button>
              
              {errorMsg && (
                <div className="w-full bg-red-500/10 border border-red-500/20 text-red-400 text-sm p-4 rounded-xl text-center shadow-inner mt-2 font-medium">
                  {errorMsg}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Instructional Walkthrough Modal attached natively via Dialog wrapper */}
      <Dialog isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)}>
         <div className="p-6 text-zinc-300 max-w-sm mx-auto">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-pink-500 shrink-0" />
              Finding your Session
            </h3>
            <ol className="list-decimal list-inside space-y-3 text-sm leading-relaxed mb-8">
               <li>Log into <span className="text-white font-medium">Instagram</span> in a browser tab.</li>
               <li>Open Developer Tools (Press <span className="bg-white/10 px-1.5 py-0.5 rounded text-xs text-white">F12</span>).</li>
               <li>Navigate horizontally to the <span className="text-white font-medium">Application</span> (or Storage) tab.</li>
               <li>Expand <span className="text-white font-medium">Cookies</span> and select instagram.com.</li>
               <li>Locate the cookie named <span className="text-pink-400 font-bold bg-pink-500/10 px-1.5 py-0.5 rounded border border-pink-500/20">sessionid</span>.</li>
               <li>Copy exactly the entire Value column string!</li>
            </ol>
            <Button variant="secondary" className="w-full shadow-lg" onClick={() => setIsHelpOpen(false)}>
               I Understand
            </Button>
         </div>
      </Dialog>
    </div>
  );
}
