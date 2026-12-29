"use client";

// Les scènes jouables des accueils Osa : un canvas, une horloge, des formes communes.
// Rien ne tourne quand la scène est hors de l'écran.
import { useEffect, useRef } from "react";

export type C = CanvasRenderingContext2D;
export type SceneApi = {
  frame: (c: C, t: number, dt: number) => void;
  down?: (x: number, y: number) => void;
  move?: (x: number, y: number, pressed: boolean) => void;
  up?: () => void;
  /** Vrai si toucher ici doit jouer au lieu de faire défiler la page. */
  hit?: (x: number, y: number) => boolean;
};

export function Scene({ make, w, h, label }: { make: () => SceneApi; w: number; h: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, c = cv.getContext("2d")!, api = make();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, t = 0, seen = false, pressed = false;
    const paint = (dt: number) => {
      c.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0);
      c.clearRect(0, 0, w, h); c.globalAlpha = 1;
      api.frame(c, t, dt);
    };
    const loop = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now; t += dt; paint(dt);
      raf = seen ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => { if (seen && !raf && !calm) { last = 0; raf = requestAnimationFrame(loop); } };
    const fit = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      if (!r.width) return;
      cv.width = Math.round(r.width * d); cv.height = Math.round((r.width * d * h) / w);
      if (calm) { t = 1.2; paint(0); }
    };
    const ro = new ResizeObserver(fit); ro.observe(cv);
    const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; wake(); }); io.observe(cv);
    const at = (e: { clientX: number; clientY: number }) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h] as const; };
    const down = (e: PointerEvent) => { pressed = true; try { cv.setPointerCapture(e.pointerId); } catch {} api.down?.(...at(e)); if (calm) paint(0.016); };
    const move = (e: PointerEvent) => { const p = at(e); api.move?.(p[0], p[1], pressed); cv.style.cursor = api.hit?.(p[0], p[1]) ? "pointer" : "default"; if (calm) paint(0.016); };
    const up = () => { if (pressed) { pressed = false; api.up?.(); } };
    const touch = (e: TouchEvent) => { if (api.hit?.(...at(e.touches[0]))) e.preventDefault(); };
    cv.addEventListener("pointerdown", down); cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("touchstart", touch, { passive: false });
    return () => { cancelAnimationFrame(raf); seen = false; ro.disconnect(); io.disconnect(); cv.removeEventListener("pointerdown", down); cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerup", up); cv.removeEventListener("pointercancel", up); cv.removeEventListener("touchstart", touch); };
    // La scène garde son propre état : elle n'est construite qu'une fois.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <canvas ref={ref} role="img" aria-label={label} className="block w-full select-none" style={{ aspectRatio: `${w}/${h}`, WebkitTouchCallout: "none" }} />;
}

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const ease = (k: number) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
export const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, sans-serif';

export function box(c: C, x: number, y: number, w: number, h: number, r: number | number[], fill?: string, line?: string, lw = 1) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); }
}

export function shadow(c: C, x: number, y: number, rx: number, a = 0.5) {
  c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.ellipse(x, y, rx, rx * 0.13, 0, 0, 7); c.fill();
}

/** Un Mac portable vu de face. Rend le rectangle de son écran. */
export function laptop(c: C, x: number, y: number, w: number) {
  const h = w * 0.64, b = w * 0.022;
  box(c, x, y, w, h, w * 0.036, "#1c1c22", "rgba(255,255,255,.2)");
  const s = { x: x + b, y: y + b, w: w - b * 2, h: h - b * 2 };
  box(c, s.x, s.y, s.w, s.h, w * 0.02, "#33333e");
  box(c, x - w * 0.035, y + h, w * 1.07, w * 0.026, [2, 2, w * 0.02, w * 0.02], "#4a4a54");
  return s;
}

/** Un téléphone. Rend le rectangle de son écran. */
export function phone(c: C, x: number, y: number, w: number, h: number) {
  box(c, x, y, w, h, w * 0.17, "#1c1c22", "rgba(255,255,255,.26)");
  const b = w * 0.045, s = { x: x + b, y: y + b, w: w - b * 2, h: h - b * 2 };
  box(c, s.x, s.y, s.w, s.h, w * 0.13, "#33333e");
  return s;
}

/** Découpe tout ce que `f` dessine au rectangle donné. */
export function clip(c: C, r: { x: number; y: number; w: number; h: number }, rad: number, f: () => void) {
  c.save(); c.beginPath(); c.roundRect(r.x, r.y, r.w, r.h, rad); c.clip(); f(); c.restore();
}

export function pointer(c: C, x: number, y: number, name?: string, fill = "#fff", ink = "#000") {
  c.save(); c.translate(x, y);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 19); c.lineTo(5, 14.6); c.lineTo(8.6, 22); c.lineTo(12, 20.4); c.lineTo(8.6, 13.4); c.lineTo(14.6, 13); c.closePath();
  c.fillStyle = fill; c.fill(); c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = 1.2; c.stroke();
  if (name) { c.font = `600 14px ${FONT}`; const w = c.measureText(name).width + 18; box(c, 13, 20, w, 25, 12.5, fill); c.fillStyle = ink; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(name, 22, 33); }
  c.restore();
}

type Look = { t?: number; look?: number; lookY?: number; air?: boolean; up?: number; walk?: boolean; squash?: number; tilt?: number; joy?: boolean; phones?: boolean; open?: boolean };
/** La mascotte, centrée en x, posée sur y. */
export function mascot(c: C, x: number, y: number, w: number, o: Look = {}) {
  const h = w * 0.92, ink = "#1b1d24", L = "#fefdf7", S = "#d6cfc2", t = o.t || 0, q = o.squash || 0;
  c.save(); c.translate(x, y); c.rotate(o.tilt || 0); c.scale(1 + q, 1 - q); c.translate(0, -h * 0.53);
  const ell = (a: number, b: number, rx: number, ry: number, f: string) => { c.fillStyle = f; c.beginPath(); c.ellipse(a, b, rx, ry, 0, 0, 7); c.fill(); };
  for (const s of [-1, 1]) ell(s * w * 0.2 + (o.walk ? Math.sin(t * 16 + s) * w * 0.06 : 0), h * 0.47, w * 0.12, w * 0.065, "#c2bbb0");
  for (const s of [-1, 1]) {
    const a = 18 + (o.air ? 1 : o.up || 0) * 130 + (o.walk ? Math.sin(t * 16) * 14 * s : 0);
    c.save(); c.translate(s * w * 0.44, w * 0.02); c.rotate((-s * a * Math.PI) / 180); box(c, -w * 0.075, 0, w * 0.15, w * 0.36, w * 0.075, S); c.restore();
  }
  const g = c.createRadialGradient(-w * 0.15, -h * 0.22, 0, -w * 0.15, -h * 0.22, w * 0.78); g.addColorStop(0, L); g.addColorStop(0.5, L); g.addColorStop(1, S);
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, w * 0.42); c.fillStyle = g; c.fill();
  if (o.phones) {
    c.strokeStyle = "#3a3a44"; c.lineWidth = w * 0.07; c.lineCap = "round"; c.beginPath(); c.arc(0, -h * 0.02, w * 0.53, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    for (const s of [-1, 1]) box(c, s * w * 0.52 - w * 0.085, -h * 0.2, w * 0.17, w * 0.32, w * 0.08, "#4b4b57");
  }
  c.translate(clamp(o.look || 0, -1, 1) * w * 0.07, clamp(o.lookY || 0, -1, 1) * w * 0.05);
  const blink = !o.joy && t % 3.7 < 0.11;
  c.strokeStyle = ink; c.lineCap = "round";
  for (const s of [-1, 1]) {
    if (o.joy) { c.lineWidth = w * 0.045; c.beginPath(); c.arc(s * w * 0.17, -w * 0.02, w * 0.075, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else { const eh = blink ? w * 0.02 : w * 0.2; box(c, s * w * 0.17 - w * 0.06, -w * 0.05 - eh / 2, w * 0.12, eh, w * 0.06, ink); if (!blink) ell(s * w * 0.17 + w * 0.015, -w * 0.085, w * 0.0225, w * 0.0225, "#fff"); }
    ell(s * w * 0.3, w * 0.1, w * 0.08, w * 0.04, "rgba(255,128,150,.55)");
  }
  c.lineWidth = w * 0.035; c.beginPath();
  if (o.air || o.open) { ell(0, w * 0.17, w * 0.06, w * 0.055, ink); } else { c.moveTo(-w * 0.1, w * 0.14); c.quadraticCurveTo(0, w * 0.24, w * 0.1, w * 0.14); c.stroke(); }
  c.restore();
}
