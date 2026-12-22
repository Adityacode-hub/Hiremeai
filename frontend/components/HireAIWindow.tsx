"use client";
import { useEffect, useRef, useState } from "react";
import { FileText, Plus, Send } from "lucide-react";
import { Window, type WindowProps } from "./ResumeWindow";

interface Message { role: "user" | "ai" | "error"; text: string }
const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const SUGGESTIONS = ["What are the strongest technical skills?", "Summarize the candidate’s experience.", "Which projects stand out?"];

export default function HireAIWindow({ onResume, ...props }: WindowProps & { onResume: () => void }) {
  const [chats, setChats] = useState<Message[][]>([[]]);
  const [active, setActive] = useState(0);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const busy = useRef(false);
  const end = useRef<HTMLDivElement>(null);
  const messages = chats[active];

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages, loading]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy.current) return;
    busy.current = true;
    const id = active; // the reply goes to the chat that asked
    const add = (m: Message) => setChats((c) => c.map((chat, i) => (i === id ? [...chat, m] : chat)));
    add({ role: "user", text: question });
    setInput("");
    setLoading(true);
    try {
      const res = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      if (!res.ok) throw new Error(`The server returned error ${res.status}.`);
      const data: { answer?: string } = await res.json();
      if (!data.answer) throw new Error("The server sent no answer.");
      add({ role: "ai", text: data.answer });
    } catch (e) {
      add({ role: "error", text: e instanceof TypeError ? "Can’t reach the backend. Check that FastAPI is running." : (e as Error).message });
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  return (
    <Window {...props} title="HireAI" className="left-[60px] top-[48px] h-[560px] w-[940px]">
      <div className="flex h-full">
        <aside className="flex w-52 flex-col gap-1 border-r border-white/10 bg-[#141922] p-3 text-sm">
          <b className="mb-2 text-lg text-[#B6F36A]">HireAI</b>
          <button onClick={() => { setChats((c) => [...c, []]); setActive(chats.length); }}
            className="mb-3 flex items-center gap-2 rounded-lg border border-white/10 p-2 hover:border-[#B6F36A]">
            <Plus size={15} />New conversation
          </button>
          <span className="text-xs text-[#9299A5]">Conversations</span>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {chats.map((c, i) => (
              <button key={i} onClick={() => setActive(i)}
                className={`block w-full truncate rounded-md px-2 py-1 text-left ${i === active ? "bg-white/10" : "hover:bg-white/5"}`}>
                {c[0]?.text ?? "New chat"}
              </button>
            ))}
          </div>
          <div className="border-t border-white/10 pt-2 text-[#9299A5]">Recruiter</div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex-1 space-y-3 overflow-y-auto p-5 text-sm">
            {messages.length === 0 && (
              <div className="pt-16 text-center">
                <h1 className="text-2xl font-semibold">Ask about Aditya’s resume</h1>
                <div className="mx-auto mt-5 flex max-w-md flex-col gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} disabled={loading} onClick={() => send(s)} className="rounded-xl border border-white/10 p-3 hover:border-[#B6F36A]">{s}</button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <p key={i} className={`w-fit max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2 ${
                m.role === "user" ? "ml-auto bg-[#B6F36A] text-black" : m.role === "error" ? "bg-red-500/15 text-red-300" : "bg-[#141922]"}`}>{m.text}</p>
            ))}
            {loading && <p role="status" className="animate-pulse text-[#9299A5]">HireAI is thinking…</p>}
            <div ref={end} />
          </div>
          <div className="mb-4 flex gap-2 px-4">
            <button aria-label="View resume" title="View resume" onClick={onResume} className="rounded-xl border border-white/10 p-3"><FileText size={17} /></button>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a question about the candidate"
              onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) send(input); }}
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#141922] px-4 text-sm" />
            <button aria-label="Send" disabled={loading || !input.trim()} onClick={() => send(input)} className="rounded-xl bg-[#B6F36A] p-3 text-black"><Send size={17} /></button>
          </div>
        </div>
      </div>
    </Window>
  );
}
