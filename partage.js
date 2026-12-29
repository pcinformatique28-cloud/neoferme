import { firebaseConfig } from "./firebase-config.js";
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, deleteDoc, getDocs, collection, query, where } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app), base = new URL("./", location.href).href;
const s = document.createElement("section");
s.style.cssText = "margin:12px 12px 100px;padding:14px;border-radius:16px;background:#fff;color:#0b3d1e;text-align:center";
s.innerHTML = '<h3>📲 Partager l’application</h3><div id="qa"></div><button id="pa">Partager le lien</button><div id="moi" hidden><h3>🪪 Mon QR personnel</h3><label><input type="checkbox" id="pub"> Rendre ma fiche publique (nom, photos, présentation, ville, fermes)</label><div id="qm"></div><button id="pm" hidden>Partager ma fiche</button><p id="qmsg"></p></div>';
document.getElementById("main").after(s);
const $ = id => s.querySelector("#" + id);
function qr(el, url) {
  el.innerHTML = "";
  new QRCode(el, { text: url, width: 200, height: 200, colorDark: "#0b1f4d" });
  el.style.cssText = "display:flex;justify-content:center;margin:12px";
}
const partager = url => navigator.share ? navigator.share({ title: "Neoferme", url }).catch(() => {}) : navigator.clipboard.writeText(url).then(() => alert("Lien copié"));
qr($("qa"), base);
$("pa").onclick = () => partager(base);

const voir = () => { const a = document.querySelector("#nav a.on"); s.hidden = !!a && !/accueil/i.test(a.textContent); };
new MutationObserver(voir).observe(document.getElementById("nav"), { childList: true, subtree: true, attributes: true });
voir();

onAuthStateChanged(getAuth(app), async u => {
  $("moi").hidden = !u;
  $("qm").innerHTML = ""; $("qmsg").textContent = ""; $("pm").hidden = true; $("pub").checked = false;
  if (!u) return;
  const ref = doc(db, "fiches", u.uid), lien = base + "fiche.html?u=" + u.uid;
  const montrer = () => { qr($("qm"), lien); $("pm").hidden = false; };
  const publier = async () => {
    const p = (await getDoc(doc(db, "users", u.uid))).data() || {};
    const F = (await getDocs(query(collection(db, "exploitations"), where("uid", "==", u.uid)))).docs.map(d => d.data()).filter(e => !e.demo);
    await setDoc(ref, { nom: p.nom || "", photo: p.photo || "", bio: p.bio || "", profil: p.profil || "", prov: p.prov || "", ville: p.ville || "",
      photos: ((await getDoc(doc(db, "profils", u.uid))).data()?.photos || []).map(x => x.u),
      fermes: F.map(e => ({ nom: e.nom || "", secteur: e.secteur || "", categorie: e.categorie || "" })) });
  };
  const rate = e => $("qmsg").textContent = "Échec : " + (e.code || e.message);
  $("pm").onclick = () => partager(lien);
  $("pub").onchange = async () => {
    try {
      if ($("pub").checked) { await publier(); montrer(); $("qmsg").textContent = "✅ Fiche publiée."; }
      else { await deleteDoc(ref); $("qm").innerHTML = ""; $("pm").hidden = true; $("qmsg").textContent = "Fiche retirée."; }
    } catch (e) { $("pub").checked = !$("pub").checked; rate(e); }
  };
  try { if ((await getDoc(ref)).exists()) { $("pub").checked = true; montrer(); await publier(); } } catch (e) { rate(e); }
});
