const V = "nf-v39", RT = "nf-rt-v2", TILES = "nf-tiles-v1";
const CORE = ["./", "index.html", "app.js","calculs.js","exemples.js","partage.js","qrcode.min.js","fiche.html","harmonize.js","bandes.html","ventes.html","documents.html","rapports.html","messages.html","equipe.html","stock.html","carnet.html","push-client.js","notif-pro.js","scan.js","jsqr.min.js","assets/nav-bg.jpg","assets/fond.jpg", "alerte.js", "offline.js", "gabon.js", "firebase-config.js", "manifest.json", "fix-menu.css", "assets/accueil.jpg", "assets/banniere.jpg", "assets/challenge.png", "assets/fermes.png", "assets/fond.svg", "assets/icone-192.png", "assets/icone-512.png", "assets/logo.jpg", "assets/logos.png", "activite.js", "comptes.js"];
const CDN = [
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
  "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  "https://unpkg.com/leaflet@1.9.4/dist/images/layers.png"
];
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c => Promise.allSettled([...CORE.map(u => c.add(new Request(u, { cache: "reload" }))), ...CDN.map(u => c.add(u))])));
});
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => ![V, RT, TILES].includes(x)).map(x => caches.delete(x)))).then(() => self.clients.claim())));

async function netFirst(r) {
  const c = await caches.open(V);
  try {
    const res = await Promise.race([fetch(r), new Promise((_, j) => setTimeout(j, 5000))]);
    if (res && res.ok) c.put(r, res.clone());
    return res;
  } catch (e) {
    const m = (await c.match(r, { ignoreSearch: true })) || (r.mode === "navigate" ? ((await c.match("index.html")) || (await c.match("./"))) : null);
    return m || fetch(r).catch(() => new Response("Hors ligne", { status: 503 }));
  }
}
async function trim(c, max) { const k = await c.keys(); if (k.length > max) for (const x of k.slice(0, k.length - max)) c.delete(x); }
async function cacheFirst(r, name, max) {
  const c = await caches.open(name);
  const m = await c.match(r); if (m) return m;
  try { const res = await fetch(r); if (res && res.ok) { c.put(r, res.clone()); if (max) trim(c, max); } return res; }
  catch (e) { return new Response("", { status: 504 }); }
}
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin) return e.respondWith(netFirst(r));
  if (u.hostname.endsWith("tile.openstreetmap.org")) return e.respondWith(cacheFirst(r, TILES, 500));
  if ((u.hostname === "www.gstatic.com" && u.pathname.startsWith("/firebasejs/")) || u.hostname === "unpkg.com") return e.respondWith(cacheFirst(r, RT, 0));
});


// ══════ Neoferme notifications pro : push appli fermée, vibration par type, urgence, ne pas déranger ══════
var _NPV = { message:[120,60,120], ami:[100,50,100,50,200], paiement:[80,40,80,40,240], alert:[300,100,300,100,300,100,500], 'default':[200,100,200] };
function _nprType(t) {
  t = String(t || '').toLowerCase();
  if (/urgent|alerte|alert/.test(t)) return 'alert';
  if (/paiement|payment|abonnement/.test(t)) return 'paiement';
  if (/message|chat/.test(t)) return 'message';
  if (/like|aim[eé]|ami|invit/.test(t)) return 'ami';
  return 'default';
}
function _nprShow(title, options, type) {
  return caches.open('neoferme-notif-settings')
    .then(function (c) { return c.match(self.registration.scope + '__notif_settings__'); })
    .then(function (r) { return r ? r.json() : {}; })
    .catch(function () { return {}; })
    .then(function (s) {
      s = s || {};
      var urgent = (type === 'alert');
      options.vibrate = _NPV[type] || _NPV['default'];
      if (s.vibration === false) delete options.vibrate;
      if (urgent) options.requireInteraction = true;
      var d = s.dnd;
      if (d && d.on && !urgent) {
        var t = new Date(), n = t.getHours() * 60 + t.getMinutes();
        var f = function (h) { var p = String(h || '0:0').split(':'); return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0); };
        var a = f(d.from), b = f(d.to);
        if (a <= b ? (n >= a && n < b) : (n >= a || n < b)) { options.silent = true; delete options.vibrate; }
      }
      return self.registration.showNotification(title, options);
    });
}
self.addEventListener('push', function (event) {
  var p = {};
  try { p = event.data ? event.data.json() : {}; } catch (e) { p = { notification: { title: 'Neoferme', body: event.data ? event.data.text() : '' } }; }
  var n = p.notification || {}, d = p.data || {};
  var title = n.title || d.title || d.titre || p.title || 'Neoferme';
  var body = n.body || d.body || d.message || p.body || '';
  var url = d.url || d.link || (p.fcmOptions && p.fcmOptions.link) || './';
  var type = _nprType((d.type || d.tag || '') + ' ' + title + ' ' + body);
  var options = { body: body, tag: d.tag || ('neoferme-' + type), renotify: true, data: { url: url }, actions: [{ action: 'open', title: '👀 Voir' }, { action: 'dismiss', title: '✕ Ignorer' }] };
  var ico = n.icon || d.icon || 'assets/icone-192.png';
  if (ico) { options.icon = ico; options.badge = ico; }
  event.waitUntil(_nprShow(title, options, type));
});
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  if (event.action === 'dismiss') return;
  var url = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope).href;
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ('focus' in list[i]) { list[i].focus(); if ('navigate' in list[i]) list[i].navigate(url); return; }
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
