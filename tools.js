/* 도구 100개 (25가지 일 × 4개): id | 한글 | 영어 | 걸리는 초 | e=전기 n=시끄러움 | 모양 | 색 */
export const FAMS = {};
export const TOOLS = [];
const F = (id, ko, en, past, pastEn, list) => {
  FAMS[id] = { id, ko, en, done: past, doneEn: pastEn, tools: [] };
  for (const row of list.trim().split("\n")) { const [tid, k, e, time, flags, shape, color] = row.split("|").map((s) => s.trim()); const T = { id: tid, ko: k, en: e, time: +time, e: flags.includes("e"), n: flags.includes("n"), shape, color, fam: id }; TOOLS.push(T); FAMS[id].tools.push(T); }
};
F("wash", "씻기", "wash", "씻음", "washed", `
vegbrush|채소 솔|veggie brush|14||brush|#5b9a58
sinkbowl|설거지통|wash basin|18||bowl|#6fa6c9
spinner|채소 탈수기|salad spinner|10|n|spinner|#74b867
sonic|초음파 세척기|ultrasonic washer|7|e|machine|#7fb2c4`);
F("peel", "껍질 벗기기", "peel", "껍질 벗김", "peeled", `
peeler|감자칼|peeler|16||peeler|#c8412f
paring|과도|paring knife|20||knife|#b9c3cc
crankpeel|사과깎이|crank peeler|12|n|grinder|#c8412f
epeel|전동 필러|electric peeler|8|e|wand|#e2a92e`);
F("slice", "얇게 썰기", "slice", "얇게 썲", "sliced", `
chef|식칼|chef's knife|18||knife|#aeb9c4
mandoline|채칼|mandoline|12||grater|#5b8f8a
breadknife|빵칼|bread knife|16||knife|#d0b184
slicer|슬라이서|electric slicer|7|en|machine|#b4bcc4`);
F("dice", "깍둑썰기", "dice", "깍둑 썲", "diced", `
scissors|주방 가위|kitchen shears|22||scissors|#c8412f
cubecut|큐브 커터|cube cutter|15||cutter|#4f82b5
cleaver|중식도|cleaver|11|n|cleaver|#9ca9b4
processor|푸드 프로세서|food processor|7|en|blender|#8d97a8`);
F("mince", "다지기", "mince", "다짐", "minced", `
mezzaluna|반달칼|mezzaluna|18||halfmoon|#aab6c0
garlicpress|마늘 다지기|garlic press|13||press|#8a959f
pullchop|야채 다지기|pull chopper|10|n|spinner|#e2a92e
echop|전동 다지기|electric chopper|7|en|blender|#c8412f`);
F("grate", "강판에 갈기", "grate", "강판에 갊", "grated", `
grater|강판|box grater|18||grater|#a9b4bd
zester|제스터|zester|14||wand|#e07b39
rotary|치즈 그라인더|rotary grater|11|n|grinder|#e2a92e
egrate|전동 강판|electric grater|7|en|machine|#e07b39`);
F("mash", "으깨기", "mash", "으깸", "mashed", `
masher|매셔|potato masher|16||masher|#7c8791
ricer|포테이토 라이서|potato ricer|13||press|#c8412f
fork|포크|fork|21||fork|#aab6c0
mortar|절구|mortar|10|n|mortar|#9a8a78`);
F("crack", "깨기", "crack", "깨뜨림", "cracked", `
eggcracker|달걀 깨개|egg cracker|11||press|#e2a92e
eggscissor|달걀 가위|egg shears|14||scissors|#4f82b5
nutcracker|호두까기|nutcracker|8|n|lever|#8b5e3c
hammer|작은 망치|small mallet|6|n|hammer|#b07a4a`);
F("whisk", "휘젓기", "whisk", "휘저음", "whisked", `
whisk|거품기|whisk|18||whisk|#8a959f
chopsticks|젓가락|chopsticks|22||sticks|#a5673f
frother|우유 거품기|milk frother|10|e|wand|#8fa6b8
handmixer|핸드믹서|hand mixer|7|en|handmixer|#6fb0a4`);
F("mix", "섞기", "mix", "섞음", "mixed", `
woodspoon|나무 숟가락|wooden spoon|17||spoon|#b07a4a
spatula|실리콘 주걱|silicone spatula|13||spatula|#c8412f
mixbowl|믹싱볼|mixing bowl|15||bowl|#a9b4bd
kneader|반죽기|stand mixer|8|en|handmixer|#c8412f`);
F("roll", "밀기", "roll out", "납작하게 밂", "rolled", `
rollpin|밀대|rolling pin|18||pin|#c08a52
pastaroll|파스타 롤러|pasta roller|12||grinder|#9ca9b4
tortilla|토르티야 프레스|tortilla press|9|n|press|#59636e
eroller|전동 제면기|electric sheeter|7|en|machine|#c08a52`);
F("shape", "모양내기", "cut out", "모양냄", "cut out", `
cookie|쿠키 커터|cookie cutter|14||cookie|#e07b39
wheel|피자 커터|pizza wheel|11||wheel|#c8412f
pastry|패스트리 휠|pastry wheel|16||wheel|#c08a52
dumpling|만두 틀|dumpling mold|9|n|press|#5b9a58`);
F("boil", "삶기·끓이기", "boil", "삶거나 끓임", "boiled", `
pot|냄비|pot|24||pot|#c8412f
saucepan|편수 냄비|saucepan|20||saucepan|#8a959f
epot|전기 냄비|electric pot|14|e|pot|#4f82b5
pressure|압력솥|pressure cooker|10|n|cooker|#9ca9b4`);
F("steam", "찌기", "steam", "찜", "steamed", `
bamboo|대나무 찜기|bamboo steamer|22||steamer|#cda35f
basket|찜 바구니|steamer basket|18||sieve|#9ca9b4
tagine|타진 냄비|tagine|25||tagine|#c8693a
esteam|전기 찜기|electric steamer|11|e|steamer|#7fb2c4`);
F("fry", "볶기·부치기", "fry", "볶거나 부침", "pan-fried", `
pan|프라이팬|frying pan|18||pan|#4b5563
castiron|무쇠 팬|cast-iron skillet|21||pan|#2f353d
epan|전기 팬|electric skillet|13|e|pan|#c8412f
wok|웍|wok|9|n|wok|#59636e`);
F("deepfry", "튀기기", "deep-fry", "튀김", "deep-fried", `
frybasket|튀김 망|fry basket|20||net|#a9b4bd
frypot|튀김 냄비|frying pot|16||pot|#d28a2d
efryer|전기 튀김기|deep fryer|12|e|machine|#d28a2d
airfryer|에어프라이어|air fryer|8|en|machine|#3f4752`);
F("bake", "오븐에 굽기", "bake", "오븐에 구움", "baked", `
hearth|화덕|brick oven|24||hearth|#c8693a
dutch|더치 오븐|dutch oven|28||pot|#3c6e71
minioven|미니 오븐|toaster oven|18|e|oven|#c8412f
oven|오븐|oven|15|e|oven|#8a959f`);
F("grill", "직화로 굽기", "grill", "직화로 구움", "grilled", `
gridiron|석쇠|grill rack|18||net|#6b7682
grillpan|그릴 팬|grill pan|21||pan|#4b5563
brazier|숯불 화로|charcoal grill|12|n|hearth|#59636e
egrill|전기 그릴|electric grill|10|e|machine|#59636e`);
F("torch", "겉면 그을리기", "torch", "겉면을 그을림", "torched", `
brulee|캐러멜 인두|caramel iron|16||masher|#59636e
minitorch|미니 토치|mini torch|13||torch|#4f82b5
torch|토치|torch|7|n|torch|#e07b39
salamander|살라만더|salamander|10|e|oven|#59636e`);
F("blend", "곱게 갈기", "blend", "곱게 갊", "blended", `
millstone|맷돌|millstone|26||stone|#98a0a6
foodmill|푸드밀|food mill|20||mill|#9ca9b4
immersion|핸드 블렌더|hand blender|11|en|handmixer|#e8e3d6
blender|믹서기|blender|7|en|blender|#5b9a58`);
F("juice", "즙 짜기", "juice", "즙 냄", "juiced", `
squeezer|레몬즙 짜개|lemon squeezer|14||lever|#e2c23a
reamer|오렌지 리머|citrus reamer|18||reamer|#e07b39
leverjuice|지렛대 착즙기|lever press|10|n|mill|#c8412f
ejuice|전동 착즙기|electric juicer|7|en|blender|#e07b39`);
F("strain", "거르기", "strain", "거름", "strained", `
sieve|고운체|fine sieve|14||sieve|#9ca9b4
cloth|면포|cheesecloth|20||cloth|#efe9d8
colander|채반|colander|11||bowl|#c08a52
skimmer|거름국자|skimmer|17||ladle|#8a959f`);
F("chill", "식히기", "chill", "차게 식힘", "chilled", `
icebath|얼음 그릇|ice bath|18||ice|#8ec5e0
marble|대리석 판|marble slab|22||slab|#d9dce0
fridge|냉장고|fridge|15|e|fridge|#9fc3b8
blast|급속 냉동고|blast freezer|8|en|fridge|#6f9ec4`);
F("season", "간하기", "season", "간함", "seasoned", `
salt|소금통|salt shaker|8||shaker|#e8ecef
pepper|후추 그라인더|pepper mill|10|n|pepper|#6b4a33
mspoon|계량스푼|measuring spoon|12||spoon|#9ca9b4
baster|양념 솔|basting brush|10||brush|#c8412f`);
F("plate", "담기", "plate", "접시에 담음", "plated", `
plate|접시|plate|8||plate|#f4f1ea
ladle|국자|ladle|10||ladle|#8a959f
tongs|집게|tongs|7||tongs|#9ca9b4
turner|뒤집개|turner|9||spatula|#59636e`);
export const TOOL = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

/* ---------- 도구 그림 (직접 그린 SVG, 얼굴 위치 포함) ---------- */
const K = "#1c2b5a", st = `stroke="${K}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`, W = "#b87b45", M = "#c7d0d8";
const handle = (x, y, w, h, r = 0, c = W) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}" ${st} ${r ? `transform="rotate(${r} ${x + w / 2} ${y + h / 2})"` : ""}/>`;
const p = (d, c, x = "") => `<path d="${d}" fill="${c}" ${st} ${x}/>`, ln = (d, w = 2.5, c = K) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`, ci = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${st}/>`;
const SH = { // [그림, 얼굴x, 얼굴y]
  knife: (c) => [handle(26, 40, 10, 20) + p("M26 40V8c0-4 14 2 14 18v14z", c), 33, 28],
  cleaver: (c) => [handle(12, 40, 9, 20) + p("M10 10h40v28H10z", c) + ci(44, 16, 2.5, "#fff"), 29, 25],
  brush: (c) => [handle(27, 34, 10, 26) + p("M16 24h32v12H16z", c) + ln("M19 23V11M25 23V9M32 23V8M39 23V9M45 23V11", 4, "#d9c9a0"), 32, 30],
  bowl: (c) => [p("M7 24h50c0 20-10 30-25 30S7 44 7 24z", c) + ln("M5 24h54", 5), 32, 37],
  spinner: (c) => [p("M10 24h44l-5 32H15z", c) + p("M8 18h48v8H8z", "#fff") + handle(28, 6, 8, 12, 0, "#fff") + ci(32, 7, 4, "#c8412f"), 32, 40],
  machine: (c) => [p("M8 12h48v42H8z", c) + p("M14 18h36v14H14z", "#fff8") + ci(18, 46, 3.5, "#fff") + ci(46, 46, 3.5, "#fff"), 32, 40],
  peeler: (c) => [handle(27, 32, 10, 28, 0, c) + p("M18 10c0-6 28-6 28 0v10c0 8-6 12-14 12s-14-4-14-12z", M) + ln("M22 11h20", 4), 32, 22],
  grinder: (c) => [p("M16 26h30v28H16z", c) + p("M20 12h22l-4 14H24z", M) + ln("M46 38h10V24", 4) + ci(56, 21, 4, W), 31, 40],
  wand: (c) => [handle(25, 26, 14, 34, 0, c) + p("M28 6h8v20h-8z", M) + ln("M26 6h12", 5), 32, 38],
  grater: (c) => [p("M16 16h32l5 40H11z", c) + ln("M22 16c0-14 20-14 20 0", 4) + ln("M19 48h3M27 48h3M35 48h3M43 48h3M20 24h3M29 24h3M38 24h3", 3, "#fff"), 32, 36],
  scissors: (c) => [ln("M24 40 42 6M40 40 22 6", 7, K) + ln("M24 40 42 6M40 40 22 6", 3.5, M) + ci(20, 49, 9, c) + ci(44, 49, 9, c) + ci(20, 49, 3.5, "#fff") + ci(44, 49, 3.5, "#fff"), 32, 26],
  cutter: (c) => [p("M10 14h44v36H10z", c) + ln("M21 14v8M32 14v8M43 14v8M21 42v8M32 42v8M43 42v8", 2.5) + handle(2, 26, 8, 12) + handle(54, 26, 8, 12), 32, 32],
  halfmoon: (c) => [p("M6 28h52c0 16-10 28-26 28S6 44 6 28z", c) + handle(8, 10, 9, 18) + handle(47, 10, 9, 18), 32, 39],
  press: (c) => [handle(38, 8, 9, 34, 28, c) + p("M10 32h36v22H10z", c) + ln("M16 54v4M24 54v4M32 54v4M40 54v4", 3), 28, 42],
  masher: (c) => [handle(27, 4, 10, 26) + ln("M32 30v8M32 38 14 40v14M32 38l18 2v14", 4) + p("M8 48h48v9H8z", c), 32, 17],
  fork: (c) => [p("M18 6v16c0 8 5 11 10 12v26h8V34c5-1 10-4 10-12V6h-5v14h-4V6h-5v14h-4V6h-5v14h-0z", c), 32, 28],
  mortar: (c) => [handle(38, 2, 9, 30, 24) + p("M8 26h48l-6 22H14z", c) + p("M18 48h28v8H18z", c), 32, 37],
  hammer: (c) => [handle(27, 26, 10, 34) + p("M10 8h44v20H10z", c), 32, 18],
  whisk: (c) => [handle(27, 40, 10, 21, 0, c) + ln("M32 40C6 28 18 4 32 4s26 24 0 36M32 40C20 26 24 4 32 4s12 22 0 36", 2.5), 32, 50],
  sticks: (c) => [handle(20, 4, 7, 56, 8, c) + handle(37, 4, 7, 56, -8, c), 32, 24],
  handmixer: (c) => [p("M10 14c0-6 34-8 42 2 4 6 2 16-4 16H14c-4 0-4-12-4-18z", c) + ln("M22 32v10M40 32v10", 3) + ln("M22 42c-7 4-7 16 0 18 7-2 7-14 0-18M40 42c-7 4-7 16 0 18 7-2 7-14 0-18", 2.5), 30, 22],
  spoon: (c) => [handle(28, 28, 8, 33, 0, c) + `<ellipse cx="32" cy="18" rx="13" ry="15" fill="${c}" ${st}/>`, 32, 18],
  spatula: (c) => [handle(28, 32, 8, 29) + p("M18 6h28v24c0 4-28 4-28 0z", c), 32, 19],
  pin: (c) => [`<g transform="rotate(-24 32 32)">` + handle(2, 28, 60, 8) + p("M12 20h40v24H12z", c) + `</g>`, 32, 32],
  cookie: (c) => [p("m32 5 8 16 18 3-13 13 3 19-16-9-16 9 3-19L6 24l18-3z", c), 32, 32],
  wheel: (c) => [handle(27, 34, 10, 27, 0, c) + ci(32, 21, 17, M), 32, 21],
  pot: (c) => [p("M10 24h44v24c0 6-44 6-44 0z", c) + p("M8 18h48v7H8z", M) + ln("M10 32H3M54 32h7", 5) + ci(32, 14, 4, K), 32, 37],
  saucepan: (c) => [p("M6 24h36v24c0 6-36 6-36 0z", c) + ln("M42 28h20", 6) + ln("M4 24h40", 5), 24, 38],
  cooker: (c) => [p("M10 26h44v24c0 6-44 6-44 0z", c) + p("M10 26c0-14 44-14 44 0z", M) + ln("M32 15V6M27 6h10", 4) + ln("M10 34H3M54 34h7", 5), 32, 39],
  steamer: (c) => [p("M10 34h44v20H10z", c) + p("M10 20h44v14H10z", c) + p("M12 20c0-12 40-12 40 0z", c) + ln("M18 28h28", 2), 32, 44],
  tagine: (c) => [p("M26 8h12l14 32H12z", c) + p("M8 40h48c0 10-6 14-12 14H20c-6 0-12-4-12-14z", c), 32, 31],
  pan: (c) => [ln("M44 44 60 60", 8) + ci(27, 27, 22, c) + ci(27, 27, 16, "#ffffff2e"), 27, 27],
  wok: (c) => [p("M4 24h56c-2 20-14 30-28 30S6 44 4 24z", c) + ln("M4 24c-3-8 6-8 6 0M54 24c0-8 9-8 6 0", 3.5), 32, 37],
  net: (c) => [ln("M44 44 60 60", 7) + ci(27, 27, 21, "#fff") + ln("M12 20h30M9 28h36M13 36h28M20 11v32M28 8v38M36 11v32", 1.8, c), 27, 27],
  oven: (c) => [p("M8 8h48v48H8z", c) + p("M14 24h36v24H14z", "#ffd27a") + ci(18, 16, 2.5, "#fff") + ci(27, 16, 2.5, "#fff") + ln("M38 16h10", 3, "#fff"), 32, 36],
  hearth: (c) => [p("M6 56V32C6 4 58 4 58 32v24z", c) + p("M18 56V40c0-14 28-14 28 0v16z", "#3a2118") + p("M32 55c-10-4-5-12 0-17 5 5 10 13 0 17z", "#ffb52e"), 32, 23],
  torch: (c) => [p("M20 28h18v30H20z", c) + p("M24 18h22v10H24z", M) + p("M46 14c6 2 12 6 16 9-4 3-10 7-16 9z", "#ffb52e"), 29, 42],
  stone: (c) => [p("M6 36h52v18H6z", c) + p("M12 18h40v18H12z", c) + ln("M50 24h8V10", 4), 32, 27],
  mill: (c) => [p("M10 26h44L42 54H22z", c) + ln("M32 26V10h16", 4) + ci(50, 10, 4, W), 32, 37],
  reamer: (c) => [p("M10 40h44c0 12-8 16-14 16H24c-6 0-14-4-14-16z", c) + p("M20 40c0-16 6-32 12-32s12 16 12 32z", c) + ln("M27 36V20M37 36V20", 2), 32, 47],
  lever: (c) => [ln("M22 24 12 60M42 24l10 36", 8) + ln("M22 24 12 60M42 24l10 36", 4, c) + p("M14 10h36v20c0 6-36 6-36 0z", c), 32, 21],
  sieve: (c) => [ln("M46 26h16", 6) + p("M4 22h44c0 18-8 28-22 28S4 40 4 22z", c) + ln("M12 30h28M15 38h22M18 24v18M34 24v18", 1.4, "#fff"), 26, 34],
  cloth: (c) => [p("M8 14c10-6 14 4 24 0s14 4 24-2v38c-10 6-14-4-24 0s-14-4-24 2z", c) + ln("M12 46c8-3 12 2 20 0", 1.5, "#bdb394"), 32, 31],
  fridge: (c) => [p("M14 4h36v54H14z", c) + ln("M14 24h36") + ln("M20 12v6M20 30v10", 4, "#fff"), 34, 39],
  ice: (c) => [p("M7 28h50c0 18-10 28-25 28S7 46 7 28z", c) + p("M14 14l12-4 4 12-12 6zM34 12l12 2-2 13-12-2z", "#eaf7ff"), 32, 41],
  slab: (c) => [p("M4 26l10-12h46L52 26z", "#fff") + p("M4 26h48v24H4z", c) + ln("M12 32c8 4 10 10 20 8", 1.5, "#9aa3ab"), 28, 39],
  shaker: (c) => [p("M18 22h28l4 34H14z", c) + p("M20 22c0-16 24-16 24 0z", M) + ln("M27 14h.1M32 12h.1M37 14h.1", 3.5), 32, 40],
  pepper: (c) => [p("M22 26h20l4 32H18z", c) + ci(32, 17, 10, c) + ci(32, 5, 3, M), 32, 42],
  plate: (c) => [ci(32, 32, 27, c) + ci(32, 32, 18, "#fff"), 32, 32],
  ladle: (c) => [ln("M44 32V8c0-5 8-5 8 0", 6) + ln("M44 32V8c0-5 8-5 8 0", 2.5, M) + p("M6 30h42c0 16-8 25-21 25S6 46 6 30z", c), 27, 40],
  tongs: (c) => [ln("M32 6C16 20 16 40 24 58M32 6c16 14 16 34 8 52", 8) + ln("M32 6C16 20 16 40 24 58M32 6c16 14 16 34 8 52", 4, c) + ci(32, 8, 6, "#c8412f"), 32, 28],
  blender: (c) => [p("M16 8h32l-4 30H20z", "#dcecf4") + p("M14 38h36v20H14z", c) + ln("M48 14h7v14h-9", 3.5) + ln("M26 32l12-6M26 26l12 6", 2.5), 32, 47],
};
const missing = TOOLS.filter((t) => !SH[t.shape]).map((t) => t.shape); if (missing.length) console.error("shape", missing);
export function toolSvg(id, mood = "") {
  const T = TOOL[id], [g, x, y] = SH[T.shape](T.color), m = mood === "sad" ? `M${x - 4} ${y + 7}q4-4 8 0` : `M${x - 4} ${y + 4}q4 5 8 0`;
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${g}<g><circle cx="${x - 6}" cy="${y}" r="3.6" fill="#fff"/><circle cx="${x + 6}" cy="${y}" r="3.6" fill="#fff"/><circle cx="${x - 5.4}" cy="${y + 0.4}" r="1.9" fill="${K}"/><circle cx="${x + 6.6}" cy="${y + 0.4}" r="1.9" fill="${K}"/><path d="${m}" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="${m}" stroke="${K}" stroke-width="2" fill="none" stroke-linecap="round"/></g>${T.e ? `<path d="M54 2l-7 10h5l-3 8 9-11h-5l3-7z" fill="#ffd23f" stroke="${K}" stroke-width="1.6"/>` : ""}${T.n ? `<path d="M2 8l5-3v10l-5-3zM10 5c3 2 3 8 0 10M13 2c5 4 5 12 0 16" fill="none" stroke="#c8412f" stroke-width="2.2" stroke-linecap="round"/>` : ""}</svg>`;
}
