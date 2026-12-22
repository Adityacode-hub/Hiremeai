"use client";
import { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { Bot, Briefcase, FileText, Folder } from "lucide-react";
import MenuBar from "./MenuBar";
import Dock from "./Dock";
import HireAIWindow from "./HireAIWindow";
import ResumeWindow, { Window } from "./ResumeWindow";

export type App = "hireai" | "resume" | "files" | "settings";
const W = 1200, H = 700;

export default function Desktop() {
  const [open, setOpen] = useState<App[]>([]); // last item is in front
  const [scale, setScale] = useState(0.5);

  useEffect(() => {
    const fit = () => setScale(Math.min(innerWidth / (W + 80), innerHeight / (H + 190)));
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);

  const show = (a: App) => setOpen((o) => [...o.filter((x) => x !== a), a]);
  const hide = (a: App) => setOpen((o) => o.filter((x) => x !== a));
  const win = (a: App) => ({
    visible: open.includes(a),
    z: open.indexOf(a) + 10,
    onFocus: () => { if (open.at(-1) !== a) show(a); },
    onClose: () => hide(a),
  });

  const icons = [
    { label: "Aditya Resume", Icon: FileText, app: "resume" as App },
    { label: "HireAI Assistant", Icon: Bot, app: "hireai" as App },
    { label: "Recruitment", Icon: Briefcase },
    { label: "Projects", Icon: Folder },
  ];

  return (
    <MotionConfig reducedMotion="user">
      {/* Room: wall, lamp glow and desk */}
      <main className="relative h-dvh w-screen overflow-hidden bg-[radial-gradient(circle_at_12%_30%,#5a3d1e_0,#16110f_30%,#080B10_65%)]">
        <div className="absolute inset-x-0 bottom-0 h-[17%] bg-gradient-to-b from-[#4a3122] to-[#1d120c]" />
        <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 w-max flex-col items-center" style={{ scale }}>
          {/* Monitor */}
          <div className="shrink-0 rounded-[26px] bg-gradient-to-b from-[#2b2d31] to-[#111214] p-[14px] shadow-[0_40px_90px_#000c] ring-2 ring-[#c9ccd1]">
            <div className="relative overflow-hidden rounded-[12px] bg-[radial-gradient(ellipse_at_70%_80%,#6d35b8,#23104a_45%,#07050d)]" style={{ width: W, height: H }}>
              <MenuBar onOpen={show} onCloseAll={() => setOpen([])} />
              <div className="absolute right-4 top-12 flex flex-col gap-3">
                {icons.map(({ label, Icon, app }) => (
                  <button key={label} disabled={!app} title={app ? `Open ${label}` : "Coming soon"}
                    onClick={() => app && show(app)}
                    className="flex w-24 flex-col items-center gap-1 rounded-lg p-2 text-xs enabled:hover:bg-white/10">
                    <Icon size={36} className="text-[#B6F36A]" />{label}
                  </button>
                ))}
              </div>
              <HireAIWindow {...win("hireai")} onResume={() => show("resume")} />
              <ResumeWindow {...win("resume")} onBack={() => show("hireai")} />
              <Window {...win("files")} title="Files" className="left-[300px] top-[160px] h-[260px] w-[440px]">
                <button onClick={() => show("resume")} className="m-4 flex flex-col items-center gap-1 rounded-lg p-3 text-xs hover:bg-white/10">
                  <FileText size={40} />AdityaNEWDev.pdf
                </button>
              </Window>
              <Window {...win("settings")} title="Settings" className="left-[360px] top-[200px] h-[200px] w-[420px]">
                <div className="p-5 text-sm">
                  <p className="text-[#9299A5]">Backend address</p>
                  <p>{process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"}</p>
                  <p className="mt-3 text-[#9299A5]">Change it with NEXT_PUBLIC_API_URL in .env.local.</p>
                </div>
              </Window>
              <Dock open={open} onOpen={show} onHome={() => setOpen([])} />
            </div>
          </div>
          {/* Stand, keyboard and mouse */}
          <div className="h-16 w-44 shrink-0 bg-gradient-to-r from-[#8d9096] via-[#d9dce0] to-[#8d9096]" />
          <div className="h-3 w-72 shrink-0 rounded-t-lg bg-[#c9ccd1] shadow-xl" />
          <div className="mt-4 flex shrink-0 items-center gap-8">
            <div className="h-12 w-[420px] rounded-lg border-4 border-[#c9ccd1] bg-[repeating-linear-gradient(90deg,#222_0_24px,#c9ccd1_24px_28px)]" />
            <div className="h-12 w-8 rounded-full bg-[#d9dce0]" />
          </div>
        </div>
      </main>
    </MotionConfig>
  );
}
