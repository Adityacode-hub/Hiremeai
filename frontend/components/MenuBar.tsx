"use client";
import { useEffect, useState } from "react";
import { Apple, BatteryFull, Search, Wifi } from "lucide-react";
import type { App } from "./Desktop";

interface Props { onOpen: (a: App) => void; onCloseAll: () => void }

export default function MenuBar({ onOpen, onCloseAll }: Props) {
  const [now, setNow] = useState<Date | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const menus: Record<string, [string, () => void][]> = {
    File: [["Open resume", () => onOpen("resume")], ["Open HireAI", () => onOpen("hireai")]],
    Edit: [["Settings", () => onOpen("settings")]],
    View: [["Show desktop", onCloseAll]],
    Window: [["Close all windows", onCloseAll]],
    Help: [["Ask HireAI", () => onOpen("hireai")]],
  };

  return (
    <header className="relative z-50 flex h-8 items-center gap-1 bg-black/45 px-3 text-[13px] backdrop-blur">
      <Apple size={15} /><b className="mx-2">HireAI</b>
      {Object.entries(menus).map(([name, items]) => (
        <div key={name} className="relative">
          <button onClick={() => setMenu(menu === name ? null : name)} className="rounded px-2 hover:bg-white/15">{name}</button>
          {menu === name && (
            <div className="absolute left-0 top-6 w-44 rounded-lg border border-white/10 bg-[#141922] p-1 shadow-xl">
              {items.map(([label, act]) => (
                <button key={label} onClick={() => { act(); setMenu(null); }}
                  className="block w-full rounded px-2 py-1 text-left hover:bg-[#B6F36A] hover:text-black">{label}</button>
              ))}
            </div>
          )}
        </div>
      ))}
      <div className="ml-auto flex items-center gap-3">
        <Wifi size={15} /><BatteryFull size={18} /><Search size={14} />
        <span>{now?.toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
      </div>
    </header>
  );
}
