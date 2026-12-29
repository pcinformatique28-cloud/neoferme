const SITE = "https://pcinformatique28-cloud.github.io", PID = "systep-agri-track", ADMIN = "pcinformatique28@gmail.com";
const TE = new TextEncoder();
const b64 = a => btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const un = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const cat = (...a) => new Uint8Array(a.flatMap(x => [...new Uint8Array(x)]));
const reply = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "access-control-allow-origin": SITE, "access-control-allow-headers": "content-type" } });

const TYPES = {
  alerte: [/^alertes_maladie\/[\w-]+$/, "🚨 Alerte maladie", "Une alerte a été publiée."],
  forum: [/^forum\/[\w-]+$/, "💬 Forum", "Nouvelle publication."],
  commentaire: [/^forum\/[\w-]+\/comments\/[\w-]+$/, "💬 Forum", "Nouveau commentaire."],
  reseau: [/^profils\/[\w-]+$/, "🤝 Réseau", "Un nouveau profil a rejoint le réseau."],
  visite: [null, "👀 Visite", "Nouvelle visite sur Neoferme."]
};

async function init(db) {
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS subs(endpoint TEXT PRIMARY KEY, p256dh TEXT, auth TEXT, prefs TEXT, admin INTEGER, t INTEGER)"),
    db.prepare("CREATE TABLE IF NOT EXISTS vus(cle TEXT PRIMARY KEY, t INTEGER)"),
    db.prepare("CREATE TABLE IF NOT EXISTS conf(k TEXT PRIMARY KEY, v TEXT)")
  ]);
}

async function vapid(db) {
  let r = await db.prepare("SELECT v FROM conf WHERE k='vapid'").first();
  if (!r) {
    const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]);
    const v = JSON.stringify({ jwk: await crypto.subtle.exportKey("jwk", k.privateKey), pub: b64(await crypto.subtle.exportKey("raw", k.publicKey)) });
    await db.prepare("INSERT OR IGNORE INTO conf VALUES('vapid',?)").bind(v).run();
    r = await db.prepare("SELECT v FROM conf WHERE k='vapid'").first();
  }
  return JSON.parse(r.v);
}

async function isAdmin(token) {
  try {
    const [h, p, s] = token.split(".");
    const H = JSON.parse(new TextDecoder().decode(un(h))), P = JSON.parse(new TextDecoder().decode(un(p)));
    const { keys } = await (await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")).json();
    const key = await crypto.subtle.importKey("jwk", keys.find(k => k.kid === H.kid), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, un(s), TE.encode(h + "." + p));
    return ok && P.aud === PID && P.iss === "https://securetoken.google.com/" + PID && P.exp > Date.now() / 1000 && P.email === ADMIN && P.email_verified === true;
  } catch (e) { return false; }
}

async function hkdf(salt, ikm, info, n) {
  const k = await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, k, n * 8);
}

async function push(s, msg, V, key) {
  const ua = un(s.p256dh), EC = { name: "ECDH", namedCurve: "P-256" };
  const as = await crypto.subtle.generateKey(EC, true, ["deriveBits"]);
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", as.publicKey));
  const uk = await crypto.subtle.importKey("raw", ua, EC, false, []);
  const sh = await crypto.subtle.deriveBits({ name: "ECDH", public: uk }, as.privateKey, 256);
  const ikm = await hkdf(un(s.auth), sh, cat(TE.encode("WebPush: info\0"), ua, pub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await crypto.subtle.importKey("raw", await hkdf(salt, ikm, TE.encode("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const iv = await hkdf(salt, ikm, TE.encode("Content-Encoding: nonce\0"), 12);
  const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cek, cat(TE.encode(msg), [2]));
  const j = o => b64(TE.encode(JSON.stringify(o)));
  const unsigned = j({ typ: "JWT", alg: "ES256" }) + "." + j({ aud: new URL(s.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: "mailto:" + ADMIN });
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, TE.encode(unsigned));
  return fetch(s.endpoint, { method: "POST", headers: { TTL: "86400", Urgency: "high", "Content-Encoding": "aes128gcm", Authorization: `vapid t=${unsigned}.${b64(sig)}, k=${V.pub}` }, body: cat(salt, [0, 0, 16, 0, 65], pub, ct) });
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return reply({});
    const db = env.DB, path = new URL(req.url).pathname;
    await init(db);
    if (path === "/cle") return reply({ cle: (await vapid(db)).pub });
    if (req.method !== "POST" || req.headers.get("origin") !== SITE) return reply({ erreur: "refusé" }, 403);
    const b = await req.json().catch(() => ({}));

    if (path === "/abonner") {
      const s = b.sub || {};
      let host = "";
      try { const u = new URL(s.endpoint); if (u.protocol === "https:") host = u.hostname; } catch (e) {}
      if (!/(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/.test(host) || !s.keys) return reply({ erreur: "abonnement invalide" }, 400);
      const adm = b.token ? await isAdmin(b.token) : false;
      await db.prepare("INSERT OR REPLACE INTO subs VALUES(?,?,?,?,?,?)").bind(s.endpoint, s.keys.p256dh, s.keys.auth, JSON.stringify(b.prefs || {}), adm ? 1 : 0, Date.now()).run();
      return reply({ ok: true, admin: adm });
    }

    if (path === "/notifier") {
      const T = TYPES[b.type];
      if (!T) return reply({ erreur: "type" }, 400);
      let cle = "visite:" + Math.floor(Date.now() / 60000);
      if (T[0]) {
        if (!T[0].test(b.id || "")) return reply({ erreur: "id" }, 400);
        const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PID}/databases/(default)/documents/${b.id}`);
        if (!r.ok) return reply({ erreur: "introuvable" }, 404);
        const d = await r.json();
        const date = Date.parse(b.type === "alerte" ? d.updateTime : d.createTime);
        if (Date.now() - date > 600000 || d.fields?.hidden?.booleanValue) return reply({ ignore: true });
        cle = b.type + ":" + b.id;
      }
      const n = await db.prepare("INSERT OR IGNORE INTO vus VALUES(?,?)").bind(cle, Date.now()).run();
      if (!n.meta.changes) return reply({ ignore: true });
      const { results } = await db.prepare("SELECT * FROM subs" + (b.type === "visite" ? " WHERE admin=1" : "") + " ORDER BY t DESC").all();
      const cibles = results.filter(s => JSON.parse(s.prefs)[b.type] !== false).slice(0, 40);
      const V = await vapid(db);
      const key = await crypto.subtle.importKey("jwk", V.jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
      const msg = JSON.stringify({ data: { type: b.type, title: T[1], body: T[2], url: "./" } });
      let envoyes = 0;
      await Promise.all(cibles.map(async s => {
        try {
          const r = await push(s, msg, V, key);
          if (r.ok) envoyes++;
          if (r.status === 404 || r.status === 410) await db.prepare("DELETE FROM subs WHERE endpoint=?").bind(s.endpoint).run();
        } catch (e) {}
      }));
      return reply({ envoyes });
    }
    return reply({ erreur: "inconnu" }, 404);
  }
};
