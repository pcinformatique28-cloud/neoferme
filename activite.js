import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, query, where, onSnapshot, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const SOURCES = { exploitations: "🌾 Exploitation", saisies: "✍️ Saisie", carnet: "📒 Carnet", stock: "📦 Stock", campagnes: "🐣 Bande", lots: "🏷️ Lot", equipe: "👥 Équipe", taches: "✅ Tâche", pointages: "🕒 Pointage", rapports: "📊 Rapport", ventes: "🧾 Devis / reçu", documents: "📁 Document", messages: "💬 Message", forum: "🗣️ Forum", alertes_maladie: "🚨 Alerte maladie" };
let uid = "", etat = { vu: {}, liste: [] }, arrets = [], son = 0;
const garder = () => { etat.liste = etat.liste.slice(0, 100); try { localStorage.setItem("nfAct_" + uid, JSON.stringify(etat)); } catch (e) {} };
const signature = d => JSON.stringify([d.etat, d.statut, d.status, d.reponse, d.archive, d.mouvements && d.mouvements.length, d.arrivee, d.depart, d.remarque, d.texte, d.effectif, d.role]);

function recevoir(nom, cle, snap) {
  const premier = !etat.vu[cle];
  snap.docChanges().forEach(c => {
    const d = c.doc.data(), chemin = nom + "/" + c.doc.id, sig = signature(d), avant = etat.vu[chemin];
    if (c.type === "removed") return;
    etat.vu[chemin] = sig;
    if (premier || avant === sig || d.demo) return;
    const moi = c.doc.metadata.hasPendingWrites || (avant === undefined && (d.uid === uid || d.de === uid));
    const detail = d.nom || d.titre || d.produit || d.texte || d.date || "";
    const txt = SOURCES[nom] + (avant === undefined ? " : ajout " : " : mise à jour ") + String(detail).slice(0, 60);
    etat.liste.unshift({ t: Date.now(), txt, lu: moi });
    if (!moi && Date.now() - son > 4000 && window.appNotif) { son = Date.now(); window.appNotif.afficher("Neoferme", txt); }
  });
  etat.vu[cle] = 1;
  garder();
  afficher();
}

function afficher() {
  const badge = document.getElementById("badge");
  if (badge) {
    let n = badge.parentElement.querySelector(".nf-n");
    if (!n) { n = document.createElement("i"); n.className = "nf-n"; n.style.cssText = "position:absolute;left:0;top:0;background:#1d4ed8;color:#fff;border-radius:10px;font:700 11px sans-serif;padding:1px 5px;pointer-events:none"; badge.parentElement.style.position = "relative"; badge.parentElement.append(n); }
    const nb = etat.liste.filter(x => !x.lu).length, t = nb > 99 ? "99+" : String(nb);
    if (n.textContent !== t) n.textContent = t;
    n.style.display = uid && nb ? "block" : "none";
  }
  const main = document.getElementById("main");
  const titre = main && [...main.querySelectorAll("h3")].find(x => /🔔\s*Notifications/.test(x.textContent));
  if (!uid || !titre) return;
  const sig = String(etat.liste.length) + (etat.liste[0] ? etat.liste[0].t : "");
  let bloc = main.querySelector(".nf-act");
  if (bloc && bloc.dataset.sig === sig) return;
  if (!bloc) { bloc = document.createElement("div"); bloc.className = "card nf-act"; main.append(bloc); }
  bloc.dataset.sig = sig;
  const h = document.createElement("h3"); h.textContent = "🕘 Activité";
  bloc.replaceChildren(h, ...etat.liste.slice(0, 50).map(x => { const p = document.createElement("p"); p.textContent = (x.lu ? "" : "🔵 ") + x.txt + " · " + new Date(x.t).toLocaleString("fr-FR"); return p; }));
  if (!etat.liste.length) bloc.append("Aucune activité pour le moment.");
  etat.liste.forEach(x => x.lu = true);
  garder();
}

onAuthStateChanged(getAuth(getApp()), async u => {
  arrets.forEach(a => a()); arrets = []; uid = u ? u.uid : "";
  etat = { vu: {}, liste: [] };
  if (!u) return afficher();
  try { etat = JSON.parse(localStorage.getItem("nfAct_" + uid)) || etat; } catch (e) {}
  const db = getFirestore(getApp());
  let role = "";
  try { role = (await getDoc(doc(db, "users", uid))).data().role; } catch (e) {}
  const staff = ["admin", "technicien", "ministere"].includes(role);
  Object.keys(SOURCES).forEach(nom => {
    const c = collection(db, nom);
    let q = [query(c, where("uid", "==", uid)), query(c, where("partage", "array-contains", uid))];
    if (nom === "messages") q = [query(c, where("participants", "array-contains", uid))];
    else if (staff || nom === "forum") q = [c];
    else if (nom === "alertes_maladie") q.push(query(c, where("status", "==", "publiee")));
    q.forEach((x, i) => arrets.push(onSnapshot(x, s => recevoir(nom, "§" + nom + i + staff, s), () => {})));
  });
});

new MutationObserver(afficher).observe(document.body, { childList: true, subtree: true });
