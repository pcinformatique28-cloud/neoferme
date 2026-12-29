import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const el = (t, x) => { const e = document.createElement(t); if (x !== undefined) e.textContent = x; return e; };
const btn = (x, f) => { const b = el("button", x); b.className = "b n"; b.style.cssText = "width:100%;margin:4px 0"; b.onclick = f; return b; };
const lire = async n => (await getDocs(collection(getFirestore(getApp()), n))).docs.map(d => ({ id: d.id, ...d.data() }));

async function ouvrir() {
  const fond = el("div"), info = el("p", "Chargement…"), q = el("input"), liste = el("div"), arch = el("div");
  fond.style.cssText = "position:fixed;inset:0;z-index:4000;background:#fff;color:#14213d;overflow:auto;padding:14px";
  fond.append(btn("✖ Fermer", () => fond.remove()), el("h3", "👥 Comptes et données"), info);
  document.body.append(fond);
  let comptes;
  try {
    const [u, ex, sa] = await Promise.all(["users", "exploitations", "saisies"].map(lire));
    comptes = u.map(c => {
      const miennes = ex.filter(e => e.uid === c.id && !e.demo);
      return { nom: c.nom || c.email || c.id.slice(0, 6), role: c.role || "", tel: c.tel || "", ferme: miennes.map(e => e.nom).join(", "),
        nb: miennes.length, effectif: miennes.reduce((a, e) => a + (+e.effectif || 0), 0), saisies: sa.filter(s => s.uid === c.id).length };
    });
  } catch (e) { info.textContent = "Lecture refusée ou impossible : " + (e.code || e.message); return; }
  const vus = () => comptes.filter(c => Object.values(c).join(" ").toLowerCase().includes(q.value.toLowerCase()));
  const ligne = c => c.nom + " (" + c.role + ") " + c.tel + " : " + c.nb + " exploitation(s), effectif " + c.effectif + ", saisies " + c.saisies;
  const texte = () => "Neoferme, comptes au " + new Date().toLocaleDateString("fr-FR") + "\n" + vus().map(ligne).join("\n");
  const maj = () => {
    const l = vus();
    info.textContent = l.length + " compte(s), effectif total " + l.reduce((a, c) => a + c.effectif, 0) + ", saisies " + l.reduce((a, c) => a + c.saisies, 0);
    liste.replaceChildren(...l.map(c => { const d = el("details"); d.style.cssText = "border:2px solid #15803d;border-radius:10px;padding:10px;margin:6px 0";
      d.append(el("summary", c.nom + " · " + c.role), el("p", ligne(c)), el("p", c.ferme || "Aucune exploitation")); return d; }));
  };
  const archives = () => { try { return JSON.parse(localStorage.nfArchComptes || "[]"); } catch (e) { return []; } };
  const voir = () => arch.replaceChildren(...archives().map(a => { const d = el("details"), p = el("pre", a.texte); p.style.whiteSpace = "pre-wrap"; d.append(el("summary", "Archive du " + a.date), p); return d; }));
  q.type = "search"; q.placeholder = "🔍 Rechercher un compte"; q.style.cssText = "width:100%;padding:12px;font-size:16px"; q.oninput = maj;
  fond.append(q,
    btn("💾 Enregistrer (Excel)", () => { const a = el("a"), cel = v => '"' + String(v).replace(/^[=+@-]/, "'$&").replace(/"/g, '""') + '"';
      a.href = URL.createObjectURL(new Blob(["\ufeffNom;Rôle;Téléphone;Exploitations;Nombre;Effectif;Saisies\n" + vus().map(c => Object.values(c).map(cel).join(";")).join("\n")], { type: "text/csv" })); a.download = "comptes.csv"; a.click(); }),
    btn("🖨️ Imprimer", () => { const w = window.open(""); if (!w) return; const p = w.document.createElement("pre"); p.style.whiteSpace = "pre-wrap"; p.textContent = texte(); w.document.body.append(p); w.print(); }),
    btn("📲 Envoyer", () => navigator.share ? navigator.share({ text: texte() }).catch(() => {}) : window.open("https://wa.me/?text=" + encodeURIComponent(texte()))),
    btn("🗄️ Archiver", () => { localStorage.nfArchComptes = JSON.stringify([{ date: new Date().toLocaleString("fr-FR"), texte: texte() }, ...archives()].slice(0, 20)); voir(); }),
    liste, arch);
  maj(); voir();
}

new MutationObserver(() => {
  const p = document.getElementById("print");
  if (p && !document.querySelector(".nf-comptes")) { const b = btn("👥 Comptes et données", ouvrir); b.classList.add("nf-comptes"); p.before(b); }
}).observe(document.body, { childList: true, subtree: true });
