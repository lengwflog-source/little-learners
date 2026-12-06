// Thông báo đẩy (Web Push) không cần thư viện ngoài. Nội dung thông báo được lấy qua /api/push/inbox/<hash>.
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

const S = () => getStore({ name: "push", consistency: "strong" });
const b64u = (b) => Buffer.from(b).toString("base64url");
export const epHash = (ep) => crypto.createHash("sha256").update(String(ep)).digest("hex").slice(0, 40);

async function vapid() {
  const st = S();
  let k = await st.get("vapid", { type: "json" });
  if (!k) {
    const { privateKey, publicKey } = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
    const jp = privateKey.export({ format: "jwk" }), pj = publicKey.export({ format: "jwk" });
    k = { d: jp.d, x: pj.x, y: pj.y };
    await st.setJSON("vapid", k);
  }
  k.pub = b64u(Buffer.concat([Buffer.from([4]), Buffer.from(k.x, "base64url"), Buffer.from(k.y, "base64url")]));
  return k;
}
export async function vapidPublic() { return (await vapid()).pub; }

function jwtFor(k, aud) {
  const h = b64u(JSON.stringify({ typ: "JWT", alg: "ES256" }));
  const p = b64u(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "mailto:admin@mrlongenglish.netlify.app" }));
  const key = crypto.createPrivateKey({ key: { kty: "EC", crv: "P-256", d: k.d, x: k.x, y: k.y }, format: "jwk" });
  const sig = crypto.sign("sha256", Buffer.from(h + "." + p), { key, dsaEncoding: "ieee-p1363" });
  return h + "." + p + "." + b64u(sig);
}

const okSub = (s) => s && typeof s.endpoint === "string" && /^https:\/\//.test(s.endpoint) && s.endpoint.length < 600;

export async function subscribe(username, sub, role) {
  if (!okSub(sub)) throw new Error("Thiết bị không hợp lệ.");
  const st = S(), h = epHash(sub.endpoint);
  const prev = await st.get("h:" + h, { type: "json" });
  if (prev && prev.u && prev.u !== username) {
    const pd = await st.get("u:" + prev.u, { type: "json" });
    if (pd) { pd.subs = (pd.subs || []).filter((x) => x.h !== h); await st.setJSON("u:" + prev.u, pd); }
  }
  const doc = (await st.get("u:" + username, { type: "json" })) || { subs: [] };
  doc.subs = [...doc.subs.filter((x) => x.h !== h), { h, sub: { endpoint: sub.endpoint }, t: Date.now() }].slice(-6);
  await st.setJSON("u:" + username, doc);
  await st.setJSON("h:" + h, { u: username, msgs: [] });
  return h;
}
export async function unsubscribe(username, endpoint) {
  const st = S(), h = epHash(endpoint);
  const doc = (await st.get("u:" + username, { type: "json" })) || { subs: [] };
  doc.subs = doc.subs.filter((x) => x.h !== h);
  await st.setJSON("u:" + username, doc);
  await st.delete("h:" + h);
}
export async function hasSub(username) {
  const doc = await S().get("u:" + username, { type: "json" });
  return !!(doc && doc.subs && doc.subs.length);
}
export async function inbox(h) {
  if (!/^[a-f0-9]{40}$/.test(h)) return [];
  const st = S(), d = await st.get("h:" + h, { type: "json" });
  if (!d) return [];
  const msgs = (d.msgs || []).filter((m) => Date.now() - m.t < 24 * 3600 * 1000);
  if (d.msgs && d.msgs.length) { d.msgs = []; await st.setJSON("h:" + h, d); }
  return msgs;
}

async function sendOne(st, k, username, s, payload) {
  const h = s.h, ep = s.sub.endpoint;
  const d = (await st.get("h:" + h, { type: "json" })) || { u: username, msgs: [] };
  d.msgs = [...(d.msgs || []), { t: Date.now(), ...payload }].slice(-5);
  await st.setJSON("h:" + h, d);
  const aud = new URL(ep).origin;
  const r = await fetch(ep, { method: "POST", headers: { Authorization: "vapid t=" + jwtFor(k, aud) + ", k=" + k.pub, TTL: "86400", Urgency: "high" } });
  let text = ""; if (!r.ok) { try { text = (await r.text()).slice(0, 200); } catch {} console.error("push fail", r.status, text); }
  return { code: r.status, text };
}

/** Gửi thông báo cho danh sách tên đăng nhập. Không bao giờ ném lỗi. Trả về kết quả từng thiết bị. */
export async function pushTo(usernames, payload) {
  const out = [];
  try {
    const names = [...new Set((usernames || []).filter(Boolean))];
    if (!names.length) return out;
    const st = S(), k = await vapid();
    await Promise.all(names.map(async (u) => {
      const doc = await st.get("u:" + u, { type: "json" });
      if (!doc || !doc.subs || !doc.subs.length) return;
      const dead = [];
      await Promise.all(doc.subs.map(async (s) => {
        try {
          const r = await sendOne(st, k, u, s, payload);
          out.push({ u, code: r.code, text: r.text });
          if (r.code === 404 || r.code === 410) dead.push(s.h);
        } catch (e) { out.push({ u, code: 0, text: String(e && e.message || e).slice(0, 160) }); }
      }));
      if (dead.length) { doc.subs = doc.subs.filter((x) => !dead.includes(x.h)); await st.setJSON("u:" + u, doc); }
    }));
  } catch (e) { console.error("push", e && e.message); out.push({ u: "", code: 0, text: String(e && e.message || e).slice(0, 160) }); }
  return out;
}
