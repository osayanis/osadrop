"use client";

// Kit d'interface de la suite Osa : partagé par OsaDrop, OsaCast, OsaParty et OsaBoard.
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";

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

// Les messages, en bas de l'écran. L'état de la session se lit déjà dans la page.
export function Island({ notice }: {
  title?: string; status?: string; accent?: string; live?: boolean; notice: Notice | null;
}) {
  const tone = notice?.tone === "bad" ? "#ff6b73" : notice?.tone === "good" ? "#32d74b" : "#f4f4f4";
  return (
    <div className="fixed left-0 right-0 z-[60] flex justify-center pointer-events-none px-4" style={{ bottom: "max(24px, calc(env(safe-area-inset-bottom) + 12px))" }} role="status">
      <AnimatePresence mode="wait" initial={false}>
        {notice && (
          <motion.p key={notice.id}
            initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.98 }} transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className={`flex items-center gap-2.5 h-10 px-4 rounded-full bg-[#1a1a20] border border-white/10 text-sm font-semibold text-white/90 max-w-full`}>
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: tone }} />
            <span className="truncate tabular-nums">{notice.text}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

// Le visage de la mascotte, comme logo.
export function Face({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="3.5" width="28" height="25.5" rx="11.8" fill="#fdfcf7" /><rect x="9.6" y="11" width="3.6" height="6.4" rx="1.8" fill="#1b1d24" /><rect x="18.8" y="11" width="3.6" height="6.4" rx="1.8" fill="#1b1d24" /><path d="M13 20.4q3 2.6 6 0" stroke="#1b1d24" strokeWidth="1.3" strokeLinecap="round" fill="none" /></svg>
  );
}

// Cadre de page : nom de l'app, les autres apps, l'action du moment.
export function Shell({ app, island, right, children }: {
  app: App; accent?: string; accent2?: string; island: ReactNode; right?: ReactNode; children: ReactNode;
}) {
  const me = APPS.find((a) => a.id === app)!;
  return (
    <div className="relative min-h-[100dvh] bg-[#0a0a0f] text-white overflow-x-clip flex flex-col">
      <header className="relative z-30 flex items-center justify-between gap-4 px-5 sm:px-[4.5vw] py-3" style={{ paddingTop: "max(12px, env(safe-area-inset-top))" }}>
        <a href="/" className="flex items-center gap-2.5 min-h-[44px] text-[21px] font-bold tracking-[-0.025em]"><Face /><span>Osa<span className="text-white/50">{me.name.slice(3)}</span></span></a>
        <div className="flex items-center gap-7">
          <nav aria-label="Les autres apps Osa" className="hidden lg:flex items-center gap-6 text-[15px] font-medium text-white/60">
            {APPS.filter((a) => a.id !== app).map((a) => <a key={a.id} href={a.href} className="py-2.5 hover:text-white transition-colors">{a.name}</a>)}
          </nav>
          {right}
        </div>
      </header>
      {island}
      <main className="relative z-10 flex-1 flex flex-col">{children}</main>
      <footer className="relative z-10 px-6 pt-12 flex flex-wrap items-center justify-center gap-x-6 text-sm font-medium text-white/55" style={{ paddingBottom: "max(24px, env(safe-area-inset-bottom))" }}>
        {APPS.filter((a) => a.id !== app).map((a) => <a key={a.id} href={a.href} className="py-2.5 lg:hidden hover:text-white transition-colors">{a.name}</a>)}
        <a href="https://osalabs.fr" className="py-2.5 hover:text-white transition-colors">Par OsaLabs</a>
      </footer>
    </div>
  );
}

// Accueil : ce que fait l'app et ses commandes d'un côté, la scène à jouer de l'autre.
export function Home({ title, lead, children, scene, hint }: { title: string; lead: string; children: ReactNode; scene: ReactNode; hint: string }) {
  return (
    <section className="flex-1 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-x-[clamp(32px,5vw,88px)] gap-y-12 items-center w-full px-5 sm:px-[4.5vw] pt-7 lg:pt-2 lg:pb-6">
      <div className="max-w-[540px]">
        <h1 className="osa-title">{title}</h1>
        <p className="mt-5 mb-8 text-[clamp(1.08rem,1.35vw,1.25rem)] leading-normal font-medium text-white/65 max-w-[36ch]">{lead}</p>
        {children}
      </div>
      <div className="w-full mx-auto" style={{ maxWidth: "min(100%, calc((100svh - 190px) * 1.36))" }}>
        {scene}
        <p className="mt-2 text-center text-sm font-medium text-white/55">{hint}</p>
      </div>
    </section>
  );
}

// Une surface simple. En bouton, elle réagit au survol.
export function OsaBox({ children, onClick, className = "", as = "div" }: {
  children: ReactNode; onClick?: () => void; onHover?: (p: { x: number; y: number } | null) => void;
  accent?: string; active?: boolean; className?: string; as?: "div" | "button" | "label";
}) {
  const Comp: any = as;
  return (
    <Comp onClick={onClick} type={as === "button" ? "button" : undefined}
      className={`relative block rounded-[22px] bg-white/[0.05] border border-white/[0.09] text-left overflow-hidden ${onClick || as !== "div" ? "cursor-pointer hover:bg-white/[0.08] transition-colors" : ""} ${className}`}>
      {children}
    </Comp>
  );
}

// Saisie de code en cases (comme un code de vérification) : collage accepté.
export function CodeSlots({ length = 6, value, onChange, numeric, autoFocus, onFocusChange }: {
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
      <div className="flex gap-2 pointer-events-none">
        {Array.from({ length }).map((_, i) => {
          const ch = value[i];
          const cur = focus && i === Math.min(value.length, length - 1);
          return (
            <motion.div key={i}
              animate={ch ? { scale: [1.18, 1], y: [-3, 0] } : { scale: 1 }}
              transition={{ duration: 0.22 }}
              className="flex-1 max-w-[52px] h-14 rounded-[14px] grid place-items-center text-2xl font-bold bg-white/[0.06] border transition-colors"
              style={{ borderColor: cur ? "#fff" : ch ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.12)" }}>
              {ch || (cur ? <span className="w-[2px] h-6 rounded-full animate-pulse" style={{ background: "#fff" }} /> : null)}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// Les deux boutons de la suite : plein pour l'action principale, discret pour le reste.
export const pill = (solid?: boolean, big?: boolean) => `inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100 ${big ? "h-[52px] px-6 text-[17px]" : "h-11 px-5 text-[15px]"} ${solid ? "bg-[#f4f4f4] text-black hover:bg-white" : "bg-white/[0.09] border border-white/10 text-white/95 hover:bg-white/[0.16]"}`;

// Pilule d'en-tête.
export function Pill({ children, onClick, href, solid }: { children: ReactNode; onClick?: () => void; href?: string; solid?: boolean }) {
  const cls = pill(solid);
  return href ? <a href={href} target="_blank" rel="noreferrer" className={cls}>{children}</a> : <button type="button" onClick={onClick} className={cls}>{children}</button>;
}

export function fmtBytes(n: number) {
  if (n < 1024) return `${n} o`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(0)} Ko`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(n < 10 * 1024 ** 2 ? 1 : 0).replace(".", ",")} Mo`;
  return `${(n / 1024 ** 3).toFixed(2).replace(".", ",")} Go`;
}
