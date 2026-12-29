const n = v => Number(v) || 0;
const meme = (a, b) => String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();
export const somme = (L, k) => L.reduce((t, x) => t + n(x[k]), 0);
export function deBande(carnet, b, bandes) {
  return carnet.filter(x => x.bandeId === b.id || (!bandes.some(i => i.id === x.bandeId)
    && x.atelier === b.atelier && meme(x.lot, b.nom) && x.date >= b.debut && x.date <= (b.fin || "9999")));
}
export function bilanEffectif(b, L) {
  const morts = somme(L, "morts"), vendus = somme(L, "vendus");
  return { morts, vendus, reste: n(b.effectif) - morts - vendus };
}
export function trouverBande(B, atelier, lot, date) {
  const L = B.filter(b => b.atelier === atelier && meme(b.nom, lot) && date >= b.debut && (!b.fin || date <= b.fin));
  return L.find(b => b.etat !== "close") || L[0];
}
