import { getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const R = "https://neoferme-relais.pcinformatique28.workers.dev";
const ADMIN = "pcinformatique28@gmail.com";
const TYPES = [["alerte", "🚨 Alertes maladie"], ["forum", "💬 Forum"], ["commentaire", "🗨️ Commentaires"], ["reseau", "🤝 Réseau"], ["visite", "👀 Visites (admin)"]];
const CHEMINS = [["alerte", /^alertes_maladie\/[\w-]+$/], ["forum", /^forum\/[\w-]+$/], ["commentaire", /^forum\/[\w-]+\/comments\/[\w-]+$/], ["reseau", /^profils\/[\w-]+$/], ["visite", /^visites\/[\w-]+$/]];
let auth = null, etat = "";

const prefs = () => { try { return JSON.parse(localStorage.getItem("nf_push")) || {}; } catch (e) { return {}; } };
const post = (chemin, corps) => fetch(R + chemin, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corps) });
const affiche = t => { etat = t; const e = document.getElementById("nfEtat"); if (e) e.textContent = t; };

addEventListener("nf-ecrit", ev => {
  if (/demo/.test(ev.detail)) return;
  const c = CHEMINS.find(x => x[1].test(ev.detail));
  if (c) post("/notifier", { type: c[0], id: ev.detail }).catch(() => {});
});

async function abonner() {
  if (!("PushManager" in window) || !("Notification" in window)) return affiche("Sur iPhone, installez d'abord l'application.");
  if (Notification.permission !== "granted") return affiche("Touchez « Activer » pour recevoir les notifications.");
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const { cle } = await (await fetch(R + "/cle")).json();
      const key = Uint8Array.from(atob(cle.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    }
    const u = auth && auth.currentUser;
    const r = await post("/abonner", { sub: sub.toJSON(), prefs: prefs(), token: u ? await u.getIdToken() : null });
    affiche(r.ok ? "✅ Ce téléphone reçoit les notifications, même application fermée." : "Erreur d'abonnement " + r.status);
  } catch (e) { affiche("Erreur : " + e.message); }
}

function interrupteurs(panneau) {
  if (panneau.querySelector("#nfTypes")) return;
  const adm = auth && auth.currentUser && auth.currentUser.email === ADMIN, p = prefs();
  const d = document.createElement("div");
  d.id = "nfTypes";
  d.innerHTML = '<div id="nfEtat" style="font-size:12px;margin:10px 0;color:#047857"></div>' + TYPES.filter(t => t[0] !== "visite" || adm).map(([k, l]) => `<label style="display:flex;justify-content:space-between;padding:9px 0;border-top:1px solid #eee;font-weight:700;font-size:14px">${l}<input type="checkbox" data-nf="${k}" ${p[k] !== false ? "checked" : ""} style="transform:scale(1.4);accent-color:#0f766e"></label>`).join("");
  d.addEventListener("change", e => {
    e.stopPropagation();
    const q = prefs(); q[e.target.dataset.nf] = e.target.checked;
    localStorage.setItem("nf_push", JSON.stringify(q));
    abonner();
  });
  panneau.appendChild(d);
  affiche(etat);
  abonner();
}

new MutationObserver(() => { const p = document.getElementById("nprPanel"); if (p) interrupteurs(p); }).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener("click", e => { if (e.target.id === "nprAct" && "Notification" in window) Notification.requestPermission().then(abonner); }, true);
addEventListener("load", () => {
  const app = getApps()[0];
  if (app) { auth = getAuth(app); onAuthStateChanged(auth, () => abonner()); } else abonner();
});
