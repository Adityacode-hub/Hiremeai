"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export interface WindowProps { visible: boolean; z: number; onFocus: () => void; onClose: () => void }

// Shared window frame. It stays mounted when hidden, so chat history survives.
export function Window({ visible, z, onFocus, onClose, title, className, children }:
  WindowProps & { title: string; className: string; children: React.ReactNode }) {
  return (
    <motion.section aria-label={title} onPointerDown={onFocus} style={{ zIndex: z }} initial={false}
      animate={visible ? { opacity: 1, scale: 1, visibility: "visible" } : { opacity: 0, scale: 0.85, transitionEnd: { visibility: "hidden" } }}
      className={`absolute flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#080B10] shadow-2xl ${className}`}>
      <div className="relative flex h-9 shrink-0 items-center gap-2 border-b border-white/10 bg-[#141922] px-3">
        {/* stopPropagation: closing must not refocus (and reopen) the window */}
        <button aria-label="Close" title="Close" onPointerDown={(e) => e.stopPropagation()} onClick={onClose} className="size-3 rounded-full bg-[#ff5f57]" />
        <button aria-label="Minimize" title="Minimize" onPointerDown={(e) => e.stopPropagation()} onClick={onClose} className="size-3 rounded-full bg-[#febc2e]" />
        <span className="absolute left-1/2 -translate-x-1/2 text-xs text-[#9299A5]">{title}</span>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </motion.section>
  );
}

export default function ResumeWindow({ onBack, ...props }: WindowProps & { onBack: () => void }) {
  const url = `${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}/resume`;
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");

  useEffect(() => {
    if (!props.visible) return;
    fetch(url).then((r) => setState(r.ok ? "ok" : "error")).catch(() => setState("error"));
  }, [props.visible, url]);

  return (
    <Window {...props} title="Aditya Resume" className="left-[220px] top-[44px] h-[570px] w-[760px]">
      <div className="flex h-full flex-col">
        <button onClick={onBack} className="m-2 self-start rounded-lg bg-[#B6F36A] px-3 py-1 text-xs font-semibold text-black">Back to HireAI</button>
        {state === "ok" ? <iframe src={url} title="Resume PDF" className="w-full flex-1" /> : (
          <p className="p-6 text-sm text-[#9299A5]">
            {state === "loading" ? "Loading resume…" : `Couldn’t load ${url}. Start the backend, check that the /resume route exists and CORS allows this page.`}
          </p>
        )}
      </div>
    </Window>
  );
}
