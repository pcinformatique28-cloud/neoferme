(() => {
  const TITRE = "Mode d'emploi Neoferme";
  const st = document.createElement("style");
  st.textContent = ".nfme{margin:8px 0 12px;text-align:center}.nfme h3{margin:6px 0}.nfme button{margin:4px;padding:12px 16px;border:0;border-radius:10px;background:#15803d;color:#fff;font-weight:800}#nf-print{display:none}@media print{body.nf-printing>*:not(#nf-print){display:none!important}body.nf-printing{background:#fff!important}body.nf-printing #nf-print{display:block!important;color:#000;font:12pt sans-serif;white-space:pre-wrap}}";
  document.head.appendChild(st);

  const texte = box => {
    const c = box.cloneNode(true);
    c.querySelectorAll(".nfme,button").forEach(e => e.remove());
    c.querySelectorAll("details").forEach(d => d.open = true);
    c.style.cssText = "position:absolute;left:-9999px;top:0;width:600px";
    document.body.appendChild(c);
    const t = c.innerText.trim();
    c.remove();
    return t;
  };

  const imprimer = box => {
    let z = document.getElementById("nf-print");
    if (!z) { z = document.createElement("div"); z.id = "nf-print"; document.body.appendChild(z); }
    z.textContent = TITRE + "\n\n" + texte(box);
    document.body.classList.add("nf-printing");
    window.print();
    setTimeout(() => document.addEventListener("pointerdown", () => document.body.classList.remove("nf-printing"), { once: true }), 1000);
  };

  const partager = async box => {
    const url = location.origin + location.pathname;
    const t = TITRE + "\n\n" + texte(box);
    try {
      if (navigator.share) await navigator.share({ title: TITRE, text: t, url });
      else window.open("https://wa.me/?text=" + encodeURIComponent(t + "\n" + url));
    } catch (e) {}
  };

  const bouton = (nom, f) => {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = nom; b.onclick = f;
    return b;
  };

  const ajouter = () => {
    document.querySelectorAll(".nfg").forEach(box => {
      if (box.querySelector(".nfme") || box.querySelectorAll("details").length < 2) return;
      const d = document.createElement("div");
      d.className = "nfme";
      const h = document.createElement("h3");
      h.textContent = "Mode d'emploi";
      d.append(h, bouton("🖨️ Imprimer / PDF", () => imprimer(box)), bouton("📤 Partager", () => partager(box)));
      box.prepend(d);
    });
  };
  new MutationObserver(ajouter).observe(document.body, { childList: true, subtree: true });
  ajouter();
})();
