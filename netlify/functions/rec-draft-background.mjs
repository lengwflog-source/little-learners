// Background function: AI viết bản nháp nhận xét cho bài ghi âm. Học viên KHÔNG thấy bản nháp; giáo viên nghe, sửa rồi mới gửi.
import { getStore } from "@netlify/blobs";
import { jobSig, recDraftFromText, transcribeAudio } from "../lib/ai.mjs";
import { fkey } from "../lib/rec.mjs";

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
  let out, sttText = "", sttErr = "";
  const words = (s) => (String(s || "").match(/[A-Za-z0-9'’-]+/g) || []).length;
  if (words(e.tr) < 2) {
    try {
      const FILES = getStore({ name: "recfiles", consistency: "strong" });
      const data = await FILES.get(fkey(who, key), { type: "arrayBuffer" });
      if (data) { const r = await transcribeAudio(Buffer.from(data), e.mime); sttText = r.text; sttErr = r.err; }
    } catch (err) { sttErr = "STT " + String(err.message || err).slice(0, 100); }
    if (words(sttText) >= 2) e.tr = sttText;
  }
  if (words(e.tr) < 2) out = { status: "error", at: Date.now(), err: sttErr === "NO_STT_KEY" ? "Máy học viên không ghi được chữ, và máy chủ chưa cài khóa chuyển giọng nói (GROQ_API_KEY hoặc OPENAI_API_KEY)." : sttErr ? "Không chuyển được giọng nói thành chữ (" + sttErr + ")." : "Không nghe ra chữ nào trong bản thu." };
  else try {
    let scheme = "";
    try { const su = await getStore({ name: "users", consistency: "strong" }).get(who, { type: "json" }); const g = Number(su && su.grade); scheme = g === 9 ? "ielts" : (g === 13 || g === 14) ? "toeic" : g === 3 ? "com" : ""; } catch {}
    out = { status: "done", at: Date.now(), ...(await recDraftFromText({ label: e.label, target: e.tgt, transcript: e.tr, secs: e.secs, scheme })) };
  }
  catch (err) { out = { status: "error", at: Date.now(), err: err.message === "NO_KEY" ? "Chưa cài khóa AI." : String(err.message).slice(0, 160) }; }
  const cur = (await META.get(who, { type: "json" })) || {};
  if (cur[key] && cur[key].t === t0) { if (words(cur[key].tr) < 2 && words(e.tr) >= 2) { cur[key].tr = e.tr; cur[key].trSrc = "server"; } cur[key].draft = out; await META.setJSON(who, cur); }
  return new Response("ok", { status: 200 });
};
