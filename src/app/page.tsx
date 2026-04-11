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
        body: JSON.stringify({ sessionId: id }),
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
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-zinc-950 via-zinc-900 to-black p-4 font-sans text-white selection:bg-pink-500/30">
      <div className="pointer-events-none absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] mix-blend-overlay"></div>

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-10 text-center">
          <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-linear-to-tr from-yellow-400 via-pink-500 to-purple-600 shadow-[0_0_40px_rgba(236,72,153,0.3)]">
            <LogsIcon className="h-8 w-8 text-white" />
          </div>
          <h1 className="mb-3 text-4xl font-bold tracking-tight">Welcome Back</h1>
          <p className="text-zinc-400">Connect securely using your session</p>
        </div>

        <div className="relative overflow-hidden rounded-4xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
          <div className="pointer-events-none absolute -top-24 -right-24 h-48 w-48 rounded-full bg-pink-500/20 blur-3xl"></div>
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-purple-500/20 blur-3xl"></div>

          <div className="relative z-10">
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between pl-1">
                  <label className="text-[11px] font-semibold tracking-widest text-zinc-500 uppercase">
                    Session ID Cookie
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsHelpOpen(true)}
                    className="flex items-center gap-1 text-xs text-pink-400 transition-colors hover:text-pink-300"
                  >
                    <HelpCircle className="h-3.5 w-3.5" /> How to find this?
                  </button>
                </div>
                <Input
                  name="sessionId"
                  placeholder="Paste your sessionid string here..."
                  icon={<KeyRound className="h-5 w-5" />}
                  required
                />
              </div>

              <Button
                type="submit"
                variant="gradient"
                className="group w-full text-base"
                isLoading={isLoading}
              >
                {isLoading ? "Verifying..." : "Validate & Connect"}
                {!isLoading && (
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                )}
              </Button>

              {errorMsg && (
                <div className="mt-2 w-full rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-center text-sm font-medium text-red-400 shadow-inner">
                  {errorMsg}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Instructional Walkthrough Modal attached natively via Dialog wrapper */}
      <Dialog isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)}>
        <div className="mx-auto max-w-sm p-6 text-zinc-300">
          <h3 className="mb-4 flex items-center gap-2 text-xl font-bold text-white">
            <HelpCircle className="h-6 w-6 shrink-0 text-pink-500" />
            Finding your Session
          </h3>
          <ol className="mb-8 list-inside list-decimal space-y-3 text-sm leading-relaxed">
            <li>
              Log into <span className="font-medium text-white">Instagram</span> in a browser tab.
            </li>
            <li>
              Open Developer Tools (Press{" "}
              <span className="rounded bg-white/10 px-1.5 py-0.5 text-xs text-white">F12</span>).
            </li>
            <li>
              Navigate horizontally to the{" "}
              <span className="font-medium text-white">Application</span> (or Storage) tab.
            </li>
            <li>
              Expand <span className="font-medium text-white">Cookies</span> and select
              instagram.com.
            </li>
            <li>
              Locate the cookie named{" "}
              <span className="rounded border border-pink-500/20 bg-pink-500/10 px-1.5 py-0.5 font-bold text-pink-400">
                sessionid
              </span>
              .
            </li>
            <li>Copy exactly the entire Value column string!</li>
          </ol>
          <Button
            variant="secondary"
            className="w-full shadow-lg"
            onClick={() => setIsHelpOpen(false)}
          >
            I Understand
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
