/* 주방 규칙: 재료 상태 시뮬레이터, 주문 판정, 글 명령 규칙 해석기 (화면과 무관한 순수 함수) */
import { TOOLS, TOOL, FAMS } from "./tools.js";

const I = (e, ko, en, props = "", ako = "", aen = "") => ({ e, ko, en, p: new Set(props.split(" ").filter(Boolean)), ako: ako ? ako.split(",") : [], aen: aen ? aen.split(",") : [] });
export const ING = {
  potato: I("🥔", "감자", "potato", "peel", "", "potatoes"), onion: I("🧅", "양파", "onion", "peel", "", "onions"), carrot: I("🥕", "당근", "carrot", "peel juicy", "", "carrots"), garlic: I("🧄", "마늘", "garlic", "peel"),
  apple: I("🍎", "사과", "apple", "peel juicy", "", "apples"), banana: I("🍌", "바나나", "banana", "peel soft", "", "bananas"), avocado: I("🥑", "아보카도", "avocado", "peel soft", "", "avocados"), lemon: I("🍋", "레몬", "lemon", "peel juicy", "", "lemons"),
  strawberry: I("🍓", "딸기", "strawberry", "juicy soft", "", "strawberries"), tomato: I("🍅", "토마토", "tomato", "juicy soft", "", "tomatoes"), cucumber: I("🥒", "오이", "cucumber", "peel juicy", "", "cucumbers"), mushroom: I("🍄", "버섯", "mushroom", "", "", "mushrooms"), corn: I("🌽", "옥수수", "corn", "peel"),
  egg: I("🥚", "달걀", "egg", "shell", "계란", "eggs"), milk: I("🥛", "우유", "milk", "liquid"), cream: I("🍦", "생크림", "cream", "liquid", "크림"), honey: I("🍯", "꿀", "honey", "liquid"), flour: I("🌾", "밀가루", "flour", "powder", "반죽", "dough,batter"),
  butter: I("🧈", "버터", "butter", "soft"), cheese: I("🧀", "치즈", "cheese", ""), bread: I("🍞", "식빵", "bread", "", "빵"), rice: I("🍚", "쌀", "rice", "", "밥"), chocolate: I("🍫", "초콜릿", "chocolate", "", "초코"),
  beef: I("🥩", "소고기", "beef", "", "고기,스테이크", "steak,meat"), chicken: I("🍗", "닭고기", "chicken", "", "닭"), fish: I("🐟", "생선", "fish"), shrimp: I("🦐", "새우", "shrimp", "peel", "", "shrimps,prawn,prawns"),
};
const HEAT = ["boil", "steam", "fry", "deepfry", "bake", "grill"], CUT = ["slice", "dice", "mince", "grate"], SMOOTH = ["mash", "blend", "juice"];
export const start = (ings) => ings.map((i) => ({ ings: [i], hist: { [i]: [] }, log: [] }));
const has = (g, ...a) => a.some((x) => g.log.includes(x)), of = (g, prop) => g.ings.some((i) => ING[i].p.has(prop));
const rawEgg = (g) => g.ings.includes("egg") && !g.hist.egg.includes("crack"), cooked = (g) => has(g, ...HEAT);
const wet = (g) => of(g, "liquid") || (g.ings.includes("egg") && !cooked(g)) || has(g, "juice", "blend");

/** 한 덩어리에 동작을 적용할 수 있는지. 문제가 있으면 이유 코드 */
export function blocked(g, a) {
  const one = g.ings.length === 1, i = g.ings[0], P = one ? ING[i].p : new Set(), raw = !cooked(g);
  if (has(g, "plate")) return "plated";
  switch (a) {
    case "wash": return !one || P.has("powder") || P.has("liquid") || has(g, ...CUT, ...SMOOTH) ? "wash" : "";
    case "peel": return !one || !P.has("peel") ? "nopeel" : has(g, "peel") ? "peeled" : has(g, ...CUT, ...SMOOTH) ? "cutpeel" : "";
    case "slice": case "dice": case "mince": case "grate": return rawEgg(g) ? "shell" : (one ? P.has("liquid") || P.has("powder") || (i === "egg" && raw) : raw && !has(g, "roll", "chill")) || has(g, ...SMOOTH.filter((x) => one || x !== "mash")) ? "cut" : a === "grate" && of(g, "soft") && one && raw ? "softgrate" : "";
    case "mash": return rawEgg(g) ? "shell" : one && !P.has("soft") && raw ? "hard" : one && (P.has("liquid") || P.has("powder")) ? "cut" : "";
    case "crack": return !one || i !== "egg" ? "noshell" : has(g, "crack") ? "cracked" : "";
    case "whisk": return rawEgg(g) ? "shell" : !wet(g) || (cooked(g) && !has(g, "blend")) ? "whisk" : "";
    case "roll": return !g.ings.includes("flour") || !raw ? "roll" : one ? "powder" : "";
    case "shape": return !has(g, "roll") ? "shape" : "";
    case "boil": case "steam": return one && P.has("powder") ? "powder" : "";
    case "fry": case "deepfry": case "bake": case "grill": return rawEgg(g) ? "boom" : one && P.has("powder") ? "powder" : a === "grill" && wet(g) ? "drip" : a === "deepfry" && one && P.has("liquid") ? "drip" : "";
    case "torch": return rawEgg(g) ? "boom" : "";
    case "blend": return rawEgg(g) ? "shell" : "";
    case "juice": return !one || !P.has("juicy") || cooked(g) ? "juice" : "";
    case "strain": return !(wet(g) || has(g, "boil")) || rawEgg(g) && !has(g, "boil") ? "strain" : "";
    case "season": return rawEgg(g) ? "shell" : "";
    default: return "";
  }
}
/** 동작 하나 실행. {groups, touched} 또는 {err, at} */
export function apply(groups, a, targets) {
  const hit = groups.filter((g) => g.ings.some((i) => targets.includes(i)));
  if (!hit.length) return { err: "none" };
  if (a === "mix") { if (hit.length < 2) return { err: "mix1", at: hit[0] }; const e = hit.find(rawEgg); if (e) return { err: "shell", at: e }; }
  for (const g of hit) { const e = blocked(g, a); if (e) return { err: e, at: g }; }
  const rest = groups.filter((g) => !hit.includes(g)), mark = a === "mix" ? "mix:" + hit.flatMap((g) => g.ings).sort().join("+") : a;
  const add = (g) => ({ ings: g.ings, log: [...g.log, a], hist: Object.fromEntries(Object.entries(g.hist).map(([k, v]) => [k, [...v, mark]])) });
  if ((a === "mix" || a === "plate") && hit.length > 1) { // plate는 한 접시에 함께 담음
    const m = { ings: hit.flatMap((g) => g.ings), log: a === "mix" ? ["mix"] : ["plate"], hist: Object.assign({}, ...hit.map((g) => g.hist)) }, n = add({ ...m, log: [] });
    return { groups: [...rest, { ...n, parts: a === "plate" ? hit : null }], touched: n, count: hit.length };
  }
  const now = hit.map(add); return { groups: groups.map((g) => (hit.includes(g) ? now[hit.indexOf(g)] : g)), touched: now[0], all: now, count: hit.length };
}
export const cost = (tool, n) => (["mix", "plate"].includes(TOOL[tool].fam) ? TOOL[tool].time : TOOL[tool].time + 4 * (n - 1));
/** 명령 목록 [{tool, targets}] 실행 기록 */
export function simulate(ings, cmds) {
  let groups = start(ings), time = 0; const trace = [];
  for (const c of cmds) { const r = apply(groups, TOOL[c.tool].fam, c.targets); if (r.err) { trace.push({ ...r, cmd: c }); return { groups, time, trace, err: r.err, at: r.at }; } groups = r.groups; time += cost(c.tool, r.count); trace.push({ cmd: c, groups, touched: r.touched, all: r.all, time }); }
  return { groups, time, trace };
}
/** 풀이 단계 [[동작,[재료]]] → 재료별 정답 이력과 손님 체크리스트 */
export function goalOf(o) {
  let groups = start(o.ings); const rows = [];
  for (const [a, tg] of o.steps) {
    const r = apply(groups, a, tg); if (r.err) throw new Error(`${o.id || o.ko}: ${a} ${tg} → ${r.err}`); groups = r.groups;
    for (const g of r.all || [r.touched]) { const k = [...g.ings].sort().join("+"); let w = rows.find((x) => x.k === k); if (!w) rows.push((w = { k, ings: g.ings, acts: [] })); w.acts.push(a); }
  }
  if (groups.length !== 1 || !groups[0].log.includes("plate")) throw new Error((o.id || o.ko) + ": unfinished"); return { hist: groups[0].hist, rows };
}
export const legal = (tool, rule) => !(rule.includes("e") && TOOL[tool].e) && !(rule.includes("n") && TOOL[tool].n);
/** 가장 빠른 허용 도구로 짠 모범 명령 (도구는 주문마다 한 번) */
export function best(o) { const used = new Set(); return o.steps.map(([a, tg]) => { const T = FAMS[a].tools.filter((t) => legal(t.id, o.rule) && !used.has(t.id)).sort((x, y) => x.time - y.time)[0]; if (!T) throw new Error("no tool " + a); used.add(T.id); return { tool: T.id, targets: tg }; }); }
export const budget = (o) => Math.ceil((simulate(o.ings, best(o)).time * 1.3) / 5) * 5;
/** 접시 판정: ok / extra(군더더기 수) / 무엇이 빠졌는지 */
export function judge(o, sim) {
  const g = sim.groups.find((x) => x.log.includes("plate")); if (!g) return { ok: false, why: "noplate" };
  const miss = o.ings.filter((i) => !g.ings.includes(i)); if (miss.length) return { ok: false, why: "missing", ing: miss[0] };
  const { hist } = goalOf(o); let extra = 0; const seen = new Set();
  for (const i of o.ings) { let k = 0; const want = hist[i], got = g.hist[i]; for (const a of got) if (a === want[k]) k++; else if (!seen.has(a + g.ings.join())) extra++; if (k < want.length) return { ok: false, why: want[k].startsWith("mix") ? "mixwrong" : got.includes(want[k]) ? "order" : "lack", ing: i, act: want[k].split(":")[0] }; }
  return { ok: true, extra };
}

/* ---------- 글 명령 규칙 해석기 ---------- */
const VK = [ // 한국어 어간 (긴 것부터 비교)
  ["wash", "씻|세척|헹[구궈]"], ["peel", "껍질(?:을|만)?\\s*(?:벗|까|깎)|벗[기겨긴]|깎"], ["dice", "깍[둑뚝](?:\\s*썰)?|네모(?:나게|지게)?\\s*썰"], ["slice", "얇게\\s*썰|얇게\\s*썬|슬라이스|저[미며민]"], ["slice,dice,mince", "썰|썬|자르|잘라|자른"], ["mince", "다[지져진]|잘게\\s*썰"],
  ["blend", "곱게\\s*갈|곱게\\s*간"], ["grate", "강판에\\s*갈|채\\s*[치쳐]"], ["grate,blend", "갈아|갈고|갈기|갈은|갈"], ["mash", "으[깨깬깸]|빻"], ["crack", "깨[뜨트]?|깬|깨뜨려"], ["whisk", "휘젓|휘저|휘핑|풀어|풀고|거품"], ["mix", "섞|버무|합[치쳐]|넣"], ["roll", "납작|밀어|밀고|밀기|밀대로\\s*밀|얇게\\s*밀|펴"], ["shape", "모양|찍"],
  ["boil", "삶|끓|데[치쳐]"], ["steam", "찌[고기]|쪄|찐"], ["deepfry", "튀[기겨긴]"], ["fry", "볶|부[치쳐]|지[지져]"], ["grill", "직화|숯불에"], ["bake", "오븐에"], ["bake,grill,fry", "굽|구워|구운"], ["torch", "그[을슬]|태[우워]"], ["juice", "즙|착즙|짜[고서기내]?|짠"], ["strain", "거르|걸러|거른|건[지져]|물기"], ["chill", "차갑게|식[히혀힌]|얼[리려린]"], ["season", "간[을]?\\s*[하해맞]|간해|뿌[리려린]|양념|소금|후추"], ["plate", "담[아고기은]?|내\\s*[줘주가]|서빙|플레이팅"],
];
const VE = [["wash", "wash|rinse|scrub"], ["peel", "peel|skin"], ["slice", "slice|thinly\\s+(?:slice|cut)"], ["dice", "dice|cube"], ["slice,dice,mince", "cut\\s+up|cut|chop"], ["mince", "mince|finely\\s+chop"], ["grate", "grate|shred|zest"], ["mash", "mash|crush"], ["crack", "crack|break"], ["whisk", "whisk|beat|whip"], ["mix", "mix|combine|stir|toss|add|fold"], ["roll", "roll(?:\\s+out)?|flatten"], ["shape", "cut\\s+out|shape|stamp"], ["boil", "boil|simmer"], ["steam", "steam"], ["deepfry", "deep[-\\s]?fry"], ["fry", "pan[-\\s]?fry|fry|saute|sear"], ["bake", "bake|roast"], ["grill", "grill|char"], ["torch", "torch|caramelize|brown"], ["blend", "blend|puree"], ["juice", "juice|squeeze"], ["strain", "strain|drain|sift|filter"], ["chill", "chill|cool|freeze"], ["season", "season|salt|sprinkle"], ["plate", "plate|serve|dish\\s+up"]];
const rx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s*").replace(/'/g, "['’]?");
function lexicon(ko) {
  const L = []; for (const T of TOOLS) L.push({ k: "tool", v: T.id, r: ko ? rx(T.ko) : (["plate", "whisk", "torch"].includes(T.id) ? "(?<=\\b(?:the|a|on|onto)\\s)" : "") + `\\b${rx(T.en)}\\b` });
  if (ko) for (const [v, r] of [["sieve", "체(?=에|로)"], ["pan", "팬(?=에|으로)"], ["blender", "믹서(?=에|로)"], ["mixbowl", "볼(?=에)"], ["juicegroup", "$^"]]) L.push({ k: "tool", v, r });
  else for (const [v, r] of [["chef", "\\bknife\\b"], ["pan", "\\bpan\\b"], ["sieve", "\\bsieve\\b"], ["wheel", "\\bpizza cutter\\b"], ["rollpin", "\\bpin\\b"]]) L.push({ k: "tool", v, r });
  for (const [id, g] of Object.entries(ING)) for (const n of ko ? [g.ko, ...g.ako] : [g.en, ...g.aen]) L.push({ k: "ing", v: id, r: ko ? rx(n) : `\\b${rx(n)}\\b` });
  L.push({ k: "all", r: ko ? "모두|전부|다\\s*같이|재료를?\\s*다|한꺼번에|몽땅" : "\\b(?:everything|all)\\b" });
  for (const [v, r] of ko ? VK : VE) L.push({ k: "verb", v: v.split(","), r: ko ? r : `\\b(?:${r})\\b` });
  if (!ko) L.push({ k: "it", r: "\\b(?:it|them)\\b" }, { k: "sep", r: "[,.;\\n]|\\bthen\\b|\\band\\b" }); else L.push({ k: "sep", r: "[,.;\\n]|그리고|다음에?" });
  return L.map((x) => ({ ...x, r: new RegExp(x.r, "iy") }));
}
const LEX = {}; const scan = (text, ko) => { const L = (LEX[ko] ??= lexicon(ko)), out = []; for (let p = 0; p < text.length; ) { let b = null, n = 0; for (const x of L) { x.r.lastIndex = p; const m = x.r.exec(text); if (m && m[0].length > n) { b = x; n = m[0].length; } } if (b) { out.push({ ...b, s: m0(text, p, n) }); p += n; } else p++; } return out; }; const m0 = (t, p, n) => t.slice(p, p + n);
/** 글 → {cmds:[{tool,targets}], errs:[{code,...}]}. ctx: {ings, rule, used:Set, goalFams:Set, last:[재료]} */
export function parse(text, ctx) {
  const ko = /[가-힣]/.test(text), tk = scan(text, ko), raw = []; let cur = { ings: [], tool: null, fams: null, all: false };
  const flush = () => { if (cur.fams || cur.tool) raw.push(cur); cur = { ings: [], tool: null, fams: null, all: false }; };
  if (ko) {
    for (const t of tk) {
      if (t.k === "ing") cur.ings.push(t.v); else if (t.k === "all") cur.all = true; else if (t.k === "tool") { if (cur.tool) flush(); cur.tool = t.v; }
      else if (t.k === "verb") { const pr = raw.at(-1); if (cur.tool && !cur.ings.length && !cur.all && pr?.put && !pr.sep && t.v[0] === "mix") { pr.tool = cur.tool; pr.put = false; cur.tool = null; continue; } // “버터를 넣고 주걱으로 섞어”는 한 동작
        if (!cur.tool && !cur.ings.length && !cur.all && pr?.fams && !pr.sep) { const c = pr.fams.filter((f) => t.v.includes(f)); if (c.length) { pr.fams = c; continue; } } cur.fams = t.v; cur.put = t.s.startsWith("넣") && !cur.tool; flush(); }
      else if (raw.length && !cur.ings.length && !cur.tool) raw.at(-1).sep = true;
    }
    if (cur.tool) flush(); else if (cur.ings.length && raw.length && !raw.at(-1).ings.length) raw.at(-1).ings = cur.ings;
  } else {
    let sep = false, pend = null;
    tk.forEach((t, i) => {
      if (t.k === "sep") sep = true;
      else if (t.k === "verb") { if (cur.fams && !cur.ings.length && !cur.tool && !cur.all && tk[i - 1]?.s.toLowerCase() === "and" && tk[i - 2]?.k === "verb" && t.v[0] !== "mix") cur.share = true; flush(); cur.fams = t.v; cur.tool = pend; pend = null; sep = false; }
      else if (t.k === "ing") cur.ings.push(t.v); else if (t.k === "all") cur.all = true; else if (t.k === "it") return;
      else if (cur.fams && !cur.tool && !(sep && tk.slice(i).some((x) => x.k === "verb"))) cur.tool = t.v; else if (tk.slice(i).some((x) => x.k === "verb")) pend = t.v; else { const g = cur.fams ? [] : cur.ings; if (cur.fams || cur.tool) flush(); cur.ings = g.length ? g : cur.ings; cur.tool = t.v; }
    }); flush();
  }
  const cmds = [], errs = [], used = new Set(ctx.used); let last = ctx.last?.length ? ctx.last : ctx.ings.length === 1 ? ctx.ings : null;
  if (!raw.length) errs.push({ code: "nocmd" });
  raw.forEach((c, i) => {
    const bad = c.ings.find((x) => !ctx.ings.includes(x)); if (bad) return errs.push({ code: "noing", ing: bad });
    let fams = c.fams, tool = c.tool;
    if (tool) { const f = TOOL[tool].fam; if (fams && !fams.includes(f)) return errs.push({ code: "cannot", tool, act: fams[0] }); fams = [f]; }
    else fams = [fams.find((f) => ctx.goalFams?.has(f)) || fams[0]];
    const f = fams[0]; let tg = c.all ? [...ctx.ings] : [...new Set(c.ings.length || !c.share ? c.ings : raw[i + 1]?.ings || [])]; // wash and slice the X
    if (!tg.length && f === "mix") tg = [...ctx.ings];
    if (!tg.length) tg = last || raw.slice(i + 1).find((x) => x.ings.some((y) => ctx.ings.includes(y)))?.ings.filter((x) => ctx.ings.includes(x)).slice(0, 1) || (f === "plate" ? ctx.ings : null);
    if (!tg?.length) return errs.push({ code: "nowho", act: f });
    if (f === "mix" && c.ings.length === 1 && !c.all && last && !last.includes(c.ings[0])) tg = [...new Set([...last, ...tg])];
    if (!tool) { const T = FAMS[f].tools.find((t) => legal(t.id, ctx.rule) && !used.has(t.id)); if (!T) return errs.push({ code: "noleft", act: f }); tool = T.id; }
    if (used.has(tool)) return errs.push({ code: "used", tool }); if (!legal(tool, ctx.rule)) return errs.push({ code: TOOL[tool].e && ctx.rule.includes("e") ? "power" : "noise", tool });
    used.add(tool); cmds.push({ tool, targets: tg }); last = tg;
  });
  return { cmds, errs };
}

/* ---------- 주문 15건: [동작, [재료]] 순서가 곧 정답 ---------- */
const O = (id, who, ko, en, sayKo, sayEn, ings, rule, steps) => ({ id, who, ko, en, sayKo, sayEn, ings: ings.split(" "), rule, steps: steps.split("|").map((s) => { const [a, t] = s.trim().split(":"); return [a, t.split("+")]; }) });
export const ORDERS = [
  O("apple", "👧", "사과 한 접시", "Apple plate", "사과 껍질을 벗기고 얇게 썰어서 담아 주세요.", "Peel the apple, slice it thin and plate it.", "apple", "", "peel:apple|slice:apple|plate:apple"),
  O("cucumber", "🧑‍🌾", "오이 토마토 샐러드", "Cucumber tomato salad", "오이는 씻어서 얇게, 토마토는 깍둑 썰어요. 섞고 간해서 담아 주세요.", "Wash and slice the cucumber, dice the tomato. Mix, season and plate.", "cucumber tomato", "", "wash:cucumber|slice:cucumber|dice:tomato|mix:cucumber+tomato|season:cucumber|plate:cucumber"),
  O("mash", "👴", "버터 매시드포테이토", "Butter mash", "씹기 편하게요. 껍질 벗겨 삶고 으깬 감자에 버터를 섞어 주세요.", "Easy to chew, please. Peel, boil and mash the potato, then mix in butter.", "potato butter", "", "peel:potato|boil:potato|mash:potato|mix:potato+butter|plate:potato"),
  O("scramble", "👩‍💻", "스크램블드에그", "Scrambled egg", "달걀을 깨서 휘젓고, 간한 다음 볶아 주세요.", "Crack the egg, whisk it, season it, then fry.", "egg", "", "crack:egg|whisk:egg|season:egg|fry:egg|plate:egg"),
  O("lemonade", "🏃", "꿀 레몬즙", "Honey lemon", "레몬 즙을 내서 거르고, 꿀을 섞어 차갑게 주세요.", "Juice and strain the lemon, mix in honey, serve it cold.", "lemon honey", "", "juice:lemon|strain:lemon|mix:lemon+honey|chill:lemon|plate:lemon"),
  O("garlic", "👶", "마늘빵", "Garlic bread", "아기가 방금 잠들었어요. 바삭한 마늘빵을 조용히 부탁해요.", "The baby just fell asleep. Crispy garlic bread, quietly.", "garlic butter bread", "n", "peel:garlic|mince:garlic|mix:garlic+butter|slice:bread|mix:garlic+butter+bread|bake:bread|plate:bread"),
  O("friedrice", "🧑‍🚒", "새우볶음밥", "Shrimp fried rice", "정전이에요. 밥부터 짓고, 새우랑 양파도 손질해서 함께 볶아 주세요.", "Power's out. Cook the rice, prep shrimp and onion, fry it all together.", "rice shrimp onion", "e", "boil:rice|peel:shrimp+onion|dice:onion|mix:rice+shrimp+onion|fry:rice|season:rice|plate:rice"),
  O("soup", "🧕", "버섯 크림수프", "Mushroom soup", "볶은 버섯 향이 나는 부드러운 수프요. 건더기는 없게, 소리도 없게요.", "A silky soup with fried-mushroom aroma. No lumps, no noise.", "mushroom milk", "n", "wash:mushroom|slice:mushroom|fry:mushroom|mix:mushroom+milk|boil:milk|blend:milk|plate:milk"),
  O("cookies", "👦", "초코 쿠키", "Chocolate cookies", "정전이지만 쿠키는 먹고 싶어요. 반죽은 차게 두었다가 밀어야 예뻐요.", "No power, still want cookies. Chill the dough before rolling.", "flour butter chocolate", "e", "mince:chocolate|mix:flour+butter+chocolate|chill:flour|roll:flour|shape:flour|bake:flour|plate:flour"),
  O("fish", "🎣", "레몬 생선구이", "Lemon fish", "숯불 맛 생선에 거른 레몬즙을 마지막에 버무려 주세요.", "Fire-grilled fish, tossed with strained lemon juice at the end.", "fish lemon", "", "season:fish|grill:fish|juice:lemon|strain:lemon|mix:fish+lemon|plate:fish"),
  O("pizza", "🎸", "토마토 치즈 피자", "Tomato cheese pizza", "이웃이 예민해요. 도우는 납작하게, 소스는 갈아서 졸이고, 구운 뒤에 썰어 주세요.", "Touchy neighbors. Flat dough, blended and simmered sauce, slice after baking.", "flour milk tomato cheese", "n", "mix:flour+milk|roll:flour|blend:tomato|boil:tomato|grate:cheese|mix:flour+tomato+cheese|bake:flour|slice:flour|plate:flour"),
  O("croquette", "👮", "감자 고로케", "Potato croquette", "정전입니다. 포슬한 감자와 볶은 양파를 섞고, 겉은 아주 바삭하게.", "Power's out. Fluffy potato with fried onion, very crispy outside.", "potato onion", "e", "peel:potato+onion|boil:potato|mash:potato|mince:onion|fry:onion|mix:potato+onion|deepfry:potato|plate:potato"),
  O("brulee", "👩‍🎨", "크렘 브륄레", "Crème brûlée", "조용한 디저트 시간이에요. 매끈하게 걸러 굽고, 차갑게 식힌 뒤 겉면만 그을려 주세요.", "A quiet dessert. Strain it smooth, bake, chill, then torch only the top.", "egg cream", "n", "crack:egg|mix:egg+cream|whisk:egg|strain:egg|bake:egg|chill:egg|torch:egg|plate:egg"),
  O("steak", "🤵", "스테이크와 당근", "Steak and carrot", "정전에 아기까지 자요. 직화 스테이크는 구운 뒤에 썰고, 당근은 쪄서 한 접시에.", "Power's out and the baby's asleep. Slice the steak after grilling, steam the carrot, one plate.", "beef carrot", "en", "season:beef|grill:beef|slice:beef|peel:carrot|steam:carrot|plate:beef+carrot"),
  O("cake", "👑", "딸기 생크림 케이크", "Strawberry cream cake", "마지막 손님, 여왕님입니다. 정전이고, 조용해야 합니다. 시트는 구워서 식힌 뒤에 크림과 만나야 해요.", "The last guest is the queen. No power, no noise. Bake and chill the sponge before it meets the cream.", "egg flour cream strawberry", "en", "crack:egg|mix:egg+flour|whisk:egg|bake:egg|chill:egg|whisk:cream|wash:strawberry|slice:strawberry|mix:egg+cream+strawberry|plate:egg"),
];
