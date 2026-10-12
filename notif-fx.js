// notif-fx.js — Sonnerie, vibration et badge cohérent pour les notifications MAGERANTE
// Module ES importé par notifications.js. Aucun fichier audio : la sonnerie est générée par le navigateur.

const PREFS_KEY = "notifFxPrefs";
const LU_KEY = "notifLuLocal";
const TITRE_BASE = document.title;

/* ---------- Réglages (gardés sur l'appareil) ---------- */
export function getPrefsFx() {
  try { return { son: true, vibration: true, ...JSON.parse(localStorage.getItem(PREFS_KEY) || "{}") }; }
  catch (e) { return { son: true, vibration: true }; }
}
function setPrefsFx(p) {
  try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch (e) {}
}

/* ---------- État « lu » local : le badge reste juste même si Firestore refuse l'écriture ---------- */
function chargerLu() {
  try { return new Set(JSON.parse(localStorage.getItem(LU_KEY) || "[]")); }
  catch (e) { return new Set(); }
}
const luLocal = chargerLu();
export function addLuLocal(ids) {
  ids.forEach(id => luLocal.add(id));
  try { localStorage.setItem(LU_KEY, JSON.stringify([...luLocal].slice(-300))); } catch (e) {}
}
export function estLu(n) {
  return !!n.lu || luLocal.has(n.id);
}

/* ---------- Sonnerie (WebAudio) ---------- */
let ctx = null;
function debloquer() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
  } catch (e) {}
}
// Le navigateur n'autorise le son qu'après un premier toucher dans la page.
["pointerdown", "touchstart", "keydown"].forEach(ev => window.addEventListener(ev, debloquer, { passive: true }));

function note(freq, debut, duree) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const t0 = ctx.currentTime + debut;
  o.type = "sine";
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.35, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
  o.connect(g);
  g.connect(ctx.destination);
  o.start(t0);
  o.stop(t0 + duree + 0.05);
}

export function ring() {
  const p = getPrefsFx();
  if (p.son && ctx && ctx.state === "running") {
    try { note(880, 0, 0.18); note(1175, 0.16, 0.32); } catch (e) {}
  }
  if (p.vibration && navigator.vibrate) {
    try { navigator.vibrate([200, 100, 200]); } catch (e) {}
  }
}

/* ---------- Badge : cloche (géré par notifications.js) + titre de l'onglet + icône si supportée ---------- */
export function majBadgeApp(n) {
  try { document.title = n > 0 ? "(" + (n > 99 ? "99+" : n) + ") " + TITRE_BASE : TITRE_BASE; } catch (e) {}
  try {
    if (n > 0 && navigator.setAppBadge) Promise.resolve(navigator.setAppBadge(n)).catch(() => {});
    else if (n <= 0 && navigator.clearAppBadge) Promise.resolve(navigator.clearAppBadge()).catch(() => {});
  } catch (e) {}
}

/* ---------- Message court affiché dans la page (jamais d'alert) ---------- */
export function toastFx(msg) {
  try {
    const t = document.createElement("div");
    t.textContent = msg;
    t.style.cssText = "position:fixed;left:50%;bottom:80px;transform:translateX(-50%);z-index:300;max-width:90vw;" +
      "padding:10px 14px;border-radius:10px;background:#1f2937;color:#fff;font:13px/1.3 system-ui,sans-serif;" +
      "box-shadow:0 6px 18px rgba(0,0,0,.28)";
    document.body.appendChild(t);
    setTimeout(() => { if (t.parentNode) t.parentNode.removeChild(t); }, 5000);
  } catch (e) {}
}

/* ---------- Réglages dans le panneau ⚙️ des notifications ---------- */
export function reglagesFx(conteneur) {
  if (!conteneur || document.getElementById("notifFxReglages")) return;
  const p = getPrefsFx();
  const zone = document.createElement("div");
  zone.id = "notifFxReglages";
  zone.innerHTML =
    '<p class="notif-filtres-titre">Alertes sonores sur cet appareil</p>' +
    '<div class="notif-filtres-liste">' +
    '<label class="notif-switch"><input type="checkbox" data-fx="son"' + (p.son ? " checked" : "") + '>' +
    '<span class="notif-switch-slider"></span><span class="notif-switch-label">🔊 Sonnerie</span></label>' +
    '<label class="notif-switch"><input type="checkbox" data-fx="vibration"' + (p.vibration ? " checked" : "") + '>' +
    '<span class="notif-switch-slider"></span><span class="notif-switch-label">📳 Vibration</span></label>' +
    '</div>' +
    '<button type="button" class="notif-perm-btn" id="btnTestSonnerie">🔊 Tester la sonnerie</button>';
  zone.addEventListener("change", (e) => {
    const input = e.target.closest("input[data-fx]");
    if (!input) return;
    const prefs = getPrefsFx();
    prefs[input.dataset.fx] = input.checked;
    setPrefsFx(prefs);
  });
  zone.querySelector("#btnTestSonnerie").addEventListener("click", () => { debloquer(); ring(); });
  conteneur.appendChild(zone);
}
