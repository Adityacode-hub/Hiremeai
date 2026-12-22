"use client";
import { motion } from "framer-motion";
import { Bot, FileText, Folder, House, Settings } from "lucide-react";
import type { App } from "./Desktop";

interface Props { open: App[]; onOpen: (a: App) => void; onHome: () => void }

export default function Dock({ open, onOpen, onHome }: Props) {
  const items = [
    { label: "Home", Icon: House },
    { label: "Resume", Icon: FileText, app: "resume" as App },
    { label: "HireAI", Icon: Bot, app: "hireai" as App },
    { label: "Files", Icon: Folder, app: "files" as App },
    { label: "Settings", Icon: Settings, app: "settings" as App },
  ];
  return (
    <nav className="absolute bottom-2 left-1/2 z-40 flex -translate-x-1/2 gap-3 rounded-2xl border border-white/15 bg-white/10 px-3 pb-2 pt-2 backdrop-blur-xl">
      {items.map(({ label, Icon, app }) => (
        <motion.button key={label} aria-label={label} whileHover={{ y: -8, scale: 1.15 }}
          onClick={() => (app ? onOpen(app) : onHome())}
          className="group relative grid size-11 place-items-center rounded-xl bg-[#141922]">
          <Icon size={22} className={label === "HireAI" ? "text-[#B6F36A]" : ""} />
          <span className="pointer-events-none absolute -top-8 rounded bg-black/80 px-2 py-1 text-xs opacity-0 group-hover:opacity-100">{label}</span>
          {app && open.includes(app) && <span className="absolute -bottom-1.5 size-1 rounded-full bg-white" />}
        </motion.button>
      ))}
    </nav>
  );
}
