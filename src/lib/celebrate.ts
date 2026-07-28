/**
 * Tiny dependency-free celebration effects.
 * Everything is short (300–900ms), soft and uses the app palette.
 */

const PALETTE = [
  "var(--terracotta)",
  "var(--gold)",
  "var(--sage)",
  "var(--wine)",
  "var(--blush)",
  "var(--lilac)",
];

function layer() {
  const el = document.createElement("div");
  el.className = "cofri-fx-layer";
  document.body.appendChild(el);
  return el;
}

/** Confetti burst — used when a goal reaches 100%. */
export function fireConfetti(count = 70) {
  if (typeof document === "undefined") return;
  const root = layer();
  for (let i = 0; i < count; i += 1) {
    const p = document.createElement("span");
    const size = 6 + Math.random() * 7;
    p.className = "cofri-confetti";
    p.style.left = `${50 + (Math.random() - 0.5) * 40}%`;
    p.style.top = `${35 + Math.random() * 10}%`;
    p.style.width = `${size}px`;
    p.style.height = `${size * (Math.random() > 0.5 ? 1 : 0.5)}px`;
    p.style.background = PALETTE[i % PALETTE.length];
    p.style.borderRadius = Math.random() > 0.6 ? "999px" : "2px";
    p.style.setProperty("--dx", `${(Math.random() - 0.5) * 620}px`);
    p.style.setProperty("--dy", `${180 + Math.random() * 420}px`);
    p.style.setProperty("--rot", `${(Math.random() - 0.5) * 900}deg`);
    p.style.animationDelay = `${Math.random() * 120}ms`;
    root.appendChild(p);
  }
  setTimeout(() => root.remove(), 2200);
}

/** Elegant ring + check — used when a month or an invoice is fully settled. */
export function fireCheck(label?: string) {
  if (typeof document === "undefined") return;
  const root = layer();
  const box = document.createElement("div");
  box.className = "cofri-check";
  box.innerHTML = `
    <svg viewBox="0 0 52 52" aria-hidden="true">
      <circle class="cofri-check-ring" cx="26" cy="26" r="23" />
      <path class="cofri-check-mark" d="M15 27 l8 8 l15 -16" />
    </svg>${label ? `<p>${label}</p>` : ""}`;
  root.appendChild(box);
  setTimeout(() => root.remove(), 1500);
}

/** Soft sparkle used for single micro-interactions (paid / received). */
export function fireSparkle(x: number, y: number) {
  if (typeof document === "undefined") return;
  const root = layer();
  for (let i = 0; i < 8; i += 1) {
    const s = document.createElement("span");
    s.className = "cofri-spark";
    s.style.left = `${x}px`;
    s.style.top = `${y}px`;
    s.style.background = PALETTE[i % PALETTE.length];
    s.style.setProperty("--dx", `${Math.cos((i / 8) * Math.PI * 2) * 34}px`);
    s.style.setProperty("--dy", `${Math.sin((i / 8) * Math.PI * 2) * 34}px`);
    root.appendChild(s);
  }
  setTimeout(() => root.remove(), 700);
}
