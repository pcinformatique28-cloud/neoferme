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

/* NF-AMELIO : couleurs, exemples, menu court, bouton Fermer */
(() => {
  const EX = { nom: "MBOULOU", prenom: "Étienne", nationalite: "Gabonaise", experience: "5", tel: "+241 06 00 00 00", whatsapp: "+241 06 00 00 00", email: "etienne@example.org",
    rville: "Oyem", rquartier: "Ngouéma", adresse: "Près du marché", bio: "Éleveur de poulets depuis 5 ans.", xn: "Ferme Les Cocotiers", effectif: "500", surface: "1,5", prod: "1200",
    batiments: "2", souche: "Cobb 500", truies: "10", race: "N'Dama", paturage: "4", bassins: "3", eau: "600", cages: "20", cultures: "Tomate, piment, gombo", arbres: "80",
    coop: "Coopérative Espoir", membres: "8", dist: "12", certif: "Aucun", pluvio: "1800", temp: "26", risques: "Inondations en novembre", duree: "4", cycles: "3",
    mensuel: "Janvier : semis. Avril : récolte.", trimestriel: "T1 : préparation. T2 : entretien.", annuel: "2 campagnes dans l'année", ln: "Lot trié et pesé" };
  const PAR_LIBELLE = [[/alerte/i, "10"], [/quantit/i, "50"], [/e-?mail/i, "nom@example.org"], [/t[ée]l[ée]phone|whatsapp/i, "+241 06 00 00 00"], [/prix|montant/i, "2500"],
    [/client/i, "Mme Obame"], [/effectif/i, "500"], [/mort/i, "2"], [/aliment/i, "25"], [/nom/i, "Ex. : MBOULOU Étienne"], [/note|remarque|observation/i, "RAS, animaux en forme"]];
  const exemples = () => document.querySelectorAll("input, textarea").forEach(i => {
    if (i.placeholder || /checkbox|radio|file|date|month|week|time|range|hidden|color|password|button|submit/.test(i.type)) return;
    const lab = (i.closest("label") || i.previousElementSibling)?.textContent || i.getAttribute("aria-label") || "";
    const v = EX[i.dataset.k] || EX[i.id] || PAR_LIBELLE.find(r => r[0].test(lab))?.[1];
    if (v) i.placeholder = /^Ex/.test(v) ? v : "Ex. : " + v;
  });
  const couleurs = () => {
    document.querySelectorAll(".tiles .tile:not([data-sec]), .row:not([data-sec]), .blk:not([data-sec])").forEach(el => {
      const t = el.classList.contains("blk") ? el.querySelector("h4")?.textContent || "" : el.textContent;
      if (/élevage|animal/i.test(t)) el.dataset.sec = "e";
      else if (/agricult|agricole|cultivée|rendement/i.test(t)) el.dataset.sec = "a";
    });
    const s = document.getElementById("sec"), b = s?.closest(".blk");
    if (b) b.dataset.sec = s.value === "Élevage" ? "e" : "a";
  };
  const menu = () => {
    const dp = document.querySelector("#drawer .dp");
    if (!dp || !dp.querySelector(".me")) return;
    dp.querySelectorAll("a").forEach(a => { if (/go\('(home|saisie|fermes|national|trace|forum|reseau)'\)/.test(a.getAttribute("onclick") || "")) a.classList.add("nf-hors"); });
    const al = dp.querySelector("a.al-t"), hr = dp.querySelector('h4[data-f="r"]');
    if (al && hr && hr.nextElementSibling !== al) dp.insertBefore(hr, al);
    dp.querySelectorAll("h4").forEach(h => {
      const liens = [];
      for (let n = h.nextElementSibling; n && n.tagName !== "H4"; n = n.nextElementSibling) if (n.tagName === "A" && n.dataset.f === h.dataset.f && !n.classList.contains("al-t")) liens.push(n);
      if (h.dataset.f === "r") return;
      h.classList.toggle("nf-hors", !liens.some(a => !a.classList.contains("nf-hors")));
      if (!h.dataset.acc) {
        h.dataset.acc = h.dataset.f === "p" ? "ouvert" : "ferme";
        h.onclick = () => { h.dataset.acc = h.dataset.acc === "ouvert" ? "ferme" : "ouvert"; menu(); };
      }
      liens.forEach(a => a.classList.toggle("nf-cache", h.dataset.acc === "ferme"));
    });
  };
  const fermer = () => {
    const m = document.getElementById("main");
    if (!m || !m.querySelector('[onclick="A.psave()"]') || m.querySelector(".nf-fermer")) return;
    m.insertAdjacentHTML("beforeend", '<button class="b n nf-fermer" style="width:calc(100% - 20px);margin:10px" onclick="A.go(\'home\')">✖ Fermer</button>');
  };
  const demarrer = () => {
    const st = document.createElement("style");
    st.textContent = `[data-sec="e"]{--s:#b45309}[data-sec="a"]{--s:#15803d}
.tiles .tile[data-sec]{background:var(--s)!important;color:#fff!important;border:3px solid #fff!important}.tiles .tile[data-sec] *{color:#fff!important}
.tiles .tile[data-sec="e"]::after{content:"🐔🐄🐐🐖🐟"}.tiles .tile[data-sec="a"]::after{content:"🌽🍠🍌🥬🥜"}
.blk[data-sec],.row[data-sec]{border:3px solid var(--s)!important;border-radius:12px;padding:8px}.blk[data-sec] h4{color:var(--s)!important}
.blk[data-sec="e"] h4::after{content:" 🐔🐄🐐🐖🐟"}.blk[data-sec="a"] h4::after{content:" 🌽🍠🍌🥬🥜"}
.dp>h4[data-acc]{cursor:pointer;padding:10px 0}.dp>h4[data-acc="ferme"]::after{content:" ▸"}.dp>h4[data-acc="ouvert"]::after{content:" ▾"}
.dp>a.nf-cache,.dp>a.nf-hors,.dp>h4.nf-hors{display:none!important}`;
    document.head.appendChild(st);
    const tout = () => { exemples(); couleurs(); menu(); fermer(); };
    new MutationObserver(tout).observe(document.body, { childList: true, subtree: true });
    tout();
  };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", demarrer) : demarrer();
})();

/* NF-GUIDE : comment ça fonctionne */
(() => {
  const G = [["🏠 Démarrer","Je me connecte et je me repère.",["Touchez Connexion, ou Créer un compte.","Mot de passe oublié : touchez le lien sous le bouton.","Utilisez la barre du bas et le menu ☰ (touchez un titre pour déplier).","Installer : touchez Installer l'application."],["Sans compte : accueil, forum, aide et à propos.","Déconnectez-vous sur un téléphone partagé."]],["🗺️ Accueil et carte","Je cherche une exploitation.",["Tapez un nom, une ville ou une culture.","Touchez ⚙️ pour filtrer, puis Réinitialiser.","Touchez un point de la carte ; ⛶ pour le plein écran.","Touchez une tuile pour ouvrir la liste."],["La couleur sépare élevage et agriculture dans les tuiles."]],["🌾 Exploitations","J'inscris ma ferme ou mes cultures.",["Touchez Ajouter une exploitation.","Choisissez le secteur, puis la catégorie.","Indiquez le lieu, ou Utiliser ma position.","Enregistrer. Touchez ensuite la ligne pour voir la fiche."],["Les exemples en gris ne sont pas enregistrés."]],["✍️ Saisie et carnet","Je note la journée.",["Saisie : remplissez la Saisie du jour.","Carnet : date, atelier, lot ou parcelle, observations, Enregistrer.","✏️ modifier, 🗄️ archiver, 🗑️ supprimer.","Exportez : PDF, Excel (CSV) ou WhatsApp."],["Saisissez chaque jour.","La suppression est définitive : préférez archiver."]],["📦 Stock","Je suis mes produits.",["Nouvel article : nom, catégorie, unité, quantité, seuil d'alerte.","Touchez Ajouter au stock.","➕ Entrée ou ➖ Sortie à chaque mouvement.","Historique pour vérifier ; Archiver si inutilisé."],["Vous pouvez déduire du stock l'aliment noté au carnet."]],["🐣 Bandes et campagnes","Je suis un cycle jusqu'au bilan.",["Atelier, nom, date et effectif de départ, coût, puis Démarrer.","Choisissez ce nom dans le carnet.","Clôturer : date de fin, poids vendu, Clôturer et figer le bilan.","Partagez par PDF ou WhatsApp."],["Rouvrir permet de reprendre une bande clôturée."]],["👥 Équipe et pointage","Je suis le travail et les présences.",["Ajoutez un membre : nom, téléphone, domaine, mot de passe provisoire.","Nouvelle tâche, puis Donner la tâche.","Membre : Arrivée, Départ, Fait, Envoyer la remarque.","Changer mon mot de passe."],["Le membre change son mot de passe provisoire."]],["🧾 Devis et reçus","Je facture mon client.",["Choisissez le document et l'exploitation.","Client, date, lignes (+ Ajouter une ligne), note.","Enregistrer, puis Partager le PDF.","Créer le reçu après paiement."],["Vérifiez les montants en FCFA."]],["📁 Documents","Je conserve mes papiers.",["Photo, catégorie, titre, date, puis Ajouter.","Rechercher un titre ou filtrer.","Partager ou Supprimer."],["Partagez seulement avec des personnes de confiance."]],["📊 Rapports hebdo","Je rends compte au technicien.",["Choisissez la fin de semaine, nom et téléphone.","Ajoutez observations et questions.","Envoyer au technicien, ou Partager sur WhatsApp."],["Les réponses s'affichent avec le rapport."]],["📈 National","Je consulte les chiffres du pays.",["Ouvrez National.","Lisez la carte et la mortalité moyenne par province."],["Les chiffres dépendent des saisies enregistrées."]],["🔎 Traçabilité","Je suis l'origine des produits.",["Créer un lot : exploitation, produit, quantité, date.","Touchez Créer le lot et son QR.","Imprimez les étiquettes autocollantes.","Scanner un QR code : lot ou membre."],["Supprimer un lot rend son QR inutilisable."]],["🚨 Alertes maladie","Je signale un problème.",["Ouvrez Alertes maladie.","Indiquez la cible, la zone et les signes.","Envoyez et suivez la validation."],["Urgence : appelez un technicien ou un vétérinaire."]],["💬 Forum","Je pose une question.",["Écrivez, ajoutez des photos, puis Publier.","Commentez une publication.","Retirer pour moi masque une publication chez vous."],["Il faut un compte autorisé pour commenter."]],["🤝 Réseau et messages","Je contacte d'autres membres.",["Réseau : filtrez ou cherchez ; Profils semblables aux miens.","Voir la ferme ou le profil.","Messages : saisissez votre nom, envoyez votre lien de contact, puis écrivez."],["Ne partagez pas d'information privée."]],["🔔 Notifications et sons","Je règle mes alertes.",["La cloche montre les nouveautés.","Menu, Sons et alertes du téléphone.","Activer, puis Test notif.","Réglez volume, Ne pas déranger et catégories."],["Autorisez les notifications dans le téléphone."]],["👤 Mon profil","Je tiens ma fiche à jour.",["Ajoutez ou changez la photo.","Enregistrer mon profil.","Changer de domaine, produits et espèces.","Montrez votre QR membre ; ✖ Fermer pour sortir."],["Vos contacts doivent être exacts."]],["🛠️ Administration","Réservé aux responsables.",["Ouvrez Administration : synthèses par catégorie et province.","Imprimer en PDF ou Export CSV.","Tracking (administrateur) : connexions."],["Données sensibles : ne les diffusez pas sans droit."]]];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const ouvrir = () => {
    document.getElementById("drawer")?.classList.remove("open");
    const fond = el("div", "nfg-fond"), carte = el("div", "nfg"), corps = el("div"), tabs = el("div", "nfg-tabs");
    const x = el("button", "nfg-x", "✖ Fermer"); x.onclick = () => fond.remove();
    fond.onclick = e => { if (e.target === fond) fond.remove(); };
    G.forEach(g => {
      const bloc = el("details"); bloc.setAttribute("name", "nfg");
      bloc.append(el("summary", "", g[0]), el("p", "", g[1]));
      [["🔧 Comment faire", g[2], "ol"], ["⭐ À retenir", g[3], "ul"]].forEach(([titre, lignes, type]) => {
        const l = el(type); lignes.forEach(t => l.append(el("li", "", t))); bloc.append(el("h4", "", titre), l);
      });
      corps.append(bloc);
    });
    carte.append(el("h3", "", "❓ Comment ça fonctionne"), corps, x);
    fond.append(carte); document.body.append(fond);
  };
  document.addEventListener("click", e => {
    if (e.target.closest(`[onclick*="go('how')"]`)) { e.preventDefault(); e.stopPropagation(); ouvrir(); }
  }, true);
  const st = el("style");
  st.textContent = ".nfg details{border:2px solid #15803d;border-radius:12px;margin:6px 0;padding:0 10px}.nfg summary{padding:12px 0;font-weight:800;cursor:pointer}.nfg details[open] summary{color:#15803d}.nfg-fond{position:fixed;inset:0;z-index:5000;background:#0008;display:flex;align-items:center;justify-content:center;padding:10px}.nfg{background:#fff;color:#14213d;border-radius:18px;padding:14px;width:100%;max-width:520px;max-height:92vh;overflow:auto;text-align:left}.nfg h3{text-align:center;margin:0 0 10px}.nfg-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px}.nfg-tabs button{border:2px solid #15803d;border-radius:12px;padding:8px 4px;background:#fff;color:#14213d;font-weight:700}.nfg-tabs button.on{background:#15803d;color:#fff}.nfg li{margin:6px 0;line-height:1.4}.nfg-x{width:100%;border:0;border-radius:12px;padding:12px;background:#0b1f4d;color:#fff;font-weight:800}.nf-aide{display:block;width:calc(100% - 20px);margin:0 10px 10px;padding:16px;border:3px solid #fff;border-radius:18px;background:#475569;color:#fff;font-size:16px;font-weight:800}";
  document.head.append(st);
  const tuile = () => {
    const t = document.getElementById("tl");
    if (!t || t.parentNode.querySelector(".nf-aide")) return;
    t.insertAdjacentHTML("afterend", `<button class="nf-aide" onclick="A.go('how')">❓ Comment ça fonctionne</button>`);
  };
  new MutationObserver(tuile).observe(document.body, { childList: true, subtree: true });
  tuile();
})();

/* NF-CHERCHE : recherche instantanee sur l'accueil, les listes et les tableaux */
(() => {
  const net = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const PAGES = [["🌾 Exploitations", "ferme elevage agriculture", "fermes"], ["✍️ Saisie", "perte mortalite vaccin intrant", "saisie"], ["📒 Carnet", "journal observation parcelle", "carnet.html"], ["📦 Stock", "aliment produit entree sortie", "stock.html"], ["🐣 Bandes", "campagne lot poussin bilan", "bandes.html"], ["👥 Équipe", "pointage presence tache", "equipe.html"], ["🧾 Devis et reçus", "vente facture client", "ventes.html"], ["📁 Documents", "photo papier facture", "documents.html"], ["📊 Rapports", "semaine technicien", "rapports.html"], ["💬 Messages", "contact discussion", "messages.html"], ["🗣️ Forum", "question astuce", "forum"], ["🤝 Réseau", "membre voisin", "reseau"], ["🔎 Traçabilité", "qr code lot scanner", "trace"], ["📈 National", "statistique province carte", "national"], ["❓ Aide", "guide comment", "how"]];
  const champ = (ex) => { const i = document.createElement("input"); i.type = "search"; i.className = "nf-rech"; i.placeholder = "🔍 Rechercher… Ex. : " + ex; i.setAttribute("aria-label", "Rechercher"); return i; };
  const filtrer = g => {
    const mots = net(g.i.value).split(/\s+/).filter(Boolean);
    let n = 0;
    g.lignes.forEach(l => { const ok = mots.every(m => net(l.textContent).includes(m)); l.classList.toggle("nf-non", !ok); if (ok) n++; });
    const t = mots.length ? (n ? n + " résultat(s)" : "Aucun résultat") : "";
    if (g.info.textContent !== t) g.info.textContent = t;
  };
  const listes = () => {
    const groupes = new Map();
    document.querySelectorAll(".row, article, table tr").forEach(l => {
      if (l.closest("#drawer, #rs, .nfg") || l.querySelector("th") || l.classList.contains("tot")) return;
      const p = l.closest("table") || l.parentElement;
      if (!groupes.has(p)) groupes.set(p, []);
      groupes.get(p).push(l);
    });
    groupes.forEach((lignes, p) => {
      let g = p._nf;
      if (!g || !g.i.isConnected) {
        if (lignes.length < 2) return;
        const i = champ("nom, date, lieu"), info = document.createElement("small");
        info.className = "nf-info";
        g = p._nf = { i, info };
        i.oninput = () => filtrer(g);
        const repere = p.tagName === "TABLE" ? p : lignes[0];
        repere.before(i, info);
      }
      g.lignes = lignes;
      filtrer(g);
    });
  };
  const accueil = () => {
    const main = document.getElementById("main"), s = main && main.querySelector(".srch");
    if (!s) return;
    if (main.firstElementChild !== s) main.prepend(s);
    const rs = document.getElementById("rs");
    if (rs && s.nextElementSibling !== rs) s.after(rs);
    if (s.querySelector(".nf-tete")) return;
    s.insertAdjacentHTML("afterbegin", '<h3 class="nf-tete">🔍 Que cherchez-vous ?</h3>');
    const sug = document.createElement("div"), fq = document.getElementById("fq");
    sug.className = "nf-sug"; s.append(sug);
    fq.addEventListener("input", () => {
      const q = net(fq.value.trim());
      sug.replaceChildren(...(q.length < 2 ? [] : PAGES.filter(p => net(p[0] + " " + p[1]).includes(q))).map(p => {
        const b = document.createElement("button"); b.textContent = p[0];
        b.onclick = () => p[2].endsWith(".html") ? location.assign(p[2]) : window.A.go(p[2]);
        return b;
      }));
    });
  };
  const st = document.createElement("style");
  st.textContent = ".nf-rech{display:block;width:100%;box-sizing:border-box;margin:8px 0 2px;padding:12px;font-size:16px;border:2px solid #15803d;border-radius:12px;background:#fff;color:#14213d}.nf-info{display:block;font-weight:700;margin-bottom:4px}.nf-non{display:none!important}.nf-tete{margin:8px 12px;padding:10px;text-align:center;background:#0b1f4d;color:#fff;border-radius:12px}.nf-sug{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding:6px 10px}.nf-sug button{border:0;border-radius:18px;padding:10px 14px;background:#15803d;color:#fff;font-weight:700}";
  document.head.append(st);
  const tout = () => { accueil(); listes(); };
  new MutationObserver(tout).observe(document.body, { childList: true, subtree: true });
  tout();
})();
