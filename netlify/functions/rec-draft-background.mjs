// Background function: AI viết bản nháp nhận xét cho bài ghi âm. Học viên KHÔNG thấy bản nháp; giáo viên nghe, sửa rồi mới gửi.
import { getStore } from "@netlify/blobs";
import { jobSig, recDraftFromText } from "../lib/ai.mjs";

export default async (req) => {
  let body = {};
  try { body = await req.json(); } catch {}
  const { who, key, sig } = body;
  if (!who || !key || !sig) return new Response("bad", { status: 400 });
  if (sig !== (await jobSig(who + "|rec|" + key))) return new Response("forbidden", { status: 403 });
  const META = getStore({ name: "recmeta", consistency: "strong" });
  const meta = (await META.get(who, { type: "json" })) || {};
  const e = meta[key];
  if (!e || !e.draft || e.draft.status !== "pending") return new Response("skip", { status: 200 });
  const t0 = e.t;
  let out;
  try { out = { status: "done", at: Date.now(), ...(await recDraftFromText({ label: e.label, target: e.tgt, transcript: e.tr, secs: e.secs })) }; }
  catch (err) { out = { status: "error", at: Date.now(), err: err.message === "NO_KEY" ? "Chưa cài khóa AI." : String(err.message).slice(0, 160) }; }
  const cur = (await META.get(who, { type: "json" })) || {};
  if (cur[key] && cur[key].t === t0) { cur[key].draft = out; await META.setJSON(who, cur); }
  return new Response("ok", { status: 200 });
};
