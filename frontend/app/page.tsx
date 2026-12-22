"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MotionConfig, motion, useDragControls, useMotionValue } from "framer-motion";
import { Apple, BatteryFull, Bot, FileText, Folder, House, Maximize, Plus, Send, Settings, Wifi } from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
type App = "hireai" | "resume" | "files" | "settings";
type Msg = { role: "user" | "ai" | "error"; text: string };

const APPS = [
  { id: "resume" as App, label: "Resume", Icon: FileText, color: "from-rose-400 to-red-600" },
  { id: "hireai" as App, label: "HireAI", Icon: Bot, color: "from-lime-400 to-green-600" },
  { id: "files" as App, label: "Files", Icon: Folder, color: "from-cyan-300 to-blue-500" },
  { id: "settings" as App, label: "Settings", Icon: Settings, color: "from-zinc-400 to-zinc-700" },
];

function toggleFullScreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
}

function Window({ title, visible, z, width, height, onFocus, onClose, children }: {
  title: string; visible: boolean; z: number; width: number; height: number;
  onFocus: () => void; onClose: () => void; children: ReactNode;
}) {
  const drag = useDragControls();
  const x = useMotionValue(0), y = useMotionValue(0);
  const [max, setMax] = useState(false);
  const zoom = () => { x.set(0); y.set(0); setMax(!max); };
  const lights = [
    { name: "Close", color: "bg-[#ff5f57]", sign: "×", act: onClose },
    { name: "Minimize", color: "bg-[#febc2e]", sign: "−", act: onClose },
    { name: "Maximize", color: "bg-[#28c840]", sign: "+", act: zoom },
  ];
  return (
    <motion.section
      drag={!max} dragControls={drag} dragListener={false} dragMomentum={false}
      initial={false} onPointerDown={onFocus}
      animate={visible
        ? { opacity: 1, scale: 1, visibility: "visible" }
        : { opacity: 0, scale: 0.8, transitionEnd: { visibility: "hidden" } }}
      style={{
        x, y, zIndex: z,
        top: max ? 32 : 48,
        left: max ? 0 : `max(12px, calc(50% - ${width / 2}px))`,
        width: max ? "100%" : `min(${width}px, calc(100% - 24px))`,
        height: max ? "calc(100% - 120px)" : `min(${height}px, calc(100% - 140px))`,
      }}
      className="absolute flex flex-col overflow-hidden rounded-xl border border-white/15 bg-[#0d1017]/95 shadow-[0_30px_80px_#000a] backdrop-blur-xl"
    >
      <div
        onPointerDown={(e) => { if (!max) drag.start(e); }} onDoubleClick={zoom}
        className="group relative flex h-10 shrink-0 touch-none items-center gap-2 border-b border-white/10 bg-white/5 px-3"
      >
        {lights.map((l) => (
          <button key={l.name} aria-label={l.name} onClick={l.act} onPointerDown={(e) => e.stopPropagation()}
            className={`relative z-10 grid size-3 place-items-center rounded-full text-[11px] leading-none text-black/0 group-hover:text-black/70 ${l.color}`}>
            {l.sign}
          </button>
        ))}
        <span className="pointer-events-none absolute inset-x-0 text-center text-[13px] font-semibold text-white/70">{title}</span>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </motion.section>
  );
}

// AI ke Markdown ko bold, green labels aur code mein badalta hai
function inline(text: string) {
  return text.split(/(\*\*.+?\*\*|\*[^*]+\*|`[^`]+`)/g).map((t, i) => {
    if (t.startsWith("**") && t.endsWith("**")) return <strong key={i} className="font-semibold text-white">{t.slice(2, -2)}</strong>;
    if (t.length > 2 && t.startsWith("*") && t.endsWith("*")) return <span key={i} className="font-medium text-[#B6F36A]">{t.slice(1, -1)}</span>;
    if (t.length > 2 && t.startsWith("`") && t.endsWith("`")) return <code key={i} className="rounded bg-black/40 px-1">{t.slice(1, -1)}</code>;
    return t;
  });
}

function Answer({ text }: { text: string }) {
  return (
    <div className="space-y-1.5 leading-relaxed">
      {text.split("\n").map((raw, i) => {
        const line = raw.trim();
        if (!line) return <div key={i} className="h-1" />;

        const heading = line.match(/^#{1,6}\s+(.*)/);
        if (heading) return <h3 key={i} className="pt-2 text-base font-semibold">{inline(heading[1])}</h3>;

        const item = line.match(/^([-*•]|\d+\.)\s+(.*)/);
        if (item) return (
          <div key={i} className="flex gap-2">
            <span className="shrink-0 text-[#B6F36A]">{/\d/.test(item[1]) ? item[1] : "•"}</span>
            <span>{inline(item[2])}</span>
          </div>
        );

        return <p key={i} className={/^\s/.test(raw) ? "pl-5" : ""}>{inline(line)}</p>;
      })}
    </div>
  );
}

function Chat({ onResume }: { onResume: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const busy = useRef(false);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [msgs, loading]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy.current) return;
    busy.current = true;
    setLoading(true);
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: question }]);
    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();
      if (!data.answer) throw new Error("Server ne koi answer nahi bheja.");
      setMsgs((m) => [...m, { role: "ai", text: data.answer }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "error", text: e instanceof TypeError ? "Backend se connect nahi ho paya." : (e as Error).message }]);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  return (
    <div className="flex h-full text-sm">
      <aside className="hidden w-52 flex-col gap-2 border-r border-white/10 bg-white/5 p-3 sm:flex">
        <b className="text-lg text-[#B6F36A]">HireAI</b>
        <button disabled={loading} onClick={() => setMsgs([])} className="flex items-center gap-2 rounded-lg border border-white/10 p-2 hover:border-[#B6F36A]">
          <Plus size={15} />New conversation
        </button>
        <span className="mt-auto text-[#9299A5]">Recruiter</span>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex-1 select-text space-y-3 overflow-y-auto p-5">
          {msgs.length === 0 && (
            <div className="mx-auto flex max-w-md flex-col gap-2 pt-10 text-center">
              <h1 className="mb-3 text-2xl font-semibold">Ask about Aditya’s resume</h1>
              {["What are the strongest technical skills?", "Summarize the candidate’s experience.", "Which projects stand out?"].map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-xl border border-white/10 p-3 hover:border-[#B6F36A]">{s}</button>
              ))}
            </div>
          )}
          {msgs.map((m, i) => (
            <div key={i} className={`w-fit max-w-[85%] break-words rounded-2xl px-4 py-3 ${
              m.role === "user" ? "ml-auto bg-[#B6F36A] text-black"
              : m.role === "error" ? "bg-red-500/20 text-red-300"
              : "border border-white/10 bg-white/5"}`}>
              {m.role === "ai" ? <Answer text={m.text} /> : m.text}
            </div>
          ))}
          {loading && <p className="animate-pulse text-[#9299A5]">HireAI is thinking…</p>}
          <div ref={end} />
        </div>
        <div className="flex gap-2 p-3">
          <button aria-label="View resume" onClick={onResume} className="rounded-full border border-white/10 p-3"><FileText size={17} /></button>
          <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about the candidate"
            onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) send(input); }}
            className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/5 px-4" />
          <button aria-label="Send" disabled={loading || !input.trim()} onClick={() => send(input)} className="rounded-full bg-[#B6F36A] p-3 text-black disabled:opacity-40"><Send size={17} /></button>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  const [open, setOpen] = useState<App[]>([]);
  const [time, setTime] = useState("");

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const show = (a: App) => setOpen((o) => [...o.filter((i) => i !== a), a]);
  const props = (a: App) => ({
    visible: open.includes(a),
    z: open.indexOf(a) + 10,
    onFocus: () => show(a),
    // delay se close hota hai taaki focus event window ko dobara na khole
    onClose: () => setTimeout(() => setOpen((o) => o.filter((i) => i !== a))),
  });

  return (
    <MotionConfig reducedMotion="user">
      <main className="fixed inset-0 select-none overflow-hidden text-[#F5F7FA] bg-[radial-gradient(ellipse_at_85%_100%,#ff7ab6_0,transparent_45%),radial-gradient(ellipse_at_10%_90%,#3b5bdb_0,transparent_55%),linear-gradient(160deg,#07050d,#2a1158_55%,#6d35b8)]">
        <header className="flex h-8 items-center gap-4 bg-black/35 px-4 text-[13px] backdrop-blur-xl">
          <Apple size={15} /><b>HireAI</b>
          <button onClick={() => show("resume")}>Resume</button>
          <button onClick={() => setOpen([])}>Show desktop</button>
          <div className="ml-auto flex items-center gap-3">
            <button aria-label="Full screen" onClick={toggleFullScreen}><Maximize size={14} /></button>
            <Wifi size={15} /><BatteryFull size={18} /><span>{time}</span>
          </div>
        </header>

        <div className="absolute right-4 top-12 flex flex-col gap-3">
          {APPS.slice(0, 2).map(({ id, label, Icon }) => (
            <button key={id} onClick={() => show(id)} className="flex w-24 flex-col items-center gap-1 rounded-lg p-2 text-xs hover:bg-white/10">
              <Icon size={40} />{id === "resume" ? "Aditya Resume" : label}
            </button>
          ))}
        </div>

        <Window title="HireAI" width={940} height={600} {...props("hireai")}>
          <Chat onResume={() => show("resume")} />
        </Window>
        <Window title="Aditya Resume" width={760} height={640} {...props("resume")}>
          <div className="flex h-full flex-col">
            <button onClick={() => show("hireai")} className="m-2 self-start rounded-md bg-[#B6F36A] px-3 py-1 text-xs font-semibold text-black">Back to HireAI</button>
            {open.includes("resume") && <iframe src={`${API}/resume/pdf`} title="Resume PDF" className="w-full flex-1" />}
          </div>
        </Window>
        <Window title="Files" width={440} height={260} {...props("files")}>
          <button onClick={() => show("resume")} className="m-4 flex flex-col items-center gap-1 text-xs">
            <FileText size={40} />AdityaNEWDev.pdf
          </button>
        </Window>
        <Window title="Settings" width={420} height={200} {...props("settings")}>
          <p className="p-5 text-sm">Backend: {API}</p>
        </Window>

        <nav className="absolute bottom-2 left-1/2 z-50 flex -translate-x-1/2 items-end gap-3 rounded-3xl border border-white/20 bg-white/15 p-2 backdrop-blur-2xl">
          {[{ id: null, label: "Home", Icon: House, color: "from-sky-400 to-indigo-600" }, ...APPS].map(({ id, label, Icon, color }) => (
            <motion.button key={label} aria-label={label} whileHover={{ scale: 1.45, y: -12 }} style={{ originY: 1 }}
              onClick={() => (id ? show(id) : setOpen([]))}
              className={`group relative grid size-12 place-items-center rounded-2xl bg-gradient-to-b shadow-lg ${color}`}>
              <Icon size={27} />
              <span className="pointer-events-none absolute -top-7 rounded bg-black/80 px-2 py-0.5 text-[10px] opacity-0 group-hover:opacity-100">{label}</span>
              {id && open.includes(id) && <span className="absolute -bottom-1.5 size-1 rounded-full bg-white" />}
            </motion.button>
          ))}
        </nav>
      </main>
    </MotionConfig>
  );
}