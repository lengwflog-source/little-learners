// Dragon's Booster Camp: điểm thi đua của học sinh (rồng lớn dần theo điểm). Dữ liệu trong store "camp".
import { getStore } from "@netlify/blobs";
const S = () => getStore({ name: "camp", consistency: "strong" });
export const DEF = {
  crit: [
    { id: "c1", t: "Phát biểu", p: 1 }, { id: "c2", t: "Làm bài tập đầy đủ", p: 2 }, { id: "c3", t: "Nói tiếng Anh cả buổi", p: 3 },
    { id: "c4", t: "Giúp bạn", p: 2 }, { id: "c5", t: "Nói tiếng Việt trong giờ", p: -1 }, { id: "c6", t: "Quên bài", p: -2 },
  ],
  levels: [0, 30, 60, 90, 120],
  rewards: [{ id: "r1", t: "Sticker rồng", pts: 30 }, { id: "r2", t: "Miễn 1 bài tập", pts: 60 }, { id: "r3", t: "Quà bất ngờ", pts: 100 }],
  auto: { assign: 5, task: 3 },
  season: 1, since: 0, last: [],
};
export async function getCfg() {
  const c = (await S().get("cfg", { type: "json" })) || {};
  return { ...DEF, ...c, auto: { ...DEF.auto, ...(c.auto || {}) } };
}
export const saveCfg = (c) => S().setJSON("cfg", c);
const key = (u) => "u:" + u;
export async function getLedger(u) { return (await S().get(key(u), { type: "json" })) || { pts: 0, log: [], auto: {} }; }
// Cộng/trừ điểm. autoKey: mỗi mục tự động chỉ được cộng một lần.
export async function addPts(u, delta, why, by, autoKey) {
  const L = await getLedger(u);
  if (autoKey) { if (L.auto[autoKey]) return null; L.auto[autoKey] = 1; }
  delta = Math.round(Number(delta) || 0);
  if (!delta && !autoKey) return L;
  L.pts = Math.max(0, (L.pts || 0) + delta);
  L.log = [{ t: Date.now(), d: delta, w: String(why || "").slice(0, 80), by: String(by || "").slice(0, 40) }, ...(L.log || [])].slice(0, 40);
  await S().setJSON(key(u), L);
  return L;
}
export async function allPts() {
  const { blobs } = await S().list({ prefix: "u:" });
  const out = {};
  await Promise.all(blobs.map(async (b) => { const v = await S().get(b.key, { type: "json" }); if (v) out[b.key.slice(2)] = v; }));
  return out;
}
export async function resetSeason(top) {
  const c = await getCfg();
  const { blobs } = await S().list({ prefix: "u:" });
  await Promise.all(blobs.map(async (b) => { const v = await S().get(b.key, { type: "json" }); if (v) { v.pts = 0; v.log = []; await S().setJSON(b.key, v); } }));
  c.last = top; c.season = (c.season || 1) + 1; c.since = Date.now();
  await saveCfg(c);
  return c;
}
const clampInt = (v, a, b) => Math.max(a, Math.min(b, Math.round(Number(v) || 0)));
const txt = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");
export function cleanCfg(b, old) {
  const c = { ...old };
  if (Array.isArray(b.crit)) c.crit = b.crit.slice(0, 20).map((x, i) => ({ id: txt(x && x.id, 12) || "c" + Date.now().toString(36) + i, t: txt(x && x.t, 40), p: clampInt(x && x.p, -20, 20) })).filter((x) => x.t && x.p);
  if (Array.isArray(b.levels) && b.levels.length === 5) {
    const l = b.levels.map((v) => clampInt(v, 0, 9999)); l[0] = 0;
    for (let i = 1; i < 5; i++) if (l[i] <= l[i - 1]) l[i] = l[i - 1] + 1;
    c.levels = l;
  }
  if (Array.isArray(b.rewards)) c.rewards = b.rewards.slice(0, 20).map((x, i) => ({ id: txt(x && x.id, 12) || "r" + Date.now().toString(36) + i, t: txt(x && x.t, 60), pts: clampInt(x && x.pts, 1, 9999) })).filter((x) => x.t);
  if (b.auto && typeof b.auto === "object") c.auto = { assign: clampInt(b.auto.assign, 0, 50), task: clampInt(b.auto.task, 0, 50) };
  return c;
}
