"use client";

// Kit d'interface de la suite Osa, identique dans OsaDrop, OsaCast, OsaParty et OsaBoard.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import "./osa.css";

export type Notice = { id: number; text: string; icon?: string; tone?: "info" | "good" | "bad" | "game" };
export type App = "osadrop" | "osacast" | "osaparty" | "osaboard";

export const APPS: { id: App | "osanotch" | "osadesk"; name: string; href: string }[] = [
  { id: "osadrop", name: "OsaDrop", href: "https://osadrop.osalabs.fr" },
  { id: "osacast", name: "OsaCast", href: "https://osacast.osalabs.fr" },
  { id: "osaparty", name: "OsaParty", href: "https://osaparty.osalabs.fr" },
  { id: "osaboard", name: "OsaBoard", href: "https://osaboard.osalabs.fr" },
  { id: "osadesk", name: "OsaDesk", href: "https://osadesk.osalabs.fr" },
  { id: "osanotch", name: "OsaNotch", href: "https://notch.osalabs.fr" },
];

// File de notifications affichées une à une dans l'île (remplace les alert()).
export function useNotices() {
  const [list, setList] = useState<Notice[]>([]);
  useEffect(() => {
    if (!list.length) return;
    const t = setTimeout(() => setList((l) => l.slice(1)), 3200);
    return () => clearTimeout(t);
  }, [list]);
  const notify = useCallback((text: string, icon?: string, tone?: Notice["tone"]) => {
    setList((l) => [...l.slice(-3), { id: Date.now() + Math.random(), text, icon, tone }]);
  }, []);
  return { notice: list[0] || null, notify };
}

// L'île du haut de page, comme l'encoche d'OsaNotch.
export function Island({ title, status, accent, live, notice, onClick }: {
  title: string; status?: string; accent: string; live?: boolean; notice: Notice | null; onClick?: () => void;
}) {
  const tone = notice?.tone === "bad" ? "#f87171" : notice?.tone === "good" ? "#4ade80" : notice?.tone === "game" ? "#c4b5fd" : accent;
  return (
    <motion.button
      layout
      type="button"
      onClick={onClick}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="relative bg-black text-white rounded-full border border-white/10 shadow-[0_18px_50px_-18px_rgba(0,0,0,0.9)] flex items-center overflow-hidden h-11 px-4 cursor-default"
      style={{ minWidth: 180 }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {notice ? (
          <motion.div key={notice.id} initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            className="flex items-center gap-2.5 pr-1 whitespace-nowrap">
            <span className="w-6 h-6 rounded-full grid place-items-center text-[13px]" style={{ background: `${tone}33` }}>{notice.icon || "•"}</span>
            <span className="text-[13px] font-semibold max-w-[58vw] truncate">{notice.text}</span>
          </motion.div>
        ) : (
          <motion.div key="idle" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-2.5 whitespace-nowrap w-full justify-center">
            <span className="relative flex w-2 h-2">
              {live && <span className="absolute inline-flex h-full w-full rounded-full opacity-70 animate-ping" style={{ background: accent }} />}
              <span className="relative inline-flex rounded-full w-2 h-2" style={{ background: live ? accent : "rgba(255,255,255,0.35)" }} />
            </span>
            <span className="text-[13px] font-bold osa-display tracking-tight">{title}</span>
            {status && <span className="text-[12px] text-white/60 font-semibold tabular-nums">{status}</span>}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

// La lumière de l'app, et la grille qui s'éclaire sous le pointeur.
export function Backdrop() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === "touch") return; ref.current?.style.setProperty("--mx", `${e.clientX}px`); ref.current?.style.setProperty("--my", `${e.clientY}px`); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return <div ref={ref} className="osa-sky" aria-hidden="true"><i className="a" /><i className="b" /><i className="c" /><div className="g" /><div className="h" /><div className="n" /></div>;
}

// Cadre de page : fond, en-tête (OsaLabs · île · actions), pied de page.
// Teintes franches de la lumière, derrière les accents clairs du texte.
const LIT: Record<App, [string, string]> = { osadrop: ["#1f86ff", "#7a3cff"], osacast: ["#5a54ff", "#d13bff"], osaparty: ["#ff3f93", "#8a3cff"], osaboard: ["#00b894", "#2f7bff"] };

export function Shell({ app, accent, accent2, lit, island, right, children }: {
  app: App; accent: string; accent2?: string; lit?: [string, string]; island: ReactNode; right?: ReactNode; children: ReactNode;
}) {
  return (
    <div className="osa relative min-h-[100dvh] overflow-x-clip flex flex-col" style={{ fontFamily: "var(--font-osa-sans), system-ui, sans-serif", "--ac": accent, "--ac2": accent2 || accent, "--lit": (lit || LIT[app])[0], "--lit2": (lit || LIT[app])[1] } as CSSProperties}>
      <Backdrop />
      <header className="relative z-30 grid grid-cols-[1fr_auto_1fr] items-start gap-3 px-4 sm:px-8 pt-4" style={{ paddingTop: "max(16px, env(safe-area-inset-top))" }}>
        <a href="https://osalabs.fr" aria-label="OsaLabs" className="justify-self-start h-11 pl-1.5 pr-1.5 sm:pr-4 rounded-full bg-white/[0.07] border border-white/10 hover:bg-white/[0.13] flex items-center gap-2 text-sm font-semibold text-white/90 transition">
          <span className="w-8 h-8 rounded-full bg-black grid place-items-center">
            <span className="relative block w-[18px] h-[16px] rounded-[45%] bg-[#fdfcf7]">
              <span className="absolute w-[3px] h-[5px] rounded-full bg-[#1b1d24] top-[5px] left-[5px]" />
              <span className="absolute w-[3px] h-[5px] rounded-full bg-[#1b1d24] top-[5px] right-[5px]" />
            </span>
          </span>
          <span className="hidden sm:inline">OsaLabs</span>
        </a>
        <div className="relative flex justify-center">{island}</div>
        <div className="flex justify-end gap-2">{right}</div>
      </header>
      <main className="relative z-10 flex-1 flex flex-col">{children}</main>
      <footer className="relative z-10 px-6 pb-5 pt-10 flex flex-wrap items-center justify-center gap-x-5 text-[13px] font-semibold text-white/55">
        {APPS.map((a) => (
          <a key={a.id} href={a.href} aria-current={a.id === app ? "page" : undefined} className={`py-2.5 transition hover:text-white ${a.id === app ? "text-white" : ""}`}>{a.name}</a>
        ))}
      </footer>
    </div>
  );
}

// L'accueil : la mascotte au centre, un appareil de chaque côté, l'action juste dessous.
export function Hero({ left, right, over, mascot, title, tone, lead, children, stageRef }: {
  left: ReactNode; right: ReactNode; over?: ReactNode; mascot: ReactNode; title: string; tone: string; lead: string; children: ReactNode; stageRef?: RefObject<HTMLDivElement | null>;
}) {
  const own = useRef<HTMLDivElement>(null), ref = stageRef || own;
  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === "touch") return; const s = ref.current?.style; s?.setProperty("--tx", String(e.clientX / innerWidth - 0.5)); s?.setProperty("--ty", String(e.clientY / innerHeight - 0.5)); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [ref]);
  return (
    <section ref={ref as RefObject<HTMLDivElement>} className="osa-hero">
      <div className="osa-side l"><div className="osa-tilt">{left}</div></div>
      <div className="osa-side r"><div className="osa-tilt">{right}</div></div>
      {over}
      <div className="osa-greet">{mascot}</div>
      <h1 className="osa-title osa-display">{title}<span>{tone}</span></h1>
      <p className="osa-lead">{lead}</p>
      <div className="osa-console osa-glass">{children}</div>
    </section>
  );
}
export function Half({ children, onHover }: { children: ReactNode; onHover?: (on: boolean) => void }) {
  return <div className="osa-half" onMouseEnter={() => onHover?.(true)} onMouseLeave={() => onHover?.(false)}>{children}</div>;
}

export function Mac({ children }: { children: ReactNode }) { return <div className="osa-mac"><div className="lid"><div className="osa-scr">{children}</div></div><div className="base" /></div>; }
export function Tel({ children }: { children: ReactNode }) { return <div className="osa-tel"><div className="osa-scr">{children}</div></div>; }
export function Tab({ children }: { children: ReactNode }) { return <div className="osa-tab"><div className="osa-scr">{children}</div></div>; }

// Fait voler un objet d'un élément à un autre, en cloche.
export function fly(layer: HTMLElement, node: HTMLElement, from: Element, to: Element, o: { ms: number; up: number; spin?: number; s0?: number; s1?: number; ease?: string }) {
  const L = layer.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const x0 = a.left + a.width / 2 - L.left, y0 = a.top + a.height / 2 - L.top, x1 = b.left + b.width / 2 - L.left, y1 = b.top + b.height / 2 - L.top;
  layer.appendChild(node);
  const w = node.offsetWidth / 2, h = node.offsetHeight / 2, N = 26, s0 = o.s0 ?? 1, s1 = o.s1 ?? 1;
  const frames = Array.from({ length: N + 1 }, (_, i) => { const k = i / N; return { transform: `translate(${x0 + (x1 - x0) * k - w}px, ${y0 + (y1 - y0) * k - 4 * o.up * k * (1 - k) - h}px) rotate(${(o.spin || 0) * k}deg) scale(${s0 + (s1 - s0) * k})` }; });
  const an = node.animate(frames, { duration: o.ms, easing: o.ease || "linear", fill: "forwards" });
  return an.finished.then(() => node.remove(), () => node.remove());
}

// Une surface noire, éclairée par le haut.
export function OsaBox({ children, onClick, onHover, accent, className = "", as = "div" }: {
  children: ReactNode; onClick?: () => void; onHover?: (p: { x: number; y: number } | null) => void;
  accent?: string; active?: boolean; className?: string; as?: "div" | "button" | "label";
}) {
  const ref = useRef<HTMLElement>(null);
  const Comp: any = as;
  return (
    <Comp ref={ref} onClick={onClick} type={as === "button" ? "button" : undefined} style={accent ? { "--ac": accent } : undefined}
      onMouseEnter={() => { const r = ref.current?.getBoundingClientRect(); if (r && onHover) onHover({ x: r.left + r.width / 2, y: r.top + r.height / 2 }); }} onMouseLeave={() => onHover?.(null)}
      className={`osa-glass block text-left ${className}`}>
      {children}
    </Comp>
  );
}

// Saisie de code en cases (comme un code de vérification) : collage accepté.
export function CodeSlots({ length = 6, value, onChange, numeric, accent = "var(--ac)", autoFocus, onFocusChange }: {
  length?: number; value: string; onChange: (v: string) => void; numeric?: boolean; accent?: string;
  autoFocus?: boolean; onFocusChange?: (focused: boolean) => void;
}) {
  const [focus, setFocus] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const clean = (v: string) => (numeric ? v.replace(/\D/g, "") : v.toUpperCase().replace(/[^A-Z0-9]/g, "")).slice(0, length);
  return (
    <div className="relative" onClick={() => input.current?.focus()}>
      <input
        ref={input}
        value={value}
        autoFocus={autoFocus}
        inputMode={numeric ? "numeric" : "text"}
        autoCapitalize="characters"
        autoComplete="one-time-code"
        spellCheck={false}
        onChange={(e) => onChange(clean(e.target.value))}
        onFocus={() => { setFocus(true); onFocusChange?.(true); }}
        onBlur={() => { setFocus(false); onFocusChange?.(false); }}
        className="absolute inset-0 w-full h-full opacity-0 cursor-text"
        aria-label="Code"
        maxLength={length}
      />
      <div className="flex gap-1.5 sm:gap-2 justify-center pointer-events-none">
        {Array.from({ length }).map((_, i) => {
          const ch = value[i];
          const cur = focus && i === Math.min(value.length, length - 1);
          return (
            <motion.div key={i}
              animate={ch ? { scale: [1.18, 1], y: [-3, 0] } : { scale: 1 }}
              transition={{ duration: 0.22 }}
              className="w-10 h-12 sm:w-11 sm:h-14 rounded-2xl grid place-items-center font-mono text-xl sm:text-2xl font-bold bg-white/[0.05] border transition-colors"
              style={{ borderColor: cur ? accent : ch ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.08)", boxShadow: cur ? `0 0 0 4px color-mix(in oklab, ${accent} 22%, transparent)` : "none" }}>
              {ch || (cur ? <span className="w-[2px] h-6 rounded-full animate-pulse" style={{ background: accent }} /> : <span className="text-white/20">·</span>)}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// Petit bouton pilule (actions d'en-tête).
export function Pill({ children, onClick, href, solid }: { children: ReactNode; onClick?: () => void; href?: string; solid?: boolean }) {
  const cls = `h-11 px-4 rounded-full text-sm font-semibold flex items-center gap-2 transition ${solid ? "bg-[#fdfcf7] text-black hover:scale-[1.03] active:scale-95" : "bg-white/[0.06] border border-white/10 hover:bg-white/10 text-white/80"}`;
  return href ? <a href={href} target="_blank" rel="noreferrer" className={cls}>{children}</a> : <button type="button" onClick={onClick} className={cls}>{children}</button>;
}

export function fmtBytes(n: number) {
  if (n < 1024) return `${n} o`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(0)} Ko`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(n < 10 * 1024 ** 2 ? 1 : 0).replace(".", ",")} Mo`;
  return `${(n / 1024 ** 3).toFixed(2).replace(".", ",")} Go`;
}
