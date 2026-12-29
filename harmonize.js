/* Neoferme : une couleur par famille (menu, tuiles, onglets, pages) */
(() => {
  const F = { p: "#15803d", g: "#1d4ed8", e: "#7e22ce", s: "#c2570c", r: "#c62828", c: "#475569" };
  const NOM = { p: "Production", g: "Gestion", e: "Échanges", s: "Suivi", r: "Alerte", c: "Compte et aide" };
  const VUE = { saisie: "p", fermes: "p", nouveau: "p", carnet: "p", bandes: "p", stock: "p", equipe: "g", ventes: "g", documents: "g", rapports: "g", forum: "e", reseau: "e", messages: "e", national: "s", trace: "s" };
  const page = (location.pathname.split("/").pop() || "index").replace(".html", "");
  const style = document.createElement("style");
  let css = "";
  const famille = el => {
    if (el.classList.contains("al-t")) return "r";
    const t = (el.getAttribute("onclick") || "") + " " + (el.getAttribute("href") || "");
    const m = t.match(/go\('(\w+)'\)/) || t.match(/(\w+)\.html/);
    return /fsec/.test(t) ? "p" : VUE[m && m[1]] || "c";
  };

  if (document.getElementById("drawer")) {
    for (const k in F) css += `.dp>a[data-f="${k}"],.tiles .tile[data-f="${k}"]{--c:${F[k]}!important}.dp h4[data-f="${k}"]{color:${F[k]};border-bottom:3px solid ${F[k]}}#nav a[data-f="${k}"]{border-top:4px solid ${F[k]}!important}`;
    css += `header{gap:4px!important;padding-left:6px!important;padding-right:6px!important}header>img{flex:none}header b{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
header>button{width:34px!important}header>#usr{width:40px!important}header>a{margin:0!important;width:30px;flex:none;text-align:center;font-size:20px!important}
.dp{padding-left:14px!important;padding-right:56px!important}.dp>a{text-decoration:none}.dp h4{margin:16px 0 6px;padding-bottom:4px;font-size:14px;text-align:left}
#nprBtn{display:none!important}
.nfh{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px 12px 0;position:relative;z-index:2}
.nfh a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:104px;border-radius:18px;color:#fff;font-weight:800;font-size:16px;text-align:center;text-decoration:none;box-shadow:0 5px 14px #0004;border:3px solid #fff}
.nfh span{font-size:34px;line-height:1}`;

    const ORDRE = { p: 1, s: 2, r: 3, g: 4, e: 5, c: 6 };
    const appliquer = () => {
      const main = document.getElementById("main");
      if (main && main.querySelector("#tl") && !main.querySelector(".nfh"))
        main.insertAdjacentHTML("afterbegin", `<div class="nfh"><a href="carnet.html" style="background:#009a4e"><span>📒</span>Feuille de saisie<small>Carnet de ferme</small></a><a role="button" onclick="A.go('saisie')" style="background:#0066ee;cursor:pointer"><span>✍️</span>Tableau de saisie<small>Exploitations</small></a></div>`);

      document.querySelectorAll(".tiles .tile:not([data-f])").forEach(t => {
        const ic = t.querySelector("span")?.textContent || "", b = t.querySelector("b");
        const f = ic === "🚨" ? "r" : "🗺️🏷️".includes(ic) ? "s" : "🐄🌱➕".includes(ic) ? "p" : famille(t);
        t.dataset.f = f; t.style.order = ORDRE[f];
        if (ic === "➕" && b) b.remove();
      });

      document.querySelectorAll("#nav a:not([data-f])").forEach(a => { const f = famille(a); a.dataset.f = f; a.style.order = ORDRE[f]; });

      const dp = document.querySelector("#drawer .dp");
      if (!dp || dp.dataset.h) return;
      dp.dataset.h = "1";
      const fin = dp.querySelector(".dp-out");
      const liens = [...dp.querySelectorAll("a")].filter(a => !/A\.out/.test(a.getAttribute("onclick") || ""));
      if (fin) dp.querySelectorAll('a[onclick="A.out()"]').forEach(a => a.remove());
      if (dp.querySelector(".me")) {
        for (const [h, t] of [["equipe", "👥 Équipe et pointage"], ["bandes", "🐣 Bandes et campagnes"], ["ventes", "🧾 Devis et reçus"], ["documents", "📁 Documents"], ["rapports", "📊 Rapports hebdo"], ["messages", "💬 Messages"], ["stock", "📦 Stock"], ["carnet", "📒 Carnet de ferme"]]) {
          const a = document.createElement("a"); a.href = h + ".html"; a.textContent = t; liens.push(a);
        }
        const son = document.createElement("a"); son.textContent = "🔊 Sons et alertes du téléphone";
        son.onclick = () => { document.getElementById("drawer").classList.remove("open"); document.getElementById("nprBtn")?.click(); };
        liens.push(son);
      }
      dp.querySelectorAll("hr,.sp").forEach(x => x.remove());
      for (const k of ["p", "g", "e", "s", "r", "c"]) {
        const L = liens.filter(a => famille(a) === k);
        if (!L.length) continue;
        const h = document.createElement("h4"); h.dataset.f = k; h.textContent = NOM[k];
        for (const el of [h, ...L]) { el.dataset.f = k; dp.insertBefore(el, fin); }
      }
    };
    new MutationObserver(appliquer).observe(document.body, { childList: true, subtree: true });
    appliquer();
  } else {
    const c = F[VUE[page] || "c"];
    css += `header{border-bottom:5px solid ${c}}section,article{border:2px solid ${c}}article{border-left-width:7px}button:not(.gris):not(.c){background:${c}!important}button.c{border:2px solid ${c}}`;
  }
  style.textContent = css;
  document.head.appendChild(style);
})();
