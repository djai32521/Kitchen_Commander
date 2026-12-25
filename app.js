/* 키친 커맨더 — 글이나 카드로 도구 100개의 순서를 지시하는 명령 퍼즐
 * Gemini 역할(선택): ① 자유로운 글 지시 → 함수 호출(use_tool)로 해석 ② 분위기 → 새 손님 주문 생성(구조화 출력, 규칙 시뮬레이터로 검증) */
import { $, $$, DEMO, S, API, initCore, t, esc, applyI18n, setupChrome, toast, gemini, langName, tone, noise, store } from "./core.js";
import { TOOLS, TOOL, FAMS, toolSvg } from "./tools.js";
import { ING, ORDERS, apply, simulate, goalOf, best, budget, judge, legal, cost, parse, start } from "./logic.js";

initCore("kitchen");
const ko = () => S.lang === "ko", iname = (i) => (ko() ? ING[i].ko : ING[i].en), tname = (x) => (ko() ? TOOL[x].ko : TOOL[x].en), fname = (f) => (ko() ? FAMS[f].ko : FAMS[f].en), fdone = (f) => (ko() ? FAMS[f].done : FAMS[f].doneEn);
const josa = (s) => s.replace(/(.)(은\(는\)|\(은\)는|이\(가\))/g, (_, c, j) => { const u = c.charCodeAt(0) - 0xac00, b = u >= 0 && u < 11172 && u % 28; return c + (j[0] === "이" ? (b ? "이" : "가") : b ? "은" : "는"); });
const msgOf = (set, code, v = {}) => josa(t(set)[code].replace(/\{(\w)\}/g, (_, k) => v[k] ?? ""));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const G = { o: null, idx: -1, cmds: [], pat: 4, runs: 0, sel: new Set(), tab: "rec", busy: false, fast: false, newTools: [], token: 0 };
const rec = () => store.get("rec", {}), book = () => new Set(store.get("book", []));

/* ---------- 메뉴 ---------- */
const nextIdx = () => { const r = rec(); let i = 0; while (i < 15 && r[ORDERS[i].id] !== undefined) i++; return i; };
const starStr = (n) => "★".repeat(n) + "☆".repeat(3 - n), sumStars = (a, b) => ORDERS.slice(a, b).reduce((s, o) => s + (rec()[o.id] || 0), 0);
function menu() {
  G.token++; G.busy = false; $("#game").hidden = true; $("#result").hidden = true; $("#menu").hidden = false; const n = nextIdx(), r = rec();
  $("#startBtn").textContent = t(n === 0 ? "startNew" : n < 15 ? "startCont" : "startAgain");
  $("#parade").innerHTML = ["peeler", "pressure", "whisk", "chef", "torch", "plate"].map((x) => toolSvg(x)).join("");
  $("#days").innerHTML = [0, 1, 2].map((d) => `<div class="day"><h3>${t("days")[d]}<small>${t("daysD")[d]}</small></h3>${ORDERS.slice(d * 5, d * 5 + 5).map((o, k) => { const i = d * 5 + k, lock = i > n; return `<button data-i="${i}" ${lock ? `disabled title="${t("lock")}"` : ""}><i>${lock ? "🔒" : o.who}</i>${ko() ? o.ko : o.en}<em>${lock ? "" : starStr(r[o.id] || 0)}</em></button>`; }).join("")}</div>`).join("");
  $$("#days button").forEach((b) => (b.onclick = () => open(ORDERS[+b.dataset.i], +b.dataset.i)));
  const bk = book(); $("#bookN").textContent = t("bookN", { n: bk.size }); $("#book").innerHTML = TOOLS.map((x) => `<div class="${bk.has(x.id) ? "yes" : "no"}" title="${fname(x.fam)}">${toolSvg(x.id)}${tname(x.id)}</div>`).join("");
}
$("#startBtn").onclick = () => { const n = nextIdx() % 15; open(ORDERS[n], n); }; $("#homeBtn").onclick = () => { menu(); scrollTo(0, 0); };

/* ---------- 주문 열기 ---------- */
function open(o, idx) {
  Object.assign(G, { o, idx, cmds: [], pat: 4, runs: 0, tab: "rec", busy: false, newTools: [], goal: goalOf(o), budget: budget(o), fams: new Set(o.steps.map((s) => s[0])), order: hashSort(Object.keys(FAMS).filter((f) => o.steps.some((s) => s[0] === f)), o.id) }); G.token++;
  G.sel = new Set(o.ings.length === 1 ? o.ings : []); $("#menu").hidden = true; $("#result").hidden = true; $("#game").hidden = false; $("#say").value = ""; how(); drawAll(); scrollTo(0, 0); say("");
}
const hashSort = (a, seed) => [...a].sort((x, y) => hsh(x + seed) - hsh(y + seed)), hsh = (s) => [...s].reduce((h, c) => (h * 33 + c.charCodeAt(0)) >>> 0, 7);
function how(text, bad) { const e = $("#how"); e.textContent = text || t(DEMO ? "howDemo" : S.key ? "howAI" : "howRule"); e.classList.toggle("bad", !!bad); }
function say(text, bad) { $("#msg").innerHTML = text ? `<span>${esc(text)}</span>` : ""; $("#msg").classList.toggle("bad", !!bad); }

// 지시가 모두 된다고 치고 묶음과 시간을 어림(사고 여부는 미리 알려 주지 않음)
function project() {
  let gs = start(G.o.ings), time = 0;
  for (const c of G.cmds) { const f = TOOL[c.tool].fam, hit = gs.filter((g) => g.ings.some((i) => c.targets.includes(i))); time += cost(c.tool, Math.max(1, hit.length)); if ((f === "mix" || f === "plate") && hit.length > 1) gs = [...gs.filter((g) => !hit.includes(g)), { ings: hit.flatMap((g) => g.ings) }]; }
  return { gs, time };
}
function drawSlip() {
  const o = G.o, day = G.idx >= 0 ? t("days")[Math.floor(G.idx / 5)] + ` ${(G.idx % 5) + 1}/5` : t("aiOrder"), seq = G.idx >= 0 && G.idx < 5;
  $("#slip").innerHTML = `<div class="who"><span>${esc(o.who)}</span><div><small>${day}</small><h2>${esc(ko() ? o.ko : o.en)}</h2></div></div><q>${esc(ko() ? o.sayKo : o.sayEn)}</q>${o.rule.includes("e") ? `<b class="rule">⚡ ${t("ruleE")}</b>` : ""}${o.rule.includes("n") ? `<b class="rule">🔔 ${t("ruleN")}</b>` : ""}
  <div class="pat">${t("patience")} ${[0, 1, 2, 3].map((i) => `<i class="${i < G.pat ? "" : "off"}"></i>`).join("")}</div>
  <div class="chk ${seq ? "seq" : ""}"><small>${t(seq ? "ordered" : "mixed")}</small>${G.goal.rows.map((r) => `<div><b>${r.ings.map((i) => ING[i].e + (r.ings.length < 3 ? " " + iname(i) : "")).join(" + ")}</b>${(seq ? r.acts : hashSort(r.acts, o.id)).map((a) => `<span>${fdone(a)}</span>`).join("")}</div>`).join("")}</div><p class="tip">${t("once")} ${t("goal3")}</p>`;
}
function foodView(g, i) {
  const has = (...a) => a.some((x) => g.log.includes(x)), one = g.ings.length === 1, c = ["it"]; let f;
  if (g.parts) f = g.parts.flatMap((x) => x.ings);
  else if (one) { const n = has("mince", "grate") ? 5 : has("slice", "dice") ? 3 : 1; if (n > 1) c.push(n > 3 ? "fine" : "cut"); f = Array(n).fill(g.ings[0]); } else f = g.ings;
  if (!one) c.push("bowl"); if (has("roll") && !has("plate")) c.push("bowl", "flat"); if (has("plate")) c.push("bowl", "plate");
  if (has("fry", "deepfry", "bake", "grill", "torch")) c.push("brown"); if (has("mash", "blend") && one) c.push("mush"); const h = g.log.findLastIndex((x) => ["boil", "steam", "fry", "deepfry", "bake", "grill"].includes(x)), cd = g.log.lastIndexOf("chill"); if (h > cd) c.push("hot"); else if (cd >= 0) c.push("cold");
  const egg = (x) => (x === "egg" && g.hist.egg.includes("crack") ? "🍳" : ING[x].e);
  return `<div class="${c.join(" ")}" data-k="${g.ings.join("+")}"><div class="food">${f.map((x) => `<span>${egg(x)}</span>`).join("")}</div><p>${g.log.length ? fdone(g.log.at(-1)) : iname(g.ings[0])}</p></div>`;
}
const drawBoard = (gs) => { $("#board").dataset.n = gs.length; $("#board").innerHTML = gs.map(foodView).join(""); };
function drawTape(state = {}) {
  $("#tape").innerHTML = G.cmds.length ? G.cmds.map((c, i) => `<li class="${state.i === i ? state.cls : i < (state.i ?? -1) ? "done" : ""}">${toolSvg(c.tool, state.i === i && state.cls === "err" ? "sad" : "")}<span>${tname(c.tool)}</span><small>${c.targets.map((x) => ING[x].e).join("")}</small><button class="x" data-x="${i}" aria-label="remove">✕</button>${i ? `<button class="l" data-l="${i}" aria-label="move left">◀</button>` : ""}</li>`).join("") : `<li class="none">${t("emptyTape")}</li>`;
  $$("#tape [data-x]").forEach((b) => (b.onclick = () => { if (G.busy) return; G.cmds.splice(+b.dataset.x, 1); drawPlan(); })); $$("#tape [data-l]").forEach((b) => (b.onclick = () => { if (G.busy) return; const i = +b.dataset.l; [G.cmds[i - 1], G.cmds[i]] = [G.cmds[i], G.cmds[i - 1]]; drawPlan(); }));
  $("#tape li.now, #tape li.err")?.scrollIntoView({ block: "nearest", inline: "center" });
}
function drawPlan() {
  drawTape(); const { gs, time } = project(), e = $("#est"); e.textContent = t("est", { a: time, b: G.budget }); e.className = time > G.budget ? "over" : "";
  $("#ings").innerHTML = gs.map((g) => { const on = g.ings.some((i) => G.sel.has(i)); return `<button aria-pressed="${on}" data-g="${g.ings.join()}">${g.ings.map((i) => ING[i].e).join("")} ${g.ings.length < 3 ? g.ings.map(iname).join("+") : ""}</button>`; }).join("");
  $$("#ings button").forEach((b) => (b.onclick = () => { const a = b.dataset.g.split(","), on = a.some((i) => G.sel.has(i)); a.forEach((i) => (on ? G.sel.delete(i) : G.sel.add(i))); drawPlan(); tone([[on ? 380 : 520, 0.04]]); }));
  $("#tabs").innerHTML = [["rec", t("rec")], ...Object.keys(FAMS).map((f) => [f, fname(f)])].map(([k, n]) => `<button aria-selected="${G.tab === k}" data-t="${k}">${n}</button>`).join(""); $$("#tabs button").forEach((b) => (b.onclick = () => { G.tab = b.dataset.t; const x = $("#tabs").scrollLeft; drawPlan(); $("#tabs").scrollLeft = x; }));
  const used = new Set(G.cmds.map((c) => c.tool)), list = G.tab === "rec" ? G.order.flatMap((f) => FAMS[f].tools) : FAMS[G.tab].tools;
  $("#cards").innerHTML = list.map((x) => `<button data-c="${x.id}" class="${used.has(x.id) ? "used" : legal(x.id, G.o.rule) ? "" : "ban"}">${toolSvg(x.id)}${tname(x.id)}<small>${fname(x.fam)} · ${t("sec", { n: x.time })}</small></button>`).join("");
  $$("#cards button").forEach((b) => (b.onclick = () => card(b.dataset.c)));
  $("#hint").textContent = t("hint");
}
const drawAll = () => { drawSlip(); drawBoard(start(G.o.ings)); drawPlan(); };
function card(id) {
  if (G.busy) return; const T = TOOL[id], used = G.cmds.some((c) => c.tool === id), code = used ? "used" : !legal(id, G.o.rule) ? (T.e && G.o.rule.includes("e") ? "power" : "noise") : "";
  if (code) { noise(0.08, 0.15, 400); return toast(msgOf("P", code, { t: tname(id) })); }
  if (!G.sel.size) { if (T.fam === "plate") G.o.ings.forEach((i) => G.sel.add(i)); else { noise(0.08, 0.15, 400); return toast(t("pickIng")); } }
  G.cmds.push({ tool: id, targets: G.o.ings.filter((i) => G.sel.has(i)) }); tone([[520, 0.05], [700, 0.06]]); if (G.o.ings.length > 1 && T.fam !== "mix") {} drawPlan(); $("#tape").scrollLeft = 1e5;
}

/* ---------- 글 지시 ---------- */
$("#sayForm").onsubmit = async (e) => {
  e.preventDefault(); const text = $("#say").value.trim(); if (!text || G.busy) return; const tok = G.token;
  const ctx = { ings: G.o.ings, rule: G.o.rule, used: new Set(G.cmds.map((c) => c.tool)), goalFams: G.fams, last: G.cmds.at(-1)?.targets };
  let r, note = "";
  if (S.key && !DEMO) { how(t("thinking")); $("#sayBtn").disabled = true; try { r = await askGemini(text, ctx); } catch (err) { console.info("gemini", err.message); note = t("aiFall") + ". "; } $("#sayBtn").disabled = false; if (tok !== G.token) return; }
  r ??= parse(text, ctx); G.cmds.push(...r.cmds); drawPlan(); $("#tape").scrollLeft = 1e5;
  const er = r.errs.map((x) => x.text || msgOf("P", x.code, { t: x.tool && tname(x.tool), a: x.act && fname(x.act), i: x.ing && iname(x.ing) }));
  how(note + [r.cmds.length ? t("added", { n: r.cmds.length }) : "", ...er].filter(Boolean).join(" · "), er.length); if (r.cmds.length) { tone([[520, 0.05], [660, 0.05], [780, 0.07]]); if (!er.length) $("#say").value = ""; } else noise(0.1, 0.15, 400);
};
/** Gemini 함수 호출: use_tool 을 순서대로 여러 번 부르게 하고, 결과를 게임 규칙으로 다시 검사 */
async function askGemini(text, ctx) {
  const decl = [{ name: "use_tool", description: "Queue one kitchen tool action. Call once per step, in cooking order.", parameters: { type: "OBJECT", required: ["tool", "targets"], properties: { tool: { type: "STRING", description: "tool id from the list" }, targets: { type: "ARRAY", items: { type: "STRING", enum: ctx.ings } } } } }, { name: "ask_back", description: "Use when the command cannot be understood.", parameters: { type: "OBJECT", required: ["question"], properties: { question: { type: "STRING" } } } }];
  const list = TOOLS.filter((x) => !ctx.used.has(x.id)).map((x) => `${x.id}=${x.ko}/${x.en} [${x.fam}]${x.e ? " electric" : ""}${x.n ? " noisy" : ""}`).join("; ");
  const sys = `You translate a head chef's command into tool calls. Do exactly what was said, never add missing steps or fix the order. Use the named tool; if none is named choose one whose [action] matches${ctx.rule.includes("e") ? ", not electric" : ""}${ctx.rule.includes("n") ? ", not noisy" : ""}. Each tool only once. Ingredients: ${ctx.ings.map((i) => `${i}=${ING[i].ko}`).join(", ")}. After mixing, the mixture is all its ingredients. Last touched: ${ctx.last?.join() || "none"}. Tools: ${list}`;
  const r = await fetch(API + encodeURIComponent(S.model) + ":generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": S.key }, body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text }] }], tools: [{ functionDeclarations: decl }], toolConfig: { functionCallingConfig: { mode: "ANY" } }, generationConfig: { temperature: 0.1 } }) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || r.statusText);
  const cmds = [], errs = [], used = new Set(ctx.used);
  for (const p of j.candidates?.[0]?.content?.parts || []) { const c = p.functionCall; if (!c) continue; if (c.name === "ask_back") { errs.push({ text: String(c.args?.question || "").slice(0, 160) }); continue; } const id = c.args?.tool, tg = [...new Set(c.args?.targets || [])].filter((x) => ctx.ings.includes(x)); if (!TOOL[id] || !tg.length) continue; if (used.has(id)) { errs.push({ code: "used", tool: id }); continue; } if (!legal(id, ctx.rule)) { errs.push({ code: TOOL[id].e && ctx.rule.includes("e") ? "power" : "noise", tool: id }); continue; } used.add(id); cmds.push({ tool: id, targets: tg }); }
  if (!cmds.length && !errs.length) throw new Error("no function call"); return { cmds, errs };
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (SR) { const m = $("#mic"); m.hidden = false; m.onclick = () => { try { const r = new SR(); r.lang = ko() ? "ko-KR" : "en-US"; r.onresult = (e) => { $("#say").value = e.results[0][0].transcript; }; r.onend = () => m.classList.remove("primary"); r.onerror = r.onend; m.classList.add("primary"); r.start(); } catch { m.classList.remove("primary"); } }; }

/* ---------- 실행 ---------- */
const SND = { heat: () => noise(0.4, 0.14, 3200), cut: () => { noise(0.05, 0.2, 1800); setTimeout(() => noise(0.05, 0.2, 1800), 110); setTimeout(() => noise(0.05, 0.2, 1800), 220); }, soft: () => tone([[300, 0.08], [360, 0.08]], "sine", 0.14) };
$("#fast").onclick = () => { G.fast = !G.fast; $("#fast").classList.toggle("primary", G.fast); };
$("#clear").onclick = () => { if (!G.busy) { G.cmds = []; drawPlan(); drawBoard(start(G.o.ings)); say(""); } };
$("#go").onclick = async () => {
  if (G.busy) return; if (!G.cmds.length) return toast(t("noTape")); const tok = G.token, live = () => tok === G.token; G.busy = true; G.runs++; $("#go").disabled = true; $("#fast").hidden = false; const sim = simulate(G.o.ings, G.cmds), ac = $("#actor"); drawBoard(start(G.o.ings)); say(""); $("#stage").scrollIntoView({ block: "nearest", behavior: "smooth" });
  const D = (ms) => wait(G.fast ? ms / 3 : ms);
  for (let i = 0; i < sim.trace.length; i++) {
    const s = sim.trace[i], T = TOOL[s.cmd.tool]; drawTape({ i, cls: s.err ? "err" : "now" });
    const el = $$("#board .it").filter((x) => x.dataset.k.split("+").some((k) => s.cmd.targets.includes(k))), sr = $("#stage").getBoundingClientRect(), mid = el.length ? el.reduce((a, x) => { const r = x.getBoundingClientRect(); return a + r.x + r.width / 2; }, 0) / el.length - sr.x : sr.width / 2;
    ac.style.left = Math.max(60, Math.min(sr.width - 60, mid)) + "px"; ac.innerHTML = toolSvg(T.id) + `<b>${tname(T.id)}</b>`; const v = G.fast ? 3 : 1;
    ac.animate([{ transform: "translateX(260px) rotate(20deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260 / v, fill: "forwards", easing: "ease-out" }); await D(300); if (!live()) return;
    ac.animate([{ transform: "none" }, { transform: "translateY(34px) rotate(-9deg)" }, { transform: "none" }, { transform: "translateY(34px) rotate(9deg)" }, { transform: "none" }], { duration: 480 / v, fill: "forwards" }); el.forEach((x) => x.classList.add("shake"));
    (["boil", "steam", "fry", "deepfry", "bake", "grill", "torch"].includes(T.fam) ? SND.heat : ["slice", "dice", "mince", "grate", "peel", "crack"].includes(T.fam) ? SND.cut : SND.soft)(); await D(480); if (!live()) return;
    if (s.err) { ac.innerHTML = toolSvg(T.id, "sad") + `<b>${tname(T.id)}</b>`; break; }
    drawBoard(s.groups); await D(260); if (!live()) return; ac.animate([{ opacity: 1 }, { opacity: 0, transform: "translateX(-200px)" }], { duration: 160 / v, fill: "forwards" }); await D(130); if (!live()) return;
  }
  const bk = book(); for (const s of sim.trace) if (!s.err && !bk.has(s.cmd.tool)) { bk.add(s.cmd.tool); G.newTools.push(s.cmd.tool); } store.set("book", [...bk]);
  G.busy = false; $("#go").disabled = false; $("#fast").hidden = true;
  const j = sim.err ? null : judge(G.o, sim);
  if (j?.ok) return served(sim, j);
  G.pat--; drawSlip(); tone([[220, 0.16], [165, 0.28]], "sawtooth", 0.12); say(sim.err ? `${t("accident")}: ${msgOf("X", sim.err)}` : msgOf("J", j.why, { i: j.ing && iname(j.ing), a: j.act && fname(j.act) }), true);
  if (G.pat <= 0) { await wait(1300); if (live()) lost(); }
};
$("#hint").onclick = () => {
  if (G.busy) return; if (G.pat <= 1) return toast(t("hintNo")); const b = best(G.o); let k = 0; const ok = []; // 맞는 앞부분은 두고 다음 한 수를 채움
  for (const c of G.cmds) { const w = G.o.steps[k]; if (w && TOOL[c.tool].fam === w[0] && w[1].some((i) => c.targets.includes(i))) { ok.push(c); k++; } else break; }
  if (k >= b.length) return; const used = new Set(ok.map((c) => c.tool)), T = FAMS[G.o.steps[k][0]].tools.filter((x) => legal(x.id, G.o.rule) && !used.has(x.id)).sort((x, y) => x.time - y.time)[0];
  G.cmds = [...ok, { tool: T.id, targets: [...G.o.steps[k][1]] }]; G.pat--; G.runs++; drawSlip(); drawPlan(); $("#tape").scrollLeft = 1e5; tone([[700, 0.08], [880, 0.12]]);
};

/* ---------- 결과 ---------- */
function panel(html, btns) { const r = $("#result"); btns = btns.filter((b, i) => btns.findIndex((x) => x[0] === b[0]) === i); r.innerHTML = `<div>${html}<div class="row">${btns.map((b, i) => `<button class="${i ? "" : "primary"}">${b[0]}</button>`).join("")}</div></div>`; r.hidden = false; $$(".row button", r).forEach((b, i) => (b.onclick = btns[i][1])); $("button", r).focus({ preventScroll: true }); }
function after() { const i = G.idx; if (i < 0) return [t("menu"), menu]; if (i % 5 === 4) return [t("next"), () => dayEnd(Math.floor(i / 5))]; return [t("next"), () => open(ORDERS[i + 1], i + 1)]; }
function save(n) { if (G.idx < 0) return; const r = rec(); r[G.o.id] = Math.max(r[G.o.id] ?? 0, n); store.set("rec", r); }
function served(sim, j) {
  const n = 1 + (j.extra === 0 && sim.time <= G.budget ? 1 : 0) + (G.runs <= 2 ? 1 : 0); save(n); tone([[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.3]]);
  panel(`<h2>${t("served")}</h2><div class="st">${starStr(n)}</div><p>${t("stars")[n]}</p><dl><dt>${t("rTime")}</dt><dd>${sim.time} / ${t("sec", { n: G.budget })}</dd><dt>${t("rExtra")}</dt><dd>${j.extra}</dd><dt>${t("rRuns")}</dt><dd>${G.runs}</dd></dl>${G.newTools.length ? `<small>${t("rNew")}</small><div class="got">${G.newTools.map((x) => toolSvg(x)).join("")}</div>` : ""}`, [after(), [t("again"), () => open(G.o, G.idx)], [t("menu"), menu]]);
}
function lost() { save(0); panel(`<h2>${t("lost")}</h2><div class="st">☆☆☆</div><p>${t("stars")[0]}</p>`, [[t("again"), () => open(G.o, G.idx)], after(), [t("menu"), menu]]); }
function dayEnd(d) {
  const a = sumStars(d * 5, d * 5 + 5), all = sumStars(0, 15), end = d === 2; tone([[392, 0.12], [523, 0.12], [659, 0.12], [784, 0.3]]);
  panel(`<h2>${end ? t("allEnd") : t("dayEnd", { d: t("days")[d] })}</h2>${end ? `<div class="st">${t("rank")[all >= 40 ? 3 : all >= 30 ? 2 : all >= 18 ? 1 : 0]}</div>` : ""}<p><b>${t("dayStars", { a })}</b></p><p>${t("total", { a: all })} · ${t("bookN", { n: book().size })}</p>`, [end ? [t("restart"), () => open(ORDERS[0], 0)] : [t("nextDay"), () => open(ORDERS[d * 5 + 5], d * 5 + 5)], [t("menu"), menu]]); $(".result .st")?.style.setProperty("font-size", "34px"); $(".result .st")?.style.setProperty("letter-spacing", "0");
}

/* ---------- AI 손님 ---------- */
$("#aiForm").onsubmit = async (e) => {
  e.preventDefault(); if (!DEMO && !S.key) { toast(t("needKey")); return $("#keyBtn").click(); } const b = $("#genBtn"), th = $("#themeIn").value.trim() || t("themePh"); b.disabled = true; b.textContent = t("genIng");
  try {
    let o; if (DEMO) { const d = t("demoOrder"); o = { who: "🧗", ko: d.ko, en: d.ko, sayKo: d.say, sayEn: d.say, ings: d.ings, rule: d.rule, steps: d.steps }; }
    else {
      const schema = { type: "OBJECT", required: ["emoji", "dish", "request", "blackout", "quiet", "ingredients", "steps"], properties: { emoji: { type: "STRING" }, dish: { type: "STRING" }, request: { type: "STRING" }, blackout: { type: "BOOLEAN" }, quiet: { type: "BOOLEAN" }, ingredients: { type: "ARRAY", items: { type: "STRING", enum: Object.keys(ING) } }, steps: { type: "ARRAY", items: { type: "OBJECT", required: ["action", "targets"], properties: { action: { type: "STRING", enum: Object.keys(FAMS) }, targets: { type: "ARRAY", items: { type: "STRING", enum: Object.keys(ING) } } } } } } };
      let why = ""; for (let k = 0; k < 2 && !o; k++) { const j = await gemini(`Create one guest order for a cooking puzzle. Mood: "${th}". dish and request (1-2 short sentences hinting at the steps) in ${langName()}, emoji = guest face. 2-4 ingredients, 5-10 steps in correct cooking order. mix joins 2+ ingredients; afterwards any of them refers to the mixture. The last step is plate with ALL ingredients, and nothing after. Crack eggs before whisking, frying or baking. Mash only soft or cooked food. roll only a mixed dough containing flour; shape only after roll. juice only raw fruit or vegetables. No action more than twice.${why}`, schema); try { const c = { who: j.emoji?.slice(0, 8) || "🙂", ko: j.dish, en: j.dish, sayKo: j.request, sayEn: j.request, ings: [...new Set(j.ingredients)], rule: (j.blackout ? "e" : "") + (j.quiet ? "n" : ""), steps: j.steps.map((s) => [s.action, s.targets]) }; goalOf(c); if (!judge(c, simulate(c.ings, best(c))).ok) throw new Error("unsolvable"); o = c; } catch (x) { why = ` Previous attempt was invalid: ${x.message}. Fix it.`; if (k) throw x; } }
    }
    o.id = "ai" + o.ko; open(o, -1); if (DEMO) toast(t("demoNote"));
  } catch (x) { toast(t("fail") + ": " + x.message, 4200); } finally { b.disabled = false; b.textContent = t("gen"); }
};

setupChrome({ onLang: () => { how(); if ($("#menu").hidden) { if (!G.busy) { drawAll(); say(""); if (!$("#result").hidden) { $("#result").hidden = true; open(G.o, G.idx); } } } else menu(); } });
$("#keyDlg").addEventListener("close", () => how()); menu(); how();
window.__kc = { G, ORDERS, best, TOOL }; // 자동 검증용
