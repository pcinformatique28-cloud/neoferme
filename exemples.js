(() => {
  const R = [
    [/mail/, "nom@exemple.com"], [/tel|phone|whatsapp|contact/, "077 00 00 00"],
    [/lot|bande/, "Lot 1 - janvier"], [/exploitation|ferme/, "Ferme de la Paix"],
    [/mort/, "2"], [/vendu/, "10"], [/oeuf|œuf/, "85"], [/aliment/, "25"], [/eau/, "40"],
    [/recolte|production/, "150"], [/surface/, "1.5"], [/effectif/, "100"],
    [/prix|montant|recette|depense|cout/, "15000"], [/quantite|qte|nombre|stock/, "50"],
    [/client|fournisseur|nom|responsable/, "Jean Mba"],
    [/produit|article|designation/, "Sac d'aliment 50 kg"],
    [/lieu|ville|quartier|adresse/, "Ntoum"],
    [/obs|note|remarque|message|description/, "Ex. : RAS, animaux en bonne santé"]
  ];
  const net = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function poser() {
    document.querySelectorAll("input, textarea").forEach(i => {
      const t = (i.getAttribute("type") || "text").toLowerCase();
      if (i.placeholder || i.readOnly || i.id === "f_eff" || !["text", "number", "tel", "email", "search", "textarea"].includes(i.tagName === "TEXTAREA" ? "textarea" : t)) return;
      const l = i.closest("label") || (i.previousElementSibling?.tagName === "LABEL" ? i.previousElementSibling : null);
      const nom = net([l?.firstChild?.textContent, i.id, i.name, i.dataset.k].join(" "));
      const r = R.find(x => x[0].test(nom));
      const ex = t === "number" ? (r && /^[\d.]+$/.test(r[1]) ? r[1] : "10") : r ? r[1] : "";
      if (ex) i.placeholder = ex.startsWith("Ex.") ? ex : "Ex. : " + ex;
    });
  }
  new MutationObserver(poser).observe(document.documentElement, { childList: true, subtree: true });
  poser();
})();
