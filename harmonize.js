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

/* NF-BLOCS : familles, aide par ecran, graphiques, effectifs */
(() => {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const btn = (x, f, c) => { const b = el("button", c || "nf-b", x); b.type = "button"; b.onclick = f; return b; };
  const visiteur = () => !!document.querySelector(`#nav [onclick*="'login'"]`);
  const aide = cle => {
    const a = el("a"); a.setAttribute("onclick", "A.go('how')"); document.body.append(a); a.click(); a.remove();
    document.querySelectorAll(".nfg details").forEach(d => {
      const t = d.querySelector("summary").textContent;
      if (visiteur() && !/Démarrer|Accueil|Forum/.test(t)) d.remove();
      else if (cle && t.includes(cle)) { d.open = true; d.scrollIntoView(); }
    });
  };
  const BLOCS = [["a", "🌽 Agriculture", "Exploitations"], ["e", "🐔 Élevage", "Exploitations"], ["s", "📊 Suivi", "National"], ["x", "⚙️ Actions et compte", "Démarrer"]];
  const blocs = () => {
    const tl = document.getElementById("tl");
    if (!tl) return;
    const libres = [...tl.children].filter(t => t.classList.contains("tile"));
    if (!libres.length || libres.some(t => !t.dataset.f)) return;
    const g = BLOCS.map(([k, titre, cle]) => {
      const s = el("section", "nf-bloc nf-" + k), grille = el("div", "nf-grille");
      s.append(el("h3", "", titre), grille, btn("❓ Comment ça fonctionne", () => aide(cle)));
      return [k, s, grille];
    });
    libres.forEach(t => { const k = t.dataset.sec || (/[sr]/.test(t.dataset.f) ? "s" : "x"); g.find(b => b[0] === k)[2].append(t); });
    tl.replaceChildren(...g.filter(b => b[2].children.length).map(b => b[1]));
  };
  const PAGE = { carnet: "Saisie", stock: "Stock", bandes: "Bandes", equipe: "Équipe", ventes: "Devis", documents: "Documents", rapports: "Rapports", messages: "Réseau" };
  const TITRES = [[/administration/i, "Administration"], [/saisie du jour/i, "Saisie"], [/exploitation/i, "Exploitations"], [/notifications/i, "Notifications"], [/profil/i, "Mon profil"], [/lot|traçab/i, "Traçabilité"], [/forum/i, "Forum"], [/réseau/i, "Réseau"], [/national|mortalité/i, "National"]];
  const aideEcran = () => {
    const page = location.pathname.split("/").pop().replace(".html", "");
    const m = document.getElementById("main") || document.querySelector("main") || document.body;
    if (m.querySelector(".nf-ici") || document.getElementById("tl")) return;
    const h = m.querySelector("h3, h2");
    const cle = PAGE[page] || TITRES.find(t => h && t[0].test(h.textContent))?.[1];
    if (cle) m.prepend(btn("❓ Comment ça fonctionne : " + cle, () => aide(cle), "nf-b nf-ici"));
  };
  const COUL = ["#15803d", "#b45309", "#1d4ed8", "#7e22ce", "#c62828", "#0e7490", "#ca8a04", "#475569", "#db2777", "#65a30d"];
  const nb = s => parseFloat(String(s).replace(/\s/g, "").replace(",", "."));
  const cercle = (boite, data) => {
    const total = data.reduce((s, d) => s + d[1], 0);
    const sig = JSON.stringify(data);
    if (boite.dataset.sig === sig) return;
    boite.dataset.sig = sig;
    let a = 0;
    const parts = data.map((d, i) => { const de = a; a += total ? d[1] / total * 100 : 0; return `${COUL[i % 10]} ${de}% ${a}%`; });
    const rond = el("div", "nf-rond"); rond.style.background = total ? `conic-gradient(${parts})` : "#ddd";
    const l = el("ul");
    data.forEach((d, i) => { const li = el("li", "", `${d[0]} : ${+d[1].toFixed(1)} (${total ? (d[1] / total * 100).toFixed(1) : 0} %)`); li.style.color = COUL[i % 10]; l.append(li); });
    boite.replaceChildren(rond, el("b", "", "Total : " + +total.toFixed(1)), l);
  };
  const tableaux = () => document.querySelectorAll("table").forEach(t => {
    if (!t.parentElement.classList.contains("nf-defile")) { const w = el("div", "nf-defile"); t.before(w); w.append(t); }
    const tetes = [...t.querySelectorAll("th")].map(h => h.textContent);
    const lignes = [...t.querySelectorAll("tr")].filter(r => !r.querySelector("th") && !r.classList.contains("tot") && !r.classList.contains("nf-non"));
    const cols = tetes.map((n, i) => [n, i]).filter(([n, i]) => i && !n.includes("%") && lignes.length && lignes.every(r => !isNaN(nb(r.cells[i]?.textContent || "x"))));
    if (!cols.length) return;
    let z = t._nf;
    if (!z || !z.isConnected) {
      z = t._nf = el("div", "nf-graph");
      const s = el("select"), c = el("div");
      cols.forEach(([n, i]) => { const o = el("option", "", "Part par : " + n); o.value = i; s.append(o); });
      s.onchange = tout; z.append(s, c); t.parentElement.after(z);
    }
    const i = +z.firstChild.value;
    cercle(z.lastChild, lignes.map(r => [r.cells[0].firstChild?.textContent.trim() || r.cells[0].textContent, nb(r.cells[i]?.textContent) || 0]));
  });
  const listes = () => {
    const g = new Map();
    document.querySelectorAll(".row, article").forEach(r => {
      if (r.closest("#drawer, #rs, .nfg") || r.classList.contains("nf-non")) return;
      if (!g.has(r.parentElement)) g.set(r.parentElement, []);
      g.get(r.parentElement).push(r);
    });
    g.forEach((rows, p) => {
      const n = {};
      rows.forEach(r => { const k = (r.querySelector("small")?.textContent || r.querySelector("h2,h3,b,strong")?.textContent || "Autre").split("·")[0].trim().slice(0, 30); n[k] = (n[k] || 0) + 1; });
      if (!p._nfl || !p._nfl.isConnected) { if (rows.length < 2) return; p._nfl = el("div", "nf-graph"); p.append(p._nfl); }
      cercle(p._nfl, Object.entries(n));
    });
  };
  const effectifs = () => {
    const bloc = document.getElementById("print");
    if (!bloc || document.querySelector(".nf-eff")) return;
    const t = [...bloc.querySelectorAll("table")].find(t => /Nom/.test(t.rows[0].textContent) && /Eff/.test(t.rows[0].textContent));
    if (!t) return;
    const data = [...t.rows].slice(1).map(r => [r.cells[0].firstChild.textContent.trim(), r.cells[1].textContent, r.cells[2].textContent, nb(r.cells[3].textContent) || 0, nb(r.cells[4].textContent) || 0]);
    const c = el("div", "card nf-eff"), s = el("select"), res = el("p"), arch = el("div");
    s.append(el("option", "", "Toutes les exploitations (total)"));
    data.forEach(d => s.append(el("option", "", d[0])));
    const choix = () => s.selectedIndex ? [data[s.selectedIndex - 1]] : data;
    const texte = () => `Neoferme, effectifs du ${new Date().toLocaleDateString("fr-FR")}\n` + choix().map(d => `${d[0]} (${d[1]}, ${d[2]}) : ${d[3]}, mortalité ${d[4]} %`).join("\n") + `\nTotal : ${choix().reduce((a, d) => a + d[3], 0)}`;
    const maj = () => res.textContent = texte();
    const lire = () => { try { return JSON.parse(localStorage.nfArch || "[]"); } catch (e) { return []; } };
    const voir = () => arch.replaceChildren(...lire().map(x => { const d = el("details"); d.append(el("summary", "", "Archive du " + x.date), el("pre", "", x.texte)); return d; }));
    s.onchange = maj;
    c.append(el("h3", "", "👥 Gestion des effectifs"), s, res,
      btn("💾 Enregistrer (Excel)", () => { const a = el("a"); a.href = URL.createObjectURL(new Blob(["\ufeffNom;Catégorie;Lieu;Effectif;Mortalité %\n" + choix().map(d => d.join(";")).join("\n")], { type: "text/csv" })); a.download = "effectifs.csv"; a.click(); }),
      btn("🖨️ Imprimer", () => { const w = window.open(""); if (!w) return; const p = w.document.createElement("pre"); p.textContent = texte(); w.document.body.append(p); w.print(); }),
      btn("📲 Envoyer", () => navigator.share ? navigator.share({ text: texte() }).catch(() => {}) : window.open("https://wa.me/?text=" + encodeURIComponent(texte()))),
      btn("🗄️ Archiver", () => { localStorage.nfArch = JSON.stringify([{ date: new Date().toLocaleString("fr-FR"), texte: texte() }, ...lire()].slice(0, 30)); voir(); }),
      el("small", "", "Les archives restent sur ce téléphone."), arch);
    bloc.before(c); maj(); voir();
  };
  const tout = () => { blocs(); aideEcran(); effectifs(); tableaux(); listes(); };
  const st = el("style");
  st.textContent = `#main{overflow-x:hidden}#print{max-width:calc(100% - 20px);overflow:hidden;box-sizing:border-box}.nf-defile{max-width:100%;overflow-x:auto}#print table{font-size:11px;width:100%}#print td,#print th{padding:4px 2px!important;overflow-wrap:anywhere}
.tiles#tl{display:block!important}.nf-bloc{border:3px solid var(--k);border-radius:16px;background:#fffc;padding:8px;margin-bottom:12px}.nf-bloc h3{margin:0 0 8px;padding:8px;border-radius:10px;background:var(--k);color:#fff;text-align:center}.nf-grille{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}.nf-a{--k:#15803d}.nf-e{--k:#b45309}.nf-s{--k:#38bdf8}.nf-bloc.nf-s h3{color:#0b1f4d!important}.tiles#tl .nf-s .tile{background:#38bdf8!important}.tiles#tl .nf-s .tile,.tiles#tl .nf-s .tile *{color:#0b1f4d!important}.nf-x{--k:#475569}
.nf-b{display:block;width:100%;box-sizing:border-box;margin:6px 0;padding:11px;border:0;border-radius:12px;background:#0b1f4d;color:#fff;font-weight:800}.nf-graph{text-align:center;margin:10px 0}.nf-graph select,.nf-eff select{width:100%;padding:10px;font-size:16px}.nf-rond{width:150px;height:150px;border-radius:50%;margin:10px auto}.nf-graph ul{list-style:none;padding:0;text-align:left;font-weight:700;font-size:13px}.nf-eff p,.nf-eff pre{white-space:pre-wrap;text-align:left;max-height:220px;overflow:auto}#drawer .dp>a.nf-cache{display:none!important}`;
  document.head.append(st);
  let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(tout, 150); }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("input", () => setTimeout(tout, 100));
  tout();
})();

/* NF-CLOCHE : reglages des sons et alertes depuis la cloche */
(() => {
  const ouvrir = () => {
    const b = document.getElementById("nprBtn");
    if (b) b.click(); else alert("Réglages indisponibles sur cet écran. Rechargez l'application.");
  };
  const poser = () => {
    const m = document.getElementById("main");
    const h = m && [...m.querySelectorAll("h3")].find(x => /🔔\s*Notifications/.test(x.textContent));
    if (h && !m.querySelector(".nf-reglages")) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "b n nf-reglages"; b.textContent = "⚙️ Sons, sonneries et interrupteurs";
      b.onclick = ouvrir; h.after(b);
    }
    const titre = [...document.querySelectorAll("h2, h3, h4, b, strong")].find(x => /Notifications\s*—\s*Neoferme/.test(x.textContent) && !m?.contains(x));
    if (titre) {
      let p = titre.parentElement;
      while (p && p !== document.body && !p.querySelector('input[type="checkbox"]')) p = p.parentElement;
      if (p && p !== document.body) p.classList.add("nf-inter");
    }
  };
  const st = document.createElement("style");
  st.textContent = '.nf-inter input[type="checkbox"]{appearance:none;-webkit-appearance:none;width:52px!important;height:30px!important;flex:none;border-radius:15px;background:#c3c9d4 radial-gradient(circle at 15px 15px,#fff 11px,transparent 12px);border:0;cursor:pointer}.nf-inter input[type="checkbox"]:checked{background:#15803d radial-gradient(circle at 37px 15px,#fff 11px,transparent 12px)}.nf-ici{width:calc(100% - 20px)!important;margin:8px 10px!important}';
  document.head.append(st);
  new MutationObserver(poser).observe(document.body, { childList: true, subtree: true });
  poser();
})();
