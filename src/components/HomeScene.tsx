"use client";

// L'accueil d'OsaDrop : les fichiers partent du Mac, passent par la mascotte et arrivent sur le téléphone.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import Mascot, { type Mood } from "./osa/Mascot";
import { Hero, Mac, Tel, fly } from "./osa/Kit";

const FILES = [
  { name: "Plage", size: "4,2 Mo", bg: "linear-gradient(#ffd3a1 0 34%, #ff9d8a 52%, #4fb3d9 53%, #1f78b4 78%, #f4d9a8 79%)", art: <><circle cx="21" cy="17" r="5" fill="#fff6d8" /></> },
  { name: "Montagne", size: "6,8 Mo", bg: "linear-gradient(#8fd0ff, #d9efff)", art: <><path d="M-2 42L14 16l10 15 7-9 14 20z" fill="#3f6b8f" /><path d="M14 16l5 7.500-5 3-5-3z" fill="#fff" /></> },
  { name: "Mix", size: "9,1 Mo", bg: "linear-gradient(150deg, #ff7eb6, #b14dff)", art: <path d="M15 29V13.500l14-3V26M15 29a4 4 0 1 1-4-3.600 4 4 0 0 1 4 3.600zM29 26a4 4 0 1 1-4-3.600 4 4 0 0 1 4 3.600z" fill="#fff" stroke="#fff" strokeWidth="2.200" strokeLinejoin="round" fillOpacity=".96" /> },
  { name: "Exposé", size: "840 Ko", bg: "linear-gradient(#fff, #e6e8f2)", art: <path d="M9 11h16M9 17h22M9 23h22M9 29h13" stroke="#7a86a8" strokeWidth="2.600" strokeLinecap="round" /> },
  { name: "Vidéo", size: "128 Mo", bg: "linear-gradient(150deg, #59e0c8, #2563eb)", art: <path d="M15 12.500v15a1.500 1.500 0 0 0 2.300 1.300l11.500-7.500a1.500 1.500 0 0 0 0-2.500L17.300 11.200a1.500 1.500 0 0 0-2.300 1.300z" fill="#fff" /> },
  { name: "Budget", size: "62 Ko", bg: "linear-gradient(150deg, #7ee787, #1b9e4b)", art: <path d="M11 28v-8M20 28V12M29 28V17" stroke="#fff" strokeWidth="4.500" strokeLinecap="round" /> },
];

function Thumb({ i }: { i: number }) {
  return <span className="block w-full aspect-square overflow-hidden" style={{ background: FILES[i].bg, borderRadius: "24%", boxShadow: "0 5px 14px -4px rgba(0,0,0,.55), inset 0 0 0 1px rgba(255,255,255,.28)" }}><svg viewBox="0 0 40 40" className="block w-full h-full" aria-hidden="true">{FILES[i].art}</svg></span>;
}

export default function HomeScene({ mood, say, holding, children }: { mood: Mood; say: string | null; holding: "file" | "screen" | "note" | null; children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null), layer = useRef<HTMLDivElement>(null), who = useRef<HTMLDivElement>(null), drop = useRef<HTMLDivElement>(null);
  const icons = useRef<(HTMLButtonElement | null)[]>([]);
  const [away, setAway] = useState<number[]>([]);
  const [got, setGot] = useState<{ i: number; id: number }[]>([{ i: 1, id: -1 }, { i: 3, id: -2 }, { i: 5, id: -3 }]);
  const [catching, setCatching] = useState(0);
  const busy = useRef(new Set<number>()), touched = useRef(0), id = useRef(1);

  const send = useCallback(async (i: number) => {
    const el = icons.current[i], L = layer.current;
    if (!el || !L || !who.current || !drop.current || busy.current.has(i) || busy.current.size > 4) return;
    busy.current.add(i); setAway((a) => [...a, i]);
    const make = () => { const n = el.querySelector("span")!.cloneNode(true) as HTMLElement; const w = Math.max(38, Math.min(64, el.getBoundingClientRect().width * 1.15)); n.style.width = `${w}px`; return n; };
    const wide = window.innerWidth >= 1080;
    await fly(L, make(), el, who.current, { ms: 620, up: wide ? 74 : 34, spin: 200, s1: 0.9, ease: "cubic-bezier(.3,.2,.75,.9)" });
    setCatching((n) => n + 1);
    if (drop.current) await fly(L, make(), who.current!, drop.current, { ms: 560, up: wide ? 86 : 40, spin: 160, s0: 0.9, s1: 0.62, ease: "cubic-bezier(.2,.4,.6,1)" });
    setGot((g) => [{ i, id: id.current++ }, ...g].slice(0, 5));
    setCatching((n) => n - 1);
    setTimeout(() => { busy.current.delete(i); setAway((a) => a.filter((x) => x !== i)); }, 700);
  }, []);

  // Sans personne, la mascotte travaille toute seule.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let k = 0;
    const t = setInterval(() => { if (!document.hidden && Date.now() - touched.current > 5000 && window.scrollY < 300) send([0, 4, 2, 5, 1, 3][k++ % 6]); }, 2300);
    return () => clearInterval(t);
  }, [send]);

  const active = catching > 0 && mood === "idle";
  return (
    <Hero
      stageRef={stage}
      title="Envoie un fichier." tone="Directement." lead="D'un appareil à l'autre, avec un simple code. Sans compte, et rien n'est gardé en ligne."
      over={<div ref={layer} className="osa-fly" aria-hidden="true" />}
      mascot={<div className="relative"><div ref={who} className="absolute left-1/2 -translate-x-1/2 -top-2 w-6 h-6" /><motion.div animate={active ? { scaleY: [1, 0.86, 1.05, 1], scaleX: [1, 1.09, 0.97, 1] } : {}} transition={{ duration: 0.38 }} style={{ transformOrigin: "50% 100%" }}><Mascot size={122} mood={active ? "happy" : mood} say={say} holding={holding} bubble="top" /></motion.div></div>}
      left={
        <Mac>
          <div className="osa-wall absolute inset-0" />
          <div className="absolute inset-x-0 top-0 h-[7%] bg-black/25 flex items-center gap-[2.4%] px-[3%]" aria-hidden="true">{[0, 1, 2].map((i) => <span key={i} className="h-[26%] rounded-full bg-white/70" style={{ width: ["3%", "7%", "6%"][i] }} />)}</div>
          <div className="absolute inset-0 grid grid-cols-3 gap-x-[9%] gap-y-[5%] content-center px-[11%] pt-[7%]">
            {FILES.map((f, i) => (
              <button key={f.name} ref={(el) => { icons.current[i] = el; }} type="button" aria-label={`Envoyer ${f.name}, démonstration`} onPointerDown={() => { touched.current = Date.now(); send(i); }} onClick={(e) => { if (e.detail === 0) { touched.current = Date.now(); send(i); } }}
                className="relative text-white transition-transform duration-200 hover:scale-110 active:scale-95">
                <span className="block mx-auto w-[74%] transition-all duration-300" style={{ opacity: away.includes(i) ? 0 : 1, transform: away.includes(i) ? "scale(.4)" : "none" }}><Thumb i={i} /></span>
                <b className="block mt-[7%] font-semibold leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,.6)]" style={{ fontSize: "max(7px, 4.1cqw)" }}>{f.name}</b>
              </button>
            ))}
          </div>
        </Mac>
      }
      right={
        <div className="mx-auto w-[54%] min-w-[66px]"><Tel>
          <div className="osa-wall absolute inset-0" style={{ filter: "brightness(.72) saturate(1.1)" }} />
          <div ref={drop} className="absolute left-[8%] right-[8%] top-[11%] h-[15%]" />
          <div className="absolute inset-x-[6%] top-[11%] flex flex-col gap-[1.6cqh]" aria-hidden="true">
            <AnimatePresence initial={false} mode="popLayout">
              {got.map((g) => (
                <motion.div key={g.id} layout initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: 14 }} transition={{ type: "spring", stiffness: 420, damping: 27 }}
                  className="flex items-center gap-[6cqw] bg-black/45 text-left" style={{ borderRadius: "10cqw", padding: "5cqw" }}>
                  <span className="shrink-0 w-[21cqw]"><Thumb i={g.i} /></span>
                  <span className="min-w-0 flex-1 leading-tight"><b className="block truncate text-white font-semibold" style={{ fontSize: "8.4cqw" }}>{FILES[g.i].name}</b><i className="block not-italic text-white/75" style={{ fontSize: "6.8cqw" }}>{FILES[g.i].size}</i></span>
                  <span className="shrink-0 w-[12cqw] h-[12cqw] rounded-full bg-[#32d74b] grid place-items-center text-black"><Check className="w-[70%] h-[70%]" strokeWidth={4} /></span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </Tel></div>
      }
    >
      {children}
    </Hero>
  );
}
