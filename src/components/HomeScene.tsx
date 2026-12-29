"use client";

import { Scene, box, clamp, clip, ease, laptop, mascot, phone, shadow, type C, type SceneApi } from "./osa/scene";

// Les fichiers partent du Mac, rebondissent sur la tête de la mascotte et arrivent sur le téléphone.
const W = 760, H = 530, GROUND = 494, HEAD = 388;
type F = { kind: number; slot: number; x: number; t0: number; hit: boolean; done: boolean };

function sheet(c: C, x: number, y: number, s: number, kind: number, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s / 46, s / 46);
  c.beginPath(); c.moveTo(-17, -23); c.lineTo(8, -23); c.lineTo(18, -13); c.lineTo(18, 23); c.lineTo(-17, 23); c.closePath(); c.fillStyle = "#f4f4f4"; c.lineJoin = "round"; c.fill();
  c.beginPath(); c.moveTo(8, -23); c.lineTo(8, -13); c.lineTo(18, -13); c.closePath(); c.fillStyle = "#b9b9c2"; c.fill();
  c.fillStyle = "#6d6d79"; c.strokeStyle = "#6d6d79"; c.lineWidth = 2.6; c.lineCap = "round";
  if (kind === 0) for (const [i, w] of [22, 17, 22, 12].entries()) box(c, -11, -7 + i * 7, w, 2.8, 1.4, "#8a8a96");
  if (kind === 1) { c.beginPath(); c.arc(-4, -4, 3.6, 0, 7); c.fill(); c.beginPath(); c.moveTo(-12, 16); c.lineTo(-3, 5); c.lineTo(3, 11); c.lineTo(8, 5); c.lineTo(13, 16); c.closePath(); c.fill(); }
  if (kind === 2) { c.beginPath(); c.ellipse(-5, 12, 4.6, 3.6, -0.3, 0, 7); c.fill(); c.beginPath(); c.moveTo(-1, 11); c.lineTo(-1, -5); c.quadraticCurveTo(5, -3, 8, 2); c.stroke(); }
  if (kind === 3) { c.beginPath(); c.moveTo(-6, -4); c.lineTo(9, 5); c.lineTo(-6, 14); c.closePath(); c.fill(); }
  c.restore();
}

function make(): SceneApi {
  const list: F[] = []; const back = [0, 0, 0, 0, 0, 0]; const got: { kind: number; t: number }[] = [];
  let next = 0.7, n = 0, now = 0, mx = 470, bump = -9, gaze = 0, gazeY = 0, idleGaze = 0;
  const slot = (i: number) => ({ x: 96 + (i % 3) * 122, y: 148 + Math.floor(i / 3) * 108 });
  const kinds = [0, 1, 2, 3, 1, 0];
  const send = () => {
    if (list.filter((f) => !f.done).length > 7) return;
    let i = n++ % 6; for (let k = 0; k < 6 && back[i] > now; k++) i = n++ % 6;
    list.push({ kind: kinds[i], slot: i, x: 462 + ((n * 37) % 80), t0: now, hit: false, done: false }); back[i] = now + 1.5;
  };
  const A = 0.78, B = 0.66;
  const pos = (f: F) => {
    const k = (now - f.t0) / A, s = slot(f.slot);
    if (k < 1) { const x = s.x + (f.x - s.x) * k, y = s.y + (HEAD - s.y) * k - 4 * 170 * k * (1 - k); return { x, y, r: k * 5 }; }
    const q = clamp((now - f.t0 - A) / B, 0, 1), ex = 667, ey = 210; return { x: f.x + (ex - f.x) * q, y: HEAD + (ey - HEAD) * q - 4 * 95 * q * (1 - q), r: 5 + q * 1.28 };
  };
  return {
    hit: (x, y) => x < 424 && y > 60 && y < 335,
    down: () => { send(); next = now + 2; },
    move: (x) => { idleGaze = clamp((x - mx) / 200, -1, 1); },
    frame(c, t, dt) {
      now = t;
      if (t > next) { send(); next = t + 1.5; }
      const s = laptop(c, 14, 62, 408);
      clip(c, s, 8, () => {
        box(c, s.x, s.y, s.w, 24, 0, "rgba(255,255,255,.07)");
        for (let i = 0; i < 3; i++) { c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(s.x + 15 + i * 13, s.y + 12, 3.6, 0, 7); c.fill(); }
        for (let i = 0; i < 6; i++) {
          const p = slot(i), k = back[i] > t ? 0 : ease((t - back[i]) / 0.35);
          box(c, p.x - 40, p.y - 42, 80, 84, 14, "rgba(255,255,255,.07)");
          if (k > 0) sheet(c, p.x, p.y, 54 * k, kinds[i]);
        }
      });
      const ps = phone(c, 588, 62, 158, 326);
      clip(c, ps, 19, () => {
        box(c, ps.x + ps.w / 2 - 20, ps.y + 9, 40, 11, 5.5, "#000");
        got.slice(-4).reverse().forEach((g, i) => {
          const k = ease((t - g.t) / 0.4), y = ps.y + 40 + i * 58 - (i === 0 ? (1 - k) * 24 : (1 - ease((t - got[got.length - 1].t) / 0.4)) * 58);
          c.globalAlpha = i === 0 ? k : i === 3 ? 0.35 : 1;
          box(c, ps.x + 9, y, ps.w - 18, 49, 13, "rgba(255,255,255,.13)"); sheet(c, ps.x + 32, y + 24.5, 30, g.kind);
          box(c, ps.x + 54, y + 17, 34, 5, 2.5, "rgba(255,255,255,.6)"); box(c, ps.x + 54, y + 28, 22, 4, 2, "rgba(255,255,255,.28)");
          c.fillStyle = "#32d74b"; c.beginPath(); c.arc(ps.x + ps.w - 26, y + 24.5, 8.5, 0, 7); c.fill();
          c.strokeStyle = "#06250d"; c.lineWidth = 2.2; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(ps.x + ps.w - 29.6, y + 24.8); c.lineTo(ps.x + ps.w - 27, y + 27.6); c.lineTo(ps.x + ps.w - 22.4, y + 21.8); c.stroke();
          c.globalAlpha = 1;
        });
      });
      for (const f of list) {
        if (!f.hit && t - f.t0 >= A) { f.hit = true; bump = t; }
        if (!f.done && t - f.t0 >= A + B) { f.done = true; got.push({ kind: f.kind, t }); if (got.length > 8) got.shift(); }
      }
      while (list.length && list[0].done) list.shift();
      // La mascotte court se placer sous le prochain fichier.
      const aim = list.find((f) => !f.hit), v = ((aim ? aim.x : 500) - mx) * Math.min(1, dt * 9); mx += v;
      const seen = aim || list[0], sp = seen && pos(seen);
      gaze += ((sp ? clamp((sp.x - mx) / 120, -1, 1) : idleGaze) - gaze) * Math.min(1, dt * 12); gazeY += ((sp ? clamp((sp.y - HEAD) / 140, -1, 0) : 0) - gazeY) * Math.min(1, dt * 12);
      const b = clamp((t - bump) / 0.32, 0, 1), hop = aim && t - aim.t0 > A - 0.16 ? (t - aim.t0 - A + 0.16) / 0.16 : 0;
      shadow(c, mx, GROUND + 2, 52);
      mascot(c, mx, GROUND - hop * 7, 110, { t, look: gaze, lookY: gazeY * 1.3, walk: Math.abs(v) > 0.9, up: aim ? 0.75 : 0, squash: b < 1 ? Math.sin(b * Math.PI) * 0.13 : 0, joy: t - bump < 0.5 });
      for (const f of list) if (!f.done) { const p = pos(f); const k = clamp((t - f.t0 - A - B + 0.14) / 0.14, 0, 1); sheet(c, p.x, p.y, 55 * (1 - k * 0.45), f.kind, p.r); }
    },
  };
}

export default function HomeScene() {
  return <Scene w={W} h={H} make={make} label="La mascotte fait passer des fichiers d'un Mac à un téléphone." />;
}
