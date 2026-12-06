/* Christina's Consignments — concept experience
   All data is SAMPLE data. Nothing leaves the browser. */
(() => {
"use strict";
const FX = window.CCFX || {sfx() {}, fly: () => Promise.resolve(), burst() {}, buzz() {}, gate: f => f()};

/* ============================ DATA ============================ */
const ITEMS_BASE = [
  {id:"1780-001",brand:"Hermès",name:"Kelly 28 in Black Epsom Leather",cat:"Handbags",type:"kelly",color:"#1c1a18",hw:"gold",price:14500,cond:"Never used",days:1,feat:true},
  {id:"1780-002",brand:"Chanel",name:"Boy Bag in Green Caviar",cat:"Handbags",type:"flap",mat:"quilt",color:"#2f5a3e",hw:"silver",price:4200,cond:"Excellent",days:1},
  {id:"1388-045",brand:"Hermès",name:"Picotin Lock 18 in Taupe",cat:"Handbags",type:"bucket",color:"#8b7b6b",hw:"silver",price:3450,cond:"Excellent",days:2},
  {id:"1501-011",brand:"Hermès",name:"Evelyne TPM 16 in Gold",cat:"Handbags",type:"messenger",color:"#b5793e",hw:"silver",price:2650,cond:"Excellent",days:2},
  {id:"1796-003",brand:"Chanel",name:"Mademoiselle Flap Bag",cat:"Handbags",type:"flap",mat:"quilt",color:"#1b1b1b",hw:"silver",price:2350,cond:"Very good",days:1},
  {id:"1622-004",brand:"Bottega Veneta",name:"Roma Bag in Burgundy Intrecciato",cat:"Handbags",type:"tote",mat:"weave",color:"#6b1f2e",hw:"gold",price:1480,was:1750,cond:"Excellent",days:47},
  {id:"1388-048",brand:"Gucci",name:"Ophidia Small Top Handle Tote",cat:"Handbags",type:"tote",mat:"mono",stripe:true,color:"#8a6d4b",hw:"gold",price:1350,cond:"Excellent",days:3},
  {id:"1388-049",brand:"Gucci",name:"Jumbo GG Mini Tote in Lilac",cat:"Handbags",type:"tote",mat:"mono",color:"#b7a3cf",hw:"gold",price:1195,cond:"Like new",days:4},
  {id:"1796-001",brand:"Gucci",name:"GG Marmont Shoulder Bag in Pink",cat:"Handbags",type:"flap",mat:"quilt",color:"#d58fa0",hw:"gold",price:1150,cond:"Excellent",days:0},
  {id:"1796-004",brand:"Louis Vuitton",name:"Alma PM in Monogram",cat:"Handbags",type:"dome",mat:"mono",color:"#6b4a2e",hw:"gold",price:1050,cond:"Very good",days:1},
  {id:"1388-047",brand:"Gucci",name:"Blue Leather Wallet on Chain",cat:"Handbags",type:"wallet",color:"#1f3f7a",hw:"gold",price:895,cond:"Very good",days:3},
  {id:"1796-002",brand:"Louis Vuitton",name:"Maida Hobo in Damier Ebène",cat:"Handbags",type:"hobo",mat:"damier",color:"#5a3a22",hw:"gold",price:780,cond:"Good",days:0},
  {id:"219-009",brand:"Gucci",name:"Tan Leather Elasticized Ankle Boots",cat:"Shoes",type:"boot",color:"#8a5a34",price:525,was:650,cond:"Very good",days:38,size:"38.5"},
  {id:"219-008",brand:"Cynthia Richard",name:"× Robin Hiers LOVE Sneaker",cat:"Shoes",type:"sneaker",color:"#dcd8d3",accent:"#e0609a",price:450,cond:"Like new",days:5,size:"39"},
  {id:"219-010",brand:"Louboutin",name:"Platform Peep-Toe Pumps in Black",cat:"Shoes",type:"heel",color:"#161514",red:true,price:395,was:495,cond:"Very good",days:44,size:"37"},
  {id:"1501-013",brand:"Ferragamo",name:"Black Belt with Gold Buckle",cat:"Accessories",type:"belt",color:"#171615",hw:"gold",price:245,was:310,cond:"Very good",days:52},
  {id:"1501-012",brand:"Hermès",name:"Twilly in Beige & Orange Silk",cat:"Accessories",type:"scarf",color:"#ead9bd",accent:"#d9792b",price:210,cond:"Like new",days:21},
];
const BRANDS = ["Hermès","Chanel","Gucci","Louis Vuitton","Bottega Veneta","Louboutin","Ferragamo","Cynthia Richard"];
const CONSIGNOR = {id:"1388",first:"Jennifer",email:"jennifer@example.com",split:.6};
const ADMIN = {first:"Christina",email:"christina@example.com"};

/* ============================ UTIL ============================ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money = n => "$" + Math.round(n).toLocaleString("en-US");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const store = {
  get(k, d) { try { const v = localStorage.getItem("cc2_" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("cc2_" + k, JSON.stringify(v)); } catch {} },
};
const sess = {
  get(k) { try { const v = JSON.parse(sessionStorage.getItem("cc2_" + k) || "null"); return v && v.exp > Date.now() ? v : null; } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem("cc2_" + k, JSON.stringify(v)); } catch {} },
  del(k) { try { sessionStorage.removeItem("cc2_" + k); } catch {} },
};
let added = store.get("added", []);
let ITEMS = added.concat(ITEMS_BASE.map(i => ({...i})));
let wish = new Set(store.get("wish", []));
let bag = store.get("bag", []).filter(id => ITEMS.some(i => i.id === id));
const byId = id => ITEMS.find(i => i.id === id);
const saves = i => 3 + hash(i.id) % 24;
let timers = [];
const later = (fn, ms) => timers.push(setInterval(fn, ms));

/* ============================ PRODUCT ART ============================ */
let uid = 0;
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
  return `rgb(${r},${g},${b})`;
}
function shapes(i, id) {
  const L = `url(#${id}L)`, H = `url(#${id}H)`, dk = shade(i.color, -.45), st = `stroke="${shade(i.color, .45)}" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="4 4" fill="none"`;
  const handle = (d, w = 12) => `<path d="${d}" fill="none" stroke="${dk}" stroke-width="${w + 4}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${L}" stroke-width="${w}" stroke-linecap="round"/>`;
  switch (i.type) {
    case "kelly": return {
      back: handle("M168 236 C168 168 232 168 232 236", 13),
      body: "M100 400 L119 232 H281 L300 400 Q300 408 292 408 H108 Q100 408 100 400Z",
      over: `<path d="M113 232 H287 L292 304 Q200 318 108 304Z" fill="${L}"/><path d="M108 304 Q200 318 292 304" stroke="${dk}" stroke-width="2" fill="none"/>
        <path d="M120 240 H280 L284 298 Q200 310 116 298Z" ${st}/><rect x="146" y="290" width="22" height="34" rx="4" fill="${L}" stroke="${dk}"/><rect x="232" y="290" width="22" height="34" rx="4" fill="${L}" stroke="${dk}"/>
        <rect x="183" y="292" width="34" height="22" rx="4" fill="${H}"/><rect x="190" y="298" width="20" height="10" rx="3" fill="none" stroke="${shade('#7a5a28', -.2)}" stroke-width="1.2"/>
        <path d="M200 314 v22" stroke="${H}" stroke-width="3"/><rect x="190" y="334" width="20" height="24" rx="4" fill="${H}"/>`,
      stitch: `<path d="M110 396 L127 242 M290 396 L273 242" ${st}/>`,
    };
    case "flap": return {
      back: `<path d="M114 230 C 98 110, 302 110, 286 230" fill="none" stroke="${H}" stroke-width="6" stroke-dasharray="8 5" stroke-linecap="round"/>`,
      body: "M104 228 Q104 214 118 214 H282 Q296 214 296 228 V386 Q296 400 282 400 H118 Q104 400 104 386Z",
      over: `<path d="M104 228 Q104 214 118 214 H282 Q296 214 296 228 V316 Q200 332 104 316Z" fill="${L}"/>${i.mat === "quilt" ? `<path d="M104 228 Q104 214 118 214 H282 Q296 214 296 228 V316 Q200 332 104 316Z" fill="url(#${id}Q)"/>` : ""}
        <path d="M104 316 Q200 332 296 316" stroke="${dk}" stroke-width="2.4" fill="none"/><path d="M112 226 H288 V310 Q200 324 112 310Z" ${st}/>
        <rect x="183" y="306" width="34" height="26" rx="6" fill="${H}"/><rect x="191" y="312" width="18" height="14" rx="3" fill="none" stroke="#6b5226" stroke-opacity=".6"/>`,
      stitch: "",
    };
    case "bucket": return {
      back: handle("M146 206 C146 160 186 160 186 206", 11) + handle("M214 206 C214 160 254 160 254 206", 11),
      body: "M118 204 H282 L298 388 Q299 404 283 404 H117 Q101 404 102 388Z",
      over: `<ellipse cx="200" cy="205" rx="82" ry="9" fill="${dk}"/><rect x="192" y="204" width="16" height="100" rx="3" fill="${L}" stroke="${dk}" stroke-width="1.2"/>
        <path d="M190 308 v-12 a10 10 0 0 1 20 0 v12" fill="none" stroke="${H}" stroke-width="4"/><rect x="184" y="306" width="32" height="34" rx="5" fill="${H}"/><circle cx="200" cy="322" r="3" fill="#5c4520"/>`,
      stitch: `<path d="M124 214 H276 L290 392 H110Z" ${st}/>`,
    };
    case "messenger": return {
      back: `<path d="M126 232 C110 80, 290 80, 274 232" fill="none" stroke="${shade(i.color, -.2)}" stroke-width="22" stroke-linecap="round"/><path d="M126 232 C110 80, 290 80, 274 232" fill="none" stroke="${shade(i.color, .2)}" stroke-width="2" stroke-dasharray="3 6"/>`,
      body: "M114 240 Q114 224 130 224 H270 Q286 224 286 240 V388 Q286 404 270 404 H130 Q114 404 114 388Z",
      over: [...Array(7)].map((_, r) => [...Array(7)].map((_, c) => `<circle cx="${158 + c * 14}" cy="${270 + r * 14}" r="2.6" fill="${dk}" opacity=".7"/>`).join("")).join("") + `<rect x="120" y="226" width="20" height="18" rx="3" fill="${H}"/><rect x="260" y="226" width="20" height="18" rx="3" fill="${H}"/>`,
      stitch: `<path d="M124 236 H276 V394 H124Z" ${st}/>`,
    };
    case "tote": return {
      back: handle("M150 216 C150 120 250 120 250 216", 12) + handle("M168 216 C168 140 232 140 232 216", 9),
      body: "M112 212 H288 Q296 212 297 220 L310 390 Q311 404 297 404 H103 Q89 404 90 390 L103 220 Q104 212 112 212Z",
      over: (i.stripe ? `<g clip-path="url(#${id}C)"><rect x="80" y="292" width="240" height="24" fill="#1f5135"/><rect x="80" y="299" width="240" height="10" fill="#9b2a2a"/></g>` : "") +
        `<circle cx="150" cy="216" r="7" fill="${H}"/><circle cx="250" cy="216" r="7" fill="${H}"/><circle cx="168" cy="216" r="5" fill="${H}"/><circle cx="232" cy="216" r="5" fill="${H}"/>` +
        (i.mat === "weave" ? "" : `<g fill="none" stroke="${H}" stroke-width="4"><circle cx="191" cy="${i.stripe ? 304 : 300}" r="13"/><circle cx="209" cy="${i.stripe ? 304 : 300}" r="13"/></g>`),
      stitch: `<path d="M118 222 H282 L296 392 H104Z" ${st}/>`,
    };
    case "dome": return {
      back: handle("M160 200 C160 140 240 140 240 200", 11),
      body: "M108 392 L118 262 Q128 186 200 182 Q272 186 282 262 L292 392 Q292 404 280 404 H120 Q108 404 108 392Z",
      over: `<path d="M118 262 Q200 250 282 262" stroke="${dk}" stroke-width="2" fill="none"/><rect x="186" y="262" width="28" height="22" rx="4" fill="${H}"/><path d="M193 286 v8 h14 v-8" fill="${H}"/>`,
      stitch: `<path d="M126 390 L134 266 Q142 198 200 194 Q258 198 266 266 L274 390" ${st}/>`,
    };
    case "wallet": return {
      back: `<path d="M122 262 C 86 70, 314 70, 278 262" fill="none" stroke="${H}" stroke-width="5" stroke-dasharray="7 4" stroke-linecap="round"/>`,
      body: "M110 262 Q110 248 124 248 H276 Q290 248 290 262 V368 Q290 382 276 382 H124 Q110 382 110 368Z",
      over: `<path d="M110 262 Q110 248 124 248 H276 Q290 248 290 262 V318 H110Z" fill="${L}"/><path d="M110 318 H290" stroke="${dk}" stroke-width="2"/><g fill="none" stroke="${H}" stroke-width="3.5"><circle cx="192" cy="318" r="11"/><circle cx="208" cy="318" r="11"/></g>`,
      stitch: `<path d="M118 256 H282 V374 H118Z" ${st}/>`,
    };
    case "hobo": return {
      back: handle("M132 254 C 118 120, 282 120, 268 254", 14),
      body: "M110 250 Q200 282 290 250 Q324 330 272 394 Q200 420 128 394 Q76 330 110 250Z",
      over: `<circle cx="132" cy="256" r="7" fill="${H}"/><circle cx="268" cy="256" r="7" fill="${H}"/>`,
      stitch: `<path d="M118 262 Q200 292 282 262" ${st}/>`,
    };
    case "boot": return {
      back: "",
      body: "M150 160 H240 Q246 160 246 168 L250 322 Q302 340 332 362 Q346 376 340 392 Q336 402 322 402 H150 Q144 402 144 396 L146 168 Q146 160 150 160Z",
      over: `<g clip-path="url(#${id}C)"><rect x="222" y="168" width="26" height="140" fill="${dk}"/>${[...Array(6)].map((_, k) => `<path d="M${226 + k * 4} 170 V306" stroke="${shade(i.color, -.6)}" stroke-width="1"/>`).join("")}</g>
        <path d="M146 402 H190 L186 434 H150Z" fill="${dk}"/><path d="M150 402 H324" stroke="${dk}" stroke-width="5"/><rect x="146" y="150" width="18" height="22" rx="3" fill="${dk}"/>`,
      stitch: `<path d="M156 172 L158 380 M248 330 Q300 348 326 368" ${st}/>`,
    };
    case "heel": return {
      back: "",
      body: "M96 300 Q92 330 104 352 L126 356 Q210 372 296 388 Q330 394 334 380 Q336 366 314 356 Q262 334 212 330 Q170 328 150 316 Q130 300 112 296 Q100 294 96 300Z",
      over: `<path d="M104 352 L126 356 L120 430 L112 430 Z" fill="${shade(i.color, -.3)}"/><path d="M248 384 Q300 400 334 386 L332 404 Q298 414 248 400Z" fill="${shade(i.color, .08)}"/>
        <path d="M126 360 Q210 378 296 394 Q324 400 334 390" stroke="${i.red ? "#c8102e" : "#222"}" stroke-width="5" fill="none"/><ellipse cx="326" cy="374" rx="7" ry="4.5" fill="#0a0a0a"/>`,
      stitch: "",
    };
    case "sneaker": return {
      back: `<path d="M112 282 Q98 196 140 186 L196 188 Q206 232 196 284Z" fill="${L}" stroke="${shade(i.color, -.25)}"/>`,
      body: "M78 362 Q74 300 112 280 Q152 262 194 282 L252 322 Q302 332 332 346 Q348 354 346 368 Z",
      over: `<path d="M70 360 Q70 394 100 398 H320 Q348 396 346 366 Z" fill="#f6f3ee" stroke="#d9d3ca"/><path d="M74 384 H344" stroke="#e2dbd0" stroke-width="2"/>
        ${[0, 1, 2, 3, 4].map(k => `<path d="M${182 + k * 14} ${282 + k * 9} l18 -10" stroke="#9a948c" stroke-width="3" stroke-linecap="round"/>`).join("")}
        <path d="M150 336 c-10 -14 -30 -4 -22 10 l22 18 l22 -18 c8 -14 -12 -24 -22 -10z" fill="${i.accent}"/><path d="M262 330 Q300 336 330 350" ${st}/>`,
      stitch: `<path d="M86 356 Q84 306 116 290" ${st}/>`,
    };
    case "scarf": return {
      back: "",
      body: "M200 140 L330 270 L200 400 L70 270Z",
      over: `<path d="M200 162 L308 270 L200 378 L92 270Z" fill="none" stroke="${i.accent}" stroke-width="14"/><path d="M200 186 L284 270 L200 354 L116 270Z" fill="none" stroke="${i.accent}" stroke-width="1.5" stroke-dasharray="2 5"/>
        <circle cx="200" cy="270" r="40" fill="none" stroke="${i.accent}" stroke-width="2"/>${[...Array(12)].map((_, k) => `<path d="M200 270 L${200 + Math.cos(k * Math.PI / 6) * 40} ${270 + Math.sin(k * Math.PI / 6) * 40}" stroke="${i.accent}" stroke-width="1"/>`).join("")}
        <path d="M200 140 L330 270 L270 270Z" fill="#fff" opacity=".12"/>`,
      stitch: "",
    };
    case "belt": return {
      back: "",
      body: "M200 160 a112 112 0 1 0 0.1 0Z M200 196 a76 76 0 1 1 -0.1 0Z",
      over: `<circle cx="200" cy="272" r="94" fill="none" ${st}/><path d="M290 250 h70 v44 h-70z" fill="${L}"/><rect x="276" y="236" width="40" height="72" rx="20" fill="none" stroke="${H}" stroke-width="8"/>`,
      stitch: "",
    };
  }
}
function art(i, view = "main", dark = false, fit = "slice") {
  const id = "g" + (++uid), s = shapes(i, id), c = i.color, hw = i.hw === "silver" ? ["#fbfbfb", "#c3c6cc", "#80848c"] : ["#f8eabd", "#c9a056", "#7a5a28"];
  const mat = i.mat === "quilt" ? `url(#${id}Q)` : i.mat === "mono" ? `url(#${id}M)` : i.mat === "damier" ? `url(#${id}D)` : i.mat === "weave" ? `url(#${id}W)` : null;
  const vb = view === "detail" ? "120 220 160 200" : view === "top" ? "50 90 300 375" : "0 0 400 500";
  const flip = view === "side" ? ` transform="translate(400 0) scale(-1 1)"` : "";
  const fill = i.type === "belt" ? ` fill-rule="evenodd"` : "";
  return `<div class="art${dark ? " dark" : ""}" role="img" aria-label="${esc(i.brand + " " + i.name)}"><svg viewBox="${vb}" preserveAspectRatio="xMidYMid ${fit}" aria-hidden="true">
  <defs>
    <linearGradient id="${id}L" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(c, .3)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -.4)}"/></linearGradient>
    <linearGradient id="${id}H" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hw[0]}"/><stop offset=".5" stop-color="${hw[1]}"/><stop offset="1" stop-color="${hw[2]}"/></linearGradient>
    <linearGradient id="${id}G" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <radialGradient id="${id}S"><stop offset="0" stop-color="#000" stop-opacity="${dark ? .7 : .32}"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <pattern id="${id}Q" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H30M0 0V30" stroke="${shade(c, -.5)}" stroke-width="1.8" opacity=".55"/><path d="M1 1H29" stroke="${shade(c, .5)}" stroke-width=".8" opacity=".25"/></pattern>
    <pattern id="${id}M" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="3" fill="${shade(c, .45)}" opacity=".5"/><path d="M19 15l4 4-4 4-4-4z" fill="${shade(c, .45)}" opacity=".45"/></pattern>
    <pattern id="${id}D" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="11" height="11" fill="${shade(c, -.45)}" opacity=".55"/><rect x="11" y="11" width="11" height="11" fill="${shade(c, -.45)}" opacity=".55"/></pattern>
    <pattern id="${id}W" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="20" fill="${shade(c, .12)}"/><rect x="10" width="10" height="20" fill="${shade(c, -.18)}"/><rect y="9" width="20" height="2" fill="${shade(c, -.5)}" opacity=".6"/></pattern>
    <clipPath id="${id}C"><path d="${s.body}"/></clipPath>
  </defs>
  <g${flip}>
    <ellipse cx="200" cy="${i.type === "heel" || i.type === "sneaker" || i.type === "boot" ? 432 : 412}" rx="${i.type === "scarf" ? 120 : 140}" ry="18" fill="url(#${id}S)"/>
    ${s.back}
    <path d="${s.body}" fill="url(#${id}L)"${fill}/>
    ${mat ? `<path d="${s.body}" fill="${mat}"${fill}/>` : ""}
    ${s.over}${s.stitch}
    <path d="${s.body}" fill="url(#${id}G)"${fill}/>
  </g></svg></div>`;
}

/* ============================ SMALL COMPONENTS ============================ */
const heart = `<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>`;
function pcard(i, extra = "") {
  const tags = [i.was ? `<span class="tag sale">Sale</span>` : i.days <= 2 ? `<span class="tag">Just in</span>` : "", i.price > 10000 ? `<span class="tag gold">Rare</span>` : ""].join("");
  return `<article class="pcard ${extra}">
    <a class="frame" href="#/item/${i.id}" aria-label="${esc(i.brand + " " + i.name)}">${art(i)}<div class="tags">${tags}</div></a>
    <button class="wish ${wish.has(i.id) ? "on" : ""}" data-wish="${i.id}" aria-pressed="${wish.has(i.id)}" aria-label="Save ${esc(i.name)}">${heart}</button>
    <button class="quick" data-quick="${i.id}">Quick view</button>
    <a class="meta" href="#/item/${i.id}"><div><div class="brand">${esc(i.brand)}</div><div class="name">${esc(i.name)}</div></div><div class="price">${money(i.price)}${i.was ? `<s>${money(i.was)}</s>` : ""}</div></a>
  </article>`;
}
function spark(vals, color = "#c6a56b") {
  const max = Math.max(...vals), min = Math.min(...vals), pts = vals.map((v, k) => `${(k / (vals.length - 1)) * 90},${32 - ((v - min) / (max - min || 1)) * 28}`).join(" ");
  return `<svg class="spark" viewBox="0 0 90 34" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}
const splitTitle = (tag, cls, html) => `<${tag} class="${cls} split" data-split>${html}</${tag}>`;

/* ============================ VIEWS ============================ */
function vHome() {
  const fresh = [...ITEMS].sort((a, b) => a.days - b.days).slice(0, 10);
  const spot = ITEMS.find(i => i.feat) || ITEMS[0];
  const chanel = byId("1780-002") || ITEMS[1];
  return `
  <section class="hero">
    <div class="hero-fallback"></div><canvas id="silk" aria-hidden="true"></canvas>
    <div class="wrap">
      <div>
        <div class="eyebrow rv">Authentic designer resale · Michigan</div>
        ${splitTitle("h1", "display", "Luxury, <em>loved</em><br>again.")}
        <p class="rv d2">Hermès, Chanel, Louis Vuitton and more — checked by hand, verified authentic, and guaranteed for life. Hold any piece online in seconds.</p>
        <div class="ctas rv d3"><a class="btn gold" href="#/shop?f=new" data-mag>Shop new arrivals <span class="arrow">→</span></a><a class="btn line" href="#/consign" data-mag>Sell with us</a></div>
      </div>
      <div class="hero-meta rv d4"><div><b data-count="1381">0</b><span>Pieces in the store</span></div><div><b data-count="109">0</b><span>Arrived this week</span></div><div><b>100%</b><span>Authenticity guaranteed</span></div></div>
    </div>
    <div class="scroll-cue" aria-hidden="true"></div>
  </section>

  <div class="marquee" aria-hidden="true"><div class="track">${[...BRANDS, ...BRANDS].map(b => `<span>${b}</span>`).join("")}</div></div>

  <section class="sec light">
    <div class="wrap"><div class="sec-head"><div><div class="eyebrow rv">Just arrived</div>${splitTitle("h2", "title", "New <em>arrivals</em>")}</div>
      <div class="rail-ctl rv"><button data-rail="-1" aria-label="Previous">←</button><button data-rail="1" aria-label="Next">→</button></div></div></div>
    <div class="rail-wrap"><div class="rail" id="rail">${fresh.map(i => pcard(i)).join("")}</div><div class="progress"><i id="railbar"></i></div></div>
    <div class="wrap" style="margin-top:50px"><a class="link" href="#/shop">Shop all 1,381 pieces <span class="arrow">→</span></a></div>
  </section>

  <section class="sec">
    <div class="wrap editorial">
      <div class="visual clip">${art(chanel, "main", true)}
        <div class="float rv d2"><div class="eyebrow" style="margin-bottom:10px">Certificate</div><div style="font:400 20px var(--serif)">CC-2026-${chanel.id}</div><div class="dim" style="font-size:12.5px;margin-top:4px">Verified · 14-point inspection</div></div>
      </div>
      <div>
        <div class="eyebrow rv">Our promise</div>
        ${splitTitle("h2", "title", "Checked <em>by hand</em>, guaranteed for life.")}
        <ol class="checks">
          <li class="rv"><b>01</b><div><strong>Expert inspection</strong><span>Stitching, hardware, date codes and materials checked against references.</span></div></li>
          <li class="rv d1"><b>02</b><div><strong>Third-party verification</strong><span>Every piece over $1,000 is independently verified before it's listed.</span></div></li>
          <li class="rv d2"><b>03</b><div><strong>Digital certificate</strong><span>A unique certificate number travels with your piece — forever.</span></div></li>
        </ol>
        <a class="btn line rv" href="#/item/${chanel.id}" data-mag>See a certificate <span class="arrow">→</span></a>
      </div>
    </div>
  </section>

  <section class="spot">
    <div class="clip" style="position:relative;overflow:hidden">${art(spot, "main", true)}</div>
    <div class="copy">
      <div class="eyebrow rv">Featured piece</div>
      ${splitTitle("h2", "title", `${esc(spot.brand)} <em>${esc(spot.name.split(" in ")[0])}</em>`)}
      <div class="price rv d1">${money(spot.price)}</div>
      <div class="live rv d2"><i></i> ${saves(spot) + 9} people are viewing this piece</div>
      <dl class="rv d2"><dt>Material</dt><dd>${esc(spot.name.split(" in ")[1] || "Leather")}</dd><dt>Hardware</dt><dd>Gold-plated</dd><dt>Condition</dt><dd>${spot.cond} · protective film still on hardware</dd><dt>Includes</dt><dd>Box, dust bag, receipt, certificate</dd></dl>
      <div style="display:flex;gap:10px;flex-wrap:wrap" class="rv d3"><a class="btn gold" href="#/item/${spot.id}" data-mag>View the piece</a><a class="btn line" href="#/appointments" data-mag>Book a visit to see it</a></div>
    </div>
  </section>

  <section class="sec light">
    <div class="wrap">
      <div class="sec-head"><div><div class="eyebrow rv">Shop by category</div>${splitTitle("h2", "title", "Shop by <em>category</em>")}</div></div>
      <div class="cats">
        <a class="cat rv" href="#/shop?c=Handbags">${art(byId("1388-045"), "main", false, "meet")}<div><div class="eyebrow" style="color:var(--champ-2)">${ITEMS.filter(i => i.cat === "Handbags").length * 71} pieces</div><h3>Handbags</h3></div></a>
        <a class="cat rv d1" href="#/shop?c=Shoes">${art(byId("219-010"), "main", false, "meet")}<div><div class="eyebrow" style="color:var(--champ-2)">214 pieces</div><h3>Shoes</h3></div></a>
        <a class="cat rv d2" href="#/shop?c=Accessories">${art(byId("1501-012"), "main", false, "meet")}<div><div class="eyebrow" style="color:var(--champ-2)">186 pieces</div><h3>Accessories</h3></div></a>
        <a class="cat rv d1" href="#/shop?f=sale">${art(byId("1622-004"), "main", false, "meet")}<div><div class="eyebrow" style="color:var(--champ-2)">Up to 40% off</div><h3>Sale</h3></div></a>
        <a class="cat rv d2" href="#/shop?b=Herm%C3%A8s">${art(byId("1501-011"), "main", false, "meet")}<div><div class="eyebrow" style="color:var(--champ-2)">All Hermès</div><h3>Hermès</h3></div></a>
      </div>
    </div>
  </section>

  <section class="sec">
    <div class="wrap">
      <div class="sec-head"><div><div class="eyebrow rv">Reviews · sample</div>${splitTitle("h2", "title", "What <em>customers</em> say")}</div></div>
      <div class="quotes">
        <div class="quote rv"><div class="stars">★★★★★</div><p>"Found my dream Evelyne and reserved it from my phone on the way over. Seamless."</p><span class="dim">Sample client · Birmingham</span></div>
        <div class="quote rv d1"><div class="stars">★★★★★</div><p>"I consign everything here. Watching my items sell in the portal is addictive."</p><span class="dim">Sample seller · Troy</span></div>
        <div class="quote rv d2"><div class="stars">★★★★★</div><p>"The authenticity certificate gave me total peace of mind on a Kelly."</p><span class="dim">Sample client · Bloomfield Hills</span></div>
      </div>
    </div>
  </section>

  <section class="sec" style="padding-top:0"><div class="wrap">${apptBlock()}</div></section>

  <section class="sec" style="padding-top:0"><div class="wrap" style="text-align:center;max-width:820px">
    <div class="eyebrow rv">New arrival alerts</div>
    ${splitTitle("h2", "title", "Be the first to know when your <em>bag</em> arrives.")}
    <p class="dim rv d1" style="margin-top:20px">Tell us the designer you want. We'll text you as soon as it comes in — before it goes on display.</p>
    <form class="alert-row rv d2" data-form="alert"><select class="field" aria-label="Designer">${BRANDS.map(b => `<option>${b}</option>`).join("")}</select><input class="field" type="tel" required placeholder="Mobile number" aria-label="Mobile number" autocomplete="tel" pattern="[0-9()+\\-. ]{7,20}"><button class="btn gold" data-mag>Notify me</button></form>
  </div></section>`;
}

function apptBlock() {
  const d = new Date(), days = [...Array(7)].map((_, k) => { const x = new Date(d); x.setDate(d.getDate() + k + 1); return x; });
  return `<div class="appt rv">
    <div><div class="eyebrow">Book a visit</div>${splitTitle("h2", "title", "Shop the store, <em>one-on-one.</em>")}
      <p class="dim" style="max-width:440px;margin:22px 0 0">Book a private appointment. We'll have your favorite pieces ready to try, and the store to yourself.</p>
      <p class="dim" style="font-size:13px;margin-top:22px">Address placeholder · Metro Detroit, MI · (248) 882-2833</p></div>
    <div>
      <div class="days" role="group" aria-label="Choose a day">${days.map((x, k) => `<button class="day ${k === 0 ? "on" : ""}" data-day="${k}">${x.toLocaleDateString("en-US", {weekday: "short"})}<b>${x.getDate()}</b></button>`).join("")}</div>
      <div class="slots" role="group" aria-label="Choose a time">${["10:00", "11:00", "12:30", "2:00", "3:30", "5:00"].map((t, k) => `<button class="slot" data-slot="${t}" ${k === 2 ? "disabled" : ""}>${t}</button>`).join("")}</div>
      <button class="btn gold block" style="margin-top:14px" data-book>Request appointment</button>
    </div></div>`;
}

function vShop(q) {
  const f = q.get("f"), c = q.get("c"), b = q.get("b"), s = (q.get("s") || "").toLowerCase().trim(), sort = q.get("sort") || "new", max = +(q.get("max") || 15000);
  let list = ITEMS.filter(i => (!f || (f === "new" && i.days <= 5) || (f === "sale" && i.was) || (f === "saved" && wish.has(i.id))) && (!c || i.cat === c) && (!b || i.brand === b) && i.price <= max && (!s || (i.brand + " " + i.name + " " + i.cat).toLowerCase().includes(s)));
  list.sort(sort === "low" ? (x, y) => x.price - y.price : sort === "high" ? (x, y) => y.price - x.price : (x, y) => x.days - y.days);
  const title = f === "new" ? "New <em>arrivals</em>" : f === "sale" ? "On <em>sale</em>" : f === "saved" ? "Your <em>wishlist</em>" : b ? esc(b) : c ? esc(c) : "Shop <em>all</em>";
  const opt = (k, v, label, n) => { const on = q.get(k) === v; return `<button class="opt ${on ? "on" : ""}" data-q="${k}" data-v="${on ? "" : esc(v)}"><span><i class="box"></i>${label}</span><small>${n}</small></button>`; };
  return `<div class="light">
  <div class="wrap page-hero"><div class="eyebrow rv">${list.length} pieces · updated hourly</div>${splitTitle("h1", "display", title)}</div>
  <div class="wrap shop">
    <aside class="filters" id="filters" aria-label="Filters">
      <div><h4>Category</h4>${["Handbags", "Shoes", "Accessories"].map(x => opt("c", x, x, ITEMS.filter(i => i.cat === x).length)).join("")}</div>
      <div><h4>Designer</h4>${BRANDS.map(x => opt("b", x, x, ITEMS.filter(i => i.brand === x).length)).join("")}</div>
      <div><h4>Show</h4>${opt("f", "new", "New arrivals", ITEMS.filter(i => i.days <= 5).length)}${opt("f", "sale", "On sale", ITEMS.filter(i => i.was).length)}${opt("f", "saved", "Wishlist", wish.size)}</div>
      <div><h4>Max price · <span id="maxv">${money(max)}</span></h4><input class="range" type="range" min="200" max="15000" step="100" value="${max}" id="maxr" aria-label="Maximum price"></div>
      <a class="link" href="#/shop">Clear filters</a>
    </aside>
    <div>
      <div class="shop-bar">
        <form class="search" data-form="search" role="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input name="s" value="${esc(q.get("s") || "")}" placeholder="Search Kelly, Boy bag, size 38…" aria-label="Search the collection" maxlength="80"></form>
        <select class="sel" id="sort" aria-label="Sort"><option value="new" ${sort === "new" ? "selected" : ""}>Newest</option><option value="low" ${sort === "low" ? "selected" : ""}>Price: low to high</option><option value="high" ${sort === "high" ? "selected" : ""}>Price: high to low</option></select>
        <button class="btn ghost sm filter-toggle" data-filters>Filters</button>
      </div>
      ${list.length ? `<div class="pgrid">${list.map((i, k) => pcard(i, `rv d${k % 3}`)).join("")}</div>` : `<div class="empty"><h3 style="color:var(--ink)">Nothing here — yet.</h3><p>Set an alert and we'll text you the moment it arrives.</p><a class="btn dark sm" href="#/">Set an alert</a></div>`}
    </div>
  </div></div>`;
}

function vItem(id) {
  const i = byId(id);
  if (!i) return `<div class="light"><div class="wrap page-hero"><h1 class="display">Found a <em>new home.</em></h1><p class="muted">This piece has sold. <a class="link" href="#/shop">Keep exploring</a></p></div></div>`;
  const similar = ITEMS.filter(x => x.id !== i.id && (x.brand === i.brand || x.cat === i.cat)).slice(0, 4);
  return `<div class="light"><div class="wrap item">
    <div class="gallery">
      <div class="thumbs">${["main", "side", "detail", "top"].map((v, k) => `<button class="${k ? "" : "on"}" data-view="${v}" aria-label="View ${v}">${art(i, v)}</button>`).join("")}</div>
      <div class="stage" id="stage" data-id="${i.id}">${art(i)}<div class="lens" id="lens">${art(i)}</div></div>
    </div>
    <div>
      <div class="crumbs"><a href="#/shop">Shop</a> / <a href="#/shop?b=${encodeURIComponent(i.brand)}">${esc(i.brand)}</a> / ${esc(i.id)}</div>
      <div class="eyebrow">${esc(i.brand)}</div>
      <h1>${esc(i.name)}</h1>
      <div style="display:flex;gap:14px;align-items:baseline;flex-wrap:wrap"><span class="price">${money(i.price)}</span>${i.was ? `<s class="muted">${money(i.was)}</s><span class="tag sale">Sale</span>` : ""}</div>
      <p class="sub">Or 4 interest-free payments of ${money(i.price / 4)} · Taxes calculated at checkout</p>
      <div class="status"><span><i></i>In the store now</span><span>♡ ${saves(i)} saves</span><span>Condition: ${esc(i.cond)}</span>${i.size ? `<span>Size ${esc(i.size)}</span>` : ""}</div>
      <div class="buy"><button class="btn dark" data-add="${i.id}">Add to bag</button><button class="btn ghost" data-reserve="${i.id}">Hold for 48 hours</button></div>
      <button class="btn ghost block" style="margin-top:10px" data-wish="${i.id}">${wish.has(i.id) ? "♥ In your wishlist" : "♡ Add to wishlist"}</button>
      <div class="cert">
        <div class="cert-top"><div><div class="eyebrow">Certificate of authenticity</div><div style="font:400 24px var(--display);margin-top:8px">CC-2026-${esc(i.id)}</div></div><div class="seal">C</div></div>
        <ul><li>Hardware & engraving</li><li>Stitch count & thread</li><li>Date code / serial</li><li>Leather & canvas grain</li><li>Third-party verified</li><li>Lifetime guarantee</li></ul>
      </div>
      <div class="acc">
        <details open><summary>The piece's journey</summary><div class="in"><ol class="journey">
          <li><span>Brought in by a local seller</span><small>${i.days + 6} days ago</small></li>
          <li><span>Checked & verified authentic</span><small>${i.days + 4} days ago</small></li>
          <li><span>Photographed in studio</span><small>${i.days + 1} days ago</small></li>
          <li><span>Put on sale in the store & online</span><small>${i.days ? i.days + " days ago" : "Today"}</small></li>
          <li class="todo"><span>Yours?</span><small></small></li></ol></div></details>
        <details><summary>Details & condition</summary><div class="in">Category: ${esc(i.cat)} · Condition: ${esc(i.cond)} — light signs of wear consistent with careful use, photographed in detail. Message us for a live video of this piece.</div></details>
        <details><summary>Delivery & returns</summary><div class="in">Free pickup at the store. Insured shipping anywhere in the US, signature required ($25). Returns within 7 days if unworn with tags.</div></details>
      </div>
    </div></div>
    <section class="sec" style="padding-top:0"><div class="wrap"><div class="sec-head"><div><div class="eyebrow rv">You may also love</div>${splitTitle("h2", "title", "More <em>like this</em>")}</div></div>
      <div class="pgrid">${similar.map((x, k) => pcard(x, `rv d${k % 3}`)).join("")}</div></div></section></div>`;
}

function vConsign() {
  return `<section class="page-hero"><div class="wrap">
    <div class="eyebrow rv">Sell with Christina's</div>
    ${splitTitle("h1", "display", "Turn your closet<br>into <em>cash.</em>")}
    <p class="dim rv d2" style="max-width:520px;margin-top:26px;font-size:16px">We check, photograph, price and sell your designer pieces — in the store and online. You can follow every step in your own seller account.</p>
  </div></section>
  <section class="sec" style="padding-top:20px"><div class="wrap"><div class="steps4">
    <div class="rv"><b>01</b><h3>Submit</h3><p>Upload a few photos. We reply within 24 hours with an estimate.</p></div>
    <div class="rv d1"><b>02</b><h3>Drop off</h3><p>Book a time online — no lines. Or schedule a home pickup for collections.</p></div>
    <div class="rv d2"><b>03</b><h3>We sell</h3><p>In the store, online and sent to our shoppers within 48 hours.</p></div>
    <div class="rv d3"><b>04</b><h3>Get paid</h3><p>Direct deposit within 2 days of sale, or store credit with a 10% bonus.</p></div>
  </div></div></section>
  <section class="sec" style="padding-top:0"><div class="wrap"><div class="calc rv">
    <div><div class="eyebrow">Earnings calculator</div><h2 class="title">What could your piece <em>earn?</em></h2>
      <input type="range" id="calc" min="200" max="15000" step="50" value="3000" aria-label="Expected selling price">
      <div style="display:flex;justify-content:space-between" class="dim"><span>Selling price</span><b style="color:var(--ivory)" id="calcv">$3,000</b></div>
      <p class="dim" style="font-size:12.5px;margin-top:18px">Sample split: 60% on pieces above $500, 50% below. Final terms set by the store.</p></div>
    <div style="text-align:center"><div class="eyebrow" style="margin-bottom:16px">You receive</div><div class="out" id="calco">$1,800</div><div class="dim" id="calcc" style="margin-top:12px">or $1,980 in store credit</div></div>
  </div></div></section>
  <section class="sec" style="padding-top:0"><div class="wrap" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:60px">
    <div><div class="eyebrow rv">Start here</div>${splitTitle("h2", "title", "Submit your <em>pieces</em>")}
      <div class="pnl rv" style="margin-top:30px"><div class="eyebrow" style="margin-bottom:12px">We accept</div><div class="feed">
        <div><span class="ic">✓</span><span>Handbags, shoes, belts, scarves & small leather goods from leading houses</span></div>
        <div><span class="ic">✓</span><span>Excellent to good condition — authentic pieces only</span></div>
        <div><span class="ic">◷</span><span>90-day listing with automatic markdowns at day 30 and 60</span></div>
        <div><span class="ic">↺</span><span>Unsold? Pick up, extend, or donate — your choice, in one tap</span></div></div></div></div>
    <form class="form rv d1" data-form="consign">
      <div class="two"><label>Full name<input required autocomplete="name" maxlength="80"></label><label>Mobile<input required type="tel" autocomplete="tel" maxlength="20"></label></div>
      <div class="two"><label>Designer<select>${BRANDS.map(b => `<option>${b}</option>`).join("")}<option>Other</option></select></label><label>Item type<select><option>Handbag</option><option>Shoes</option><option>Accessory</option><option>Jewelry</option></select></label></div>
      <label>Tell us about it<textarea rows="3" maxlength="600" placeholder="Model, color, size, condition, box, receipt…"></textarea></label>
      <label class="drop" id="drop" tabindex="0">Drag photos here or click to upload<input type="file" accept="image/*" multiple hidden id="files"><span class="dim" style="display:block;font-size:12px;margin-top:6px;letter-spacing:0;text-transform:none">Images stay on your device in this demo · max 10 · stripped of location data in production</span></label>
      <div class="previews" id="previews"></div>
      <label class="check"><input type="checkbox" required> I agree to the seller agreement and privacy policy</label>
      <button class="btn gold" data-mag>Submit for review <span class="arrow">→</span></button>
    </form></div></section>`;
}
function vAppts() { return `<section class="page-hero"><div class="wrap"><div class="eyebrow rv">By appointment</div>${splitTitle("h1", "display", "A private <em>viewing.</em>")}</div></section><section class="sec" style="padding-top:0"><div class="wrap">${apptBlock()}</div></section>`; }

function vLocked(role) {
  return `<section class="page-hero" style="min-height:60vh;display:grid;place-items:center;text-align:center"><div class="wrap">
    <div class="eyebrow rv">${role === "admin" ? "Store owner" : "Seller account"} · secure sign-in</div>
    ${splitTitle("h1", "display", role === "admin" ? "Owner & staff <em>only.</em>" : "Welcome <em>back.</em>")}
    <p class="dim rv d2" style="margin:24px auto 30px;max-width:460px">Sign in with Face ID or fingerprint${role === "admin" ? ", plus a 6-digit code from your phone" : ""}. You're signed out automatically after 30 minutes away.</p>
    <button class="btn gold rv d3" data-auth="${role}">Sign in securely</button></div></section>`;
}

function vPortal() {
  const mine = ITEMS.filter(i => i.id.startsWith(CONSIGNOR.id + "-")), feat = byId("1388-045");
  const sold = [{n: "Louis Vuitton Neverfull MM", p: 1150, d: "Nov 28"}, {n: "Chanel Ballet Flats, 38", p: 420, d: "Nov 21"}, {n: "Gucci Horsebit Loafers", p: 390, d: "Nov 12"}];
  const bal = Math.round(sold.reduce((s, x) => s + x.p * CONSIGNOR.split, 0));
  const C = 2 * Math.PI * 70, seg = [[.62, "#c6a56b"], [.23, "#e7d2a4"], [.15, "#5b5148"]];
  let off = 0;
  return `<div class="wrap dash">
    <div class="dash-head"><div><div class="eyebrow">Seller #${CONSIGNOR.id} · <span style="color:#8fd0af">● Signed in securely</span></div><h1 class="split" data-split>Good evening, <em style="font-family:var(--serif);color:var(--champ-2)">${CONSIGNOR.first}</em></h1></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn line sm" href="#/consign">+ Submit pieces</a><button class="btn gold sm" data-payout>Request payout</button><button class="btn line sm" data-signout="portal">Sign out</button></div></div>
    <div class="kpis">
      <div class="kpi rv"><span>Available balance</span><b data-count="${bal}" data-money>$0</b><small>Ready to pay out</small>${spark([2, 4, 3, 6, 5, 8, 9])}</div>
      <div class="kpi rv d1"><span>Items in store</span><b data-count="${mine.length}">0</b><small>${mine.reduce((s, i) => s + saves(i), 0)} shopper saves</small>${spark([3, 3, 4, 4, 5, 4, 4])}</div>
      <div class="kpi rv d2"><span>Sold this year</span><b data-count="23">0</b><small>▲ 18% vs 2025</small>${spark([1, 2, 2, 3, 5, 6, 8])}</div>
      <div class="kpi rv d3"><span>Lifetime earnings</span><b data-count="14820" data-money>$0</b><small>Since 2022</small>${spark([2, 3, 5, 6, 8, 9, 11])}</div>
    </div>
    <div class="dgrid"><div>
      <div class="pnl rv"><div class="pnl-h"><h3>Live: ${esc(feat.brand)} ${esc(feat.name.split(" in ")[0])}</h3><span class="pill ok"><i></i>Listed</span></div>
        <div class="timeline"><div class="done">Received</div><div class="done">Authenticated</div><div class="done">Photographed</div><div class="done now">Listed</div><div>Sold</div><div>Paid</div></div>
        <p class="dim" style="font-size:13px;margin:18px 0 0">${saves(feat)} shoppers saved this piece · 3 asked about it this week · next markdown in 28 days (you can opt out).</p></div>
      <div class="pnl rv"><div class="pnl-h"><h3>My pieces</h3><span class="pill mute">${mine.length} active</span></div><div class="scroll-x"><table class="tbl"><thead><tr><th>Piece</th><th>Price</th><th>You earn</th><th>Status</th><th>Saves</th></tr></thead><tbody>
        ${mine.map(i => `<tr><td><div class="itm"><span class="thumb">${art(i)}</span><span>${esc(i.brand)}<small>${esc(i.name)}</small></span></div></td><td>${money(i.price)}</td><td><b>${money(i.price * CONSIGNOR.split)}</b></td><td>${i.id === "1388-048" ? `<span class="pill warn"><i></i>Reserved</span>` : `<span class="pill ok"><i></i>Listed</span>`}</td><td>♡ ${saves(i)}</td></tr>`).join("")}
      </tbody></table></div></div>
      <div class="pnl rv"><div class="pnl-h"><h3>Recently sold</h3></div><div class="scroll-x"><table class="tbl"><thead><tr><th>Piece</th><th>Sold for</th><th>Your share</th><th>Date</th></tr></thead><tbody>
        ${sold.map(s => `<tr><td>${s.n}</td><td>${money(s.p)}</td><td><b style="color:var(--champ-2)">${money(s.p * CONSIGNOR.split)}</b></td><td class="dim">${s.d}</td></tr>`).join("")}</tbody></table></div></div>
    </div><div>
      <div class="pnl rv"><div class="pnl-h"><h3>Earnings, 2026</h3></div>
        <div class="ring"><svg width="170" height="170" viewBox="0 0 170 170">${seg.map(([p, col]) => { const s = `<circle cx="85" cy="85" r="70" fill="none" stroke="${col}" stroke-width="12" stroke-dasharray="${p * C - 3} ${C}" stroke-dashoffset="${-off * C}"/>`; off += p; return s; }).join("")}</svg><div><span><b>$9,640</b><span class="dim" style="font-size:12px">this year</span></span></div></div>
        <div class="legend"><div><span><i style="background:#c6a56b"></i>Paid out</span><span>$5,977</span></div><div><span><i style="background:#e7d2a4"></i>Available</span><span>${money(bal)}</span></div><div><span><i style="background:#5b5148"></i>Pending (reserved)</span><span>$1,446</span></div></div></div>
      <div class="pnl rv"><div class="pnl-h"><h3>Notifications</h3></div><div class="feed">
        <div><span class="ic">✦</span><span><b>Sold!</b> Louis Vuitton Neverfull MM — $690 added.<small>Nov 28 · 2:14 PM</small></span></div>
        <div><span class="ic">◷</span><span>A client reserved your <b>Gucci Ophidia Tote</b>.<small>Today · 11:02 AM</small></span></div>
        <div><span class="ic">♡</span><span>Your <b>Hermès Picotin</b> is trending — ${saves(feat)} saves.<small>Yesterday</small></span></div>
        <div><span class="ic" style="color:#e8a46a;background:rgba(193,122,58,.14)">!</span><span>2 pieces reach 90 days on Dec 20.<small>Choose: pick up · extend · donate</small></span></div></div></div>
      <div class="pnl rv"><div class="pnl-h"><h3>Documents</h3></div>
        <div class="sec-row"><span>Consignor agreement · e-signed</span><span class="pill ok">Signed</span></div>
        <div class="sec-row"><span>2026 earnings statement (tax)</span><span class="pill mute">January</span></div>
        <div class="sec-row"><span>Payout: bank ••4821 (held by payment provider)</span><span class="pill ok">Verified</span></div></div>
    </div></div></div>`;
}

let adminTab = "overview";
function vAdmin() {
  const tabs = [["overview", "Overview"], ["inventory", "Add items"], ["consignors", "Sellers"], ["security", "Security"]];
  return `<div class="wrap dash">
    <div class="dash-head"><div><div class="eyebrow">Store owner · <span style="color:#8fd0af">● Signed in securely</span></div><h1 class="split" data-split>Good morning, <em style="font-family:var(--serif);color:var(--champ-2)">${ADMIN.first}</em></h1></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="pill ok"><i></i>Store open · 3 staff working</span><button class="btn line sm" data-signout="admin">Sign out</button></div></div>
    <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button role="tab" aria-selected="${adminTab === k}" class="${adminTab === k ? "on" : ""}" data-tab="${k}">${l}</button>`).join("")}</div>
    <div id="tabpane">${adminPane()}</div></div>`;
}
function adminPane() {
  if (adminTab === "inventory") return aInventory();
  if (adminTab === "consignors") return aConsignors();
  if (adminTab === "security") return aSecurity();
  return aOverview();
}
function aOverview() {
  const vals = [2.1, 2.6, 2.2, 3.1, 2.9, 3.8, 4.4, 3.2, 3.6, 3.3, 4.1, 4.6, 3.9, 5.2, 4.8, 4.2, 4.9, 5.6, 5.1, 4.7, 5.9, 6.4, 5.5, 6.1, 6.8, 6.2, 7.1, 7.6, 6.9, 8.2];
  const W = 600, Hh = 200, max = 9, pts = vals.map((v, k) => [k / (vals.length - 1) * W, Hh - v / max * Hh]);
  const line = pts.map(p => p.join(",")).join(" ");
  const stale = ITEMS.filter(i => i.days > 35);
  return `<div class="kpis">
      <div class="kpi rv"><span>Sales · last 30 days</span><b data-count="142380" data-money>$0</b><small>▲ 31% vs prior 30</small>${spark(vals.slice(-8))}</div>
      <div class="kpi rv d1"><span>Online orders</span><b data-count="64">0</b><small>▲ new channel</small>${spark([1, 2, 3, 3, 5, 6, 8])}</div>
      <div class="kpi rv d2"><span>Items on hold</span><b data-count="41">0</b><small>78% end in a sale</small>${spark([3, 4, 3, 5, 6, 5, 7])}</div>
      <div class="kpi rv d3"><span>Owed to sellers</span><b data-count="18940" data-money>$0</b><small>Paid out Dec 15</small>${spark([5, 6, 5, 7, 6, 8, 7])}</div></div>
    <div class="dgrid"><div>
      <div class="pnl rv"><div class="pnl-h"><h3>Sales · last 30 days</h3><span class="pill mute" id="tip">Hover the chart</span></div>
        <svg class="chart" id="chart" viewBox="0 -10 ${W} ${Hh + 30}" role="img" aria-label="Revenue trending up over 30 days">
          <defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c6a56b" stop-opacity=".35"/><stop offset="1" stop-color="#c6a56b" stop-opacity="0"/></linearGradient></defs>
          ${[0, 1, 2, 3].map(k => `<line x1="0" x2="${W}" y1="${k * Hh / 3}" y2="${k * Hh / 3}" stroke="#2b2622" stroke-dasharray="2 6"/>`).join("")}
          <polygon points="0,${Hh} ${line} ${W},${Hh}" fill="url(#ag)"/><polyline points="${line}" fill="none" stroke="#e7d2a4" stroke-width="2" stroke-linejoin="round" class="draw"/>
          <line id="cx" x1="0" x2="0" y1="0" y2="${Hh}" stroke="#c6a56b" opacity="0"/><circle id="cd" r="5" fill="#e7d2a4" opacity="0"/>
          ${["Nov 6", "Nov 13", "Nov 20", "Nov 27", "Dec 4"].map((d, k) => `<text x="${k * W / 4}" y="${Hh + 18}" fill="#7a7268" font-size="11" text-anchor="${k === 0 ? "start" : k === 4 ? "end" : "middle"}">${d}</text>`).join("")}
        </svg>
        <div class="bars" style="margin-top:22px"><div>In store · 58%<div class="bar"><i data-w="58"></i></div></div><div>Online checkout · 27%<div class="bar"><i data-w="27"></i></div></div><div>Hold & pick up · 15%<div class="bar"><i data-w="15"></i></div></div></div></div>
      <div class="pnl rv"><div class="pnl-h"><h3>Not selling yet</h3><span class="pill">Suggested price drops</span></div><div class="scroll-x"><table class="tbl"><tbody>
        ${stale.map(i => `<tr><td><div class="itm"><span class="thumb">${art(i)}</span><span>${esc(i.brand)}<small>${esc(i.name)} · ${i.days} days</small></span></div></td><td>${money(i.price)}</td><td style="text-align:right"><button class="btn line sm" data-markdown="${i.id}">−15% → ${money(i.price * .85)}</button></td></tr>`).join("")}
      </tbody></table></div></div>
    </div><div>
      <div class="pnl rv"><div class="pnl-h"><h3>Live activity</h3><span class="live"><i></i>Live</span></div><div class="feed" id="live">
        <div><span class="ic">♡</span><span>A client in Troy saved <b>Hermès Evelyne TPM</b><small>just now</small></span></div>
        <div><span class="ic">◷</span><span>Reservation: <b>Gucci Ophidia Tote</b> · pickup 4 PM<small>3 min ago</small></span></div>
        <div><span class="ic">✦</span><span>Online order <b>#10482</b> · $4,200 · Chanel Boy Bag<small>12 min ago</small></span></div></div></div>
      <div class="pnl rv"><div class="pnl-h"><h3>Needs attention</h3></div><div class="feed">
        <div><span class="ic">6</span><span>New items from sellers to review<small>Oldest: 9 hours</small></span></div>
        <div><span class="ic">4</span><span>Held items to get ready today<small>Next at 12:30</small></span></div>
        <div><span class="ic">12</span><span>Clients waiting on a Hermès alert<small>A Kelly just arrived — notify?</small></span></div></div>
        <button class="btn gold sm block" style="margin-top:20px" data-notify>Notify 12 Hermès clients</button></div>
    </div></div>`;
}
function aInventory() {
  return `<div class="dgrid"><div>
    <div class="pnl rv"><div class="pnl-h"><h3>Add a new item</h3><span class="pill">Shows on the website instantly</span></div>
      <form class="form" data-form="intake">
        <div class="two"><label>Designer<select name="brand">${BRANDS.map(b => `<option>${b}</option>`).join("")}</select></label><label>Style<select name="type"><option value="flap">Flap bag</option><option value="tote">Tote</option><option value="bucket">Bucket</option><option value="kelly">Top handle</option><option value="wallet">Wallet on chain</option><option value="heel">Heels</option><option value="boot">Boots</option></select></label></div>
        <label>Item name<input name="name" required maxlength="80" placeholder="Classic Flap Medium in Black Caviar"></label>
        <div class="two"><label>Price ($)<input name="price" type="number" min="1" max="500000" required placeholder="6200"></label><label>Seller #<input name="cons" required pattern="[0-9]{2,6}" maxlength="6" placeholder="1388"></label></div>
        <div class="two"><label>Color<input name="color" type="color" value="#1b1b1b" style="padding:6px"></label><label>Condition<select name="cond"><option>Never used</option><option>Excellent</option><option>Very good</option><option>Good</option></select></label></div>
        <label>Description<textarea name="desc" rows="3" id="desc" maxlength="600"></textarea></label>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn line sm" data-ai>✦ Write description with AI</button><button class="btn gold sm">Add to store & website</button></div>
      </form></div>
  </div><div>
    <div class="pnl rv"><div class="pnl-h"><h3>Inventory summary</h3></div><div class="bars">
      <div>Handbags · 993<div class="bar"><i data-w="72"></i></div></div><div>Shoes · 214<div class="bar"><i data-w="16"></i></div></div><div>Accessories · 174<div class="bar"><i data-w="12"></i></div></div></div>
      <div class="sec-row" style="margin-top:14px"><span>Listed with photos</span><span class="pill ok">98%</span></div><div class="sec-row"><span>Over 60 days</span><span class="pill warn">37 pieces</span></div><div class="sec-row"><span>Synced to Instagram Shop</span><span class="pill ok">On</span></div></div>
    <div class="pnl rv"><div class="pnl-h"><h3>Recently added</h3></div><div class="feed">${ITEMS.slice(0, 4).map(i => `<div><span class="thumb" style="width:34px;height:34px;border-radius:8px;overflow:hidden;position:relative">${art(i)}</span><span>${esc(i.brand)} · ${esc(i.name)}<small>${money(i.price)} · #${esc(i.id)}</small></span></div>`).join("")}</div></div>
  </div></div>`;
}
function aConsignors() {
  const rows = [["Jennifer M.", "1388", 1158, 4, "ok"], ["Alicia R.", "1780", 8920, 2, "ok"], ["Dana K.", "1796", 2440, 4, "ok"], ["Morgan T.", "1501", 512, 3, "ok"], ["Priya S.", "1622", 0, 1, "warn"]];
  return `<div class="dgrid"><div><div class="pnl rv"><div class="pnl-h"><h3>Sellers</h3><span class="pill mute">412 active</span></div><div class="scroll-x"><table class="tbl"><thead><tr><th>Name</th><th>#</th><th>Balance</th><th>Pieces</th><th>Payout</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td>${r[0]}</td><td class="dim">${r[1]}</td><td><b>${money(r[2])}</b></td><td>${r[3]}</td><td>${r[4] === "ok" ? `<span class="pill ok"><i></i>Bank verified</span>` : `<span class="pill warn"><i></i>Needs W-9</span>`}</td></tr>`).join("")}
  </tbody></table></div></div></div><div>
    <div class="pnl rv"><div class="pnl-h"><h3>New items to review</h3><span class="pill">6 new</span></div><div class="feed" id="subs">
      ${[["Chanel Classic Flap Jumbo", "Sarah L."], ["Hermès Garden Party 36", "Nicole B."], ["Dior Book Tote", "Jess W."]].map((s, k) => `<div data-sub="${k}"><span class="ic">✦</span><span><b>${s[0]}</b> · ${s[1]}<small>4 photos · est. value auto-suggested</small><span style="display:flex;gap:6px;margin-top:10px"><button class="btn gold sm" data-approve="${k}">Approve</button><button class="btn line sm" data-decline="${k}">Decline</button></span></span></div>`).join("")}
    </div></div>
    <div class="pnl rv"><div class="pnl-h"><h3>Next payout run</h3></div><div class="sec-row"><span>Dec 15 · 38 consignors</span><b>$18,940</b></div><div class="sec-row"><span>Method</span><span class="dim">Bank transfer</span></div><div class="sec-row"><span>Approval</span><span class="pill warn">Needs your approval</span></div></div>
  </div></div>`;
}
function aSecurity() {
  const checks = [["Secure connection on every page (the padlock)", "ok"], ["Website blocks harmful code", "ok"], ["Face ID / fingerprint + 6-digit code for staff", "ok"], ["Staff see only what their job needs", "ok"], ["Card numbers never stored on your website", "ok"], ["Blocks bots and password guessing", "ok"], ["Automatic backup every night", "ok"], ["Software kept up to date automatically", "ok"], ["Staff security refresher (once a year)", "warn"]];
  const perms = [["View inventory", 1, 1, 1, 0], ["Edit prices", 1, 1, 0, 0], ["Approve payouts", 1, 0, 0, 0], ["Export client data", 1, 0, 0, 0], ["See own items & earnings", 1, 1, 0, 1]];
  return `<div class="dgrid"><div>
    <div class="pnl rv"><div class="score"><b data-count="96">0</b><div><div class="eyebrow">Security score</div><div class="dim" style="font-size:13px;margin-top:6px">Based on industry security standards · 1 thing to do</div></div></div>
      ${checks.map(([t, s]) => `<div class="sec-row"><span>${t}</span><span class="pill ${s}"><i></i>${s === "ok" ? "On" : "Due Jan 15"}</span></div>`).join("")}</div>
    <div class="pnl rv"><div class="pnl-h"><h3>Who can do what</h3></div><div class="scroll-x"><table class="perm"><thead><tr><th>Action</th><th>Owner</th><th>Manager</th><th>Staff</th><th>Seller</th></tr></thead><tbody>
      ${perms.map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(v => `<td class="${v ? "y" : "n"}">${v ? "●" : "—"}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>
  </div><div>
    <div class="pnl rv"><div class="pnl-h"><h3>Signed-in devices</h3></div><div id="sessions">
      <div class="sec-row"><span>This device · Chrome<small class="dim" style="display:block;font-size:12px">Metro Detroit · now</small></span><span class="pill ok">Current</span></div>
      <div class="sec-row"><span>iPhone · Safari<small class="dim" style="display:block;font-size:12px">Metro Detroit · 2h ago</small></span><button class="btn line sm" data-revoke>Sign out</button></div>
      <div class="sec-row"><span>Register iPad<small class="dim" style="display:block;font-size:12px">Store · 5m ago</small></span><button class="btn line sm" data-revoke>Sign out</button></div></div></div>
    <div class="pnl rv"><div class="pnl-h"><h3>Activity history</h3><span class="pill mute">Can't be edited</span></div><div class="feed">
      <div><span class="ic">✓</span><span>Christina signed in · Face ID + code<small>Today 9:02 AM</small></span></div>
      <div><span class="ic">$</span><span>Price changed: Ferragamo belt $310 → $245 (Maria)<small>Yesterday 4:41 PM</small></span></div>
      <div><span class="ic" style="color:#e8a46a;background:rgba(193,122,58,.14)">!</span><span>Blocked 14 wrong-password attempts from an unknown device<small>Dec 3 · locked for 15 min</small></span></div>
      <div><span class="ic">⇩</span><span>Seller payouts approved by Christina<small>Dec 1</small></span></div></div></div>
  </div></div>`;
}

/* ============================ OVERLAYS ============================ */
const scrim = $("#scrim"), drawer = $("#drawer"), modal = $("#modal");
let lastFocus = null;
function openLayer(el) { lastFocus = document.activeElement; el.classList.add("on"); scrim.classList.add("on"); document.body.classList.add("locked"); setTimeout(() => (el.querySelector("[data-autofocus]") || el.querySelector("button,input,a"))?.focus(), 80); }
function closeLayers() { [drawer, modal, $("#filters")].forEach(e => e && e.classList.remove("on")); scrim.classList.remove("on"); document.body.classList.remove("locked"); lastFocus?.focus?.(); }
function renderBag() {
  const items = bag.map(byId).filter(Boolean), total = items.reduce((s, i) => s + i.price, 0);
  drawer.innerHTML = `<header><h3>Your bag <span class="muted" style="font:400 16px var(--sans)">(${items.length})</span></h3><button class="x" data-close aria-label="Close">✕</button></header>
  <div class="body">${items.length ? items.map(i => `<div class="line-item"><span class="th">${art(i)}</span><div><div class="brand" style="font:700 10px var(--sans);letter-spacing:.2em;text-transform:uppercase;color:var(--ink-3)">${esc(i.brand)}</div><div style="font:500 18px/1.2 var(--serif);margin:4px 0">${esc(i.name)}</div><button class="link" style="font-size:10px" data-remove="${i.id}">Remove</button></div><b>${money(i.price)}</b></div>`).join("") : `<div class="empty"><p>Your bag is empty.</p><a class="btn dark sm" href="#/shop?f=new" data-close>Explore new in</a></div>`}</div>
  ${items.length ? `<footer><div class="row"><span>Subtotal</span><span>${money(total)}</span></div><div class="row muted"><span>Store pickup</span><span>Free</span></div><div class="row total"><span>Total</span><span>${money(total)}</span></div>
  <button class="apple" data-checkout aria-label="Pay with Apple Pay"> Pay</button><button class="btn dark block" data-checkout>Secure checkout</button>
  <p class="muted" style="font-size:12px;text-align:center;margin:0">🔒 Encrypted checkout · Authenticity guaranteed · Pay in 4</p></footer>` : ""}`;
}
function badge(el, n) { el.hidden = !n; if (+el.textContent !== n) { el.textContent = n; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); } }
function counts() { badge($("#wcount"), wish.size); badge($("#bcount"), bag.length); }

let co = {step: 1, ship: "pickup"};
function renderCheckout() {
  const items = bag.map(byId).filter(Boolean), total = items.reduce((s, i) => s + i.price, 0) + (co.ship === "ship" ? 25 : 0);
  modal.className = "modal narrow on";
  const bar = `<div class="steps-co">${[1, 2, 3].map(k => `<i class="${k <= co.step ? "on" : ""}"></i>`).join("")}</div>`;
  if (co.step === 1) modal.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><div class="auth-box" style="text-align:left">${bar}<div class="eyebrow" style="color:var(--champ-3)">Step 1 of 3</div><h3>Delivery</h3>
    <form class="f-light" data-form="co1" style="margin-top:20px"><input required type="email" placeholder="Email for receipt" autocomplete="email" data-autofocus maxlength="120"><input required type="tel" placeholder="Mobile for updates" autocomplete="tel" maxlength="20">
    <label class="choice"><input type="radio" name="ship" value="pickup" ${co.ship === "pickup" ? "checked" : ""}><span><b>Store pickup</b><br><span class="muted" style="font-size:13px">Ready in 2 hours · free</span></span></label>
    <label class="choice"><input type="radio" name="ship" value="ship" ${co.ship === "ship" ? "checked" : ""}><span><b>Insured shipping</b><br><span class="muted" style="font-size:13px">2–3 days · signature required · $25</span></span></label>
    <button class="btn dark block">Continue to payment</button></form></div>`;
  if (co.step === 2) modal.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><div class="auth-box" style="text-align:left">${bar}<div class="eyebrow" style="color:var(--champ-3)">Step 2 of 3</div><h3>Payment</h3>
    <div class="row total" style="border:0;margin:14px 0 18px"><span>Total</span><span>${money(total)}</span></div>
    <button class="apple" data-pay style="width:100%"> Pay</button>
    <div class="auth-note" style="margin:16px 0">or pay by card</div>
    <form class="f-light" data-form="co2"><input inputmode="numeric" placeholder="Card number (demo)" maxlength="19" autocomplete="off"><div class="two" style="gap:12px"><input placeholder="MM / YY" maxlength="7"><input placeholder="CVC" maxlength="4" autocomplete="off"></div><button class="btn dark block">Pay ${money(total)}</button></form>
    <p class="auth-note">🔒 Card details go straight to the payment provider — never stored by Christina's.</p></div>`;
  if (co.step === 3) modal.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><div class="auth-box"><svg class="done-check" viewBox="0 0 110 110"><circle cx="55" cy="55" r="52"/><path d="M34 57l14 14 28-30"/></svg>
    <div class="eyebrow" style="color:var(--champ-3)">Order CC-10483</div><h3>It's yours.</h3><p class="muted">Receipt sent by email & text. ${co.ship === "pickup" ? "We'll text you when it's ready for pickup." : "Tracking arrives within 24 hours."}</p>
    <p class="muted" style="font-size:13px">Behind the scenes: inventory updated everywhere, the consignor was notified, and their balance updated automatically.</p><button class="btn dark" data-close>Continue</button></div>`;
}
function quickView(id) {
  const i = byId(id); if (!i) return;
  modal.className = "modal";
  modal.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><div class="qv">${art(i)}<div class="c"><div class="eyebrow" style="color:var(--champ-3)">${esc(i.brand)}</div><h3 style="font:400 36px/1.05 var(--display);margin:12px 0 16px">${esc(i.name)}</h3>
    <div style="font:400 26px var(--display)">${money(i.price)}</div><p class="muted" style="font-size:13.5px">Condition: ${esc(i.cond)} · Certificate CC-2026-${esc(i.id)}</p>
    <div class="buy" style="margin-top:24px"><button class="btn dark" data-add="${i.id}" data-autofocus>Add to bag</button><a class="btn ghost" href="#/item/${i.id}" data-close>Full details</a></div>
    <p class="muted" style="font-size:13px;margin-top:20px">♡ ${saves(i)} shoppers saved this · In the store now</p></div></div>`;
  openLayer(modal);
}

/* ---------- secure sign-in (demo) ---------- */
let authRole = null;
function authModal(role, step = 1) {
  authRole = role; const who = role === "admin" ? ADMIN : CONSIGNOR;
  modal.className = "modal narrow";
  if (step === 1) modal.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><div class="auth-box"><div class="eyebrow" style="color:var(--champ-3)">${role === "admin" ? "Store owner" : "Seller account"}</div><h3>Sign in securely</h3><p class="muted" style="font-size:14px">Use Face ID or your fingerprint — no password needed.</p>
    <div class="passkey" id="pk"><svg viewBox="0 0 48 48"><path d="M24 6c-8 0-14 6-14 14v4M38 20c0-8-6-14-14-14M16 42c-2-4-3-9-3-14a11 11 0 0 1 22 0c0 3 0 6-1 9M24 22v6c0 5-1 9-3 13M30 28c0 4-1 9-2 12M18 30c0 3-1 6-2 8"/></svg></div>
    <form class="f-light" data-form="auth1"><input type="email" value="${who.email}" aria-label="Email" autocomplete="username webauthn" maxlength="120"><button class="btn dark block" data-autofocus>Sign in with Face ID</button></form>
    <button class="link" style="margin-top:18px;font-size:10px" data-maglink>Email me a one-time sign-in link</button>
    <p class="auth-note">🔒 No passwords · signs you out after 30 min away</p></div>`;
  if (step === 2) modal.innerHTML = `<button class="x" data-close aria-label="Close">✕</button><div class="auth-box"><div class="eyebrow" style="color:var(--champ-3)">Step 2 of 2 · extra security for staff</div><h3>Enter your code</h3><p class="muted" style="font-size:14px">Type the 6-digit code shown on your phone.</p>
    <form data-form="otp"><div class="otp">${[...Array(6)].map((_, k) => `<input inputmode="numeric" maxlength="1" aria-label="Digit ${k + 1}" ${k ? "" : "data-autofocus"} autocomplete="${k ? "off" : "one-time-code"}">`).join("")}</div>
    <button class="btn dark block">Verify</button></form><button class="link" style="margin-top:18px;font-size:10px" data-otpfill>Autofill demo code</button>
    <p class="auth-note">New device · Christina will get an alert</p></div>`;
  if (!modal.classList.contains("on")) openLayer(modal);
}
async function passkey() {
  const pk = $("#pk"); if (!pk) return;
  pk.classList.add("scan"); await sleep(1100); pk.classList.remove("scan"); pk.classList.add("ok"); await sleep(450);
  if (authRole === "admin") return authModal("admin", 2);
  grant("portal");
}
function grant(role) {
  FX.sfx("success");
  sess.set("auth_" + role, {exp: Date.now() + 30 * 60e3});
  closeLayers(); toast(role === "admin" ? "Verified · welcome back, Christina" : "Signed in securely"); go("#/" + role, true);
}

/* ---------- toast ---------- */
function toast(msg) { const t = $("#toast"); t.innerHTML = `<i>✦</i>${esc(msg)}`; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 3000); }

/* ---------- confetti ---------- */
function confetti() {
  FX.sfx("success");
  if (reduced) return;
  const c = $("#confetti"), x = c.getContext("2d"), dpr = Math.min(devicePixelRatio, 2);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr; x.scale(dpr, dpr);
  const cols = ["#c6a56b", "#e7d2a4", "#f6f1e9", "#8e7142"];
  const P = [...Array(140)].map(() => ({x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .45, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3, s: 4 + Math.random() * 6, c: cols[Math.random() * 4 | 0]}));
  const t0 = performance.now();
  (function f(t) { x.clearRect(0, 0, innerWidth, innerHeight); P.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (t - t0 < 3200) requestAnimationFrame(f); else x.clearRect(0, 0, innerWidth, innerHeight); })(t0);
}

/* ============================ CONCIERGE ============================ */
const chat = $("#chat"), msgs = $("#msgs");
let chatStarted = false;
function botSay(html, chips) {
  const t = document.createElement("div"); t.className = "msg bot typing"; t.innerHTML = "<i></i><i></i><i></i>"; msgs.appendChild(t); msgs.scrollTop = msgs.scrollHeight;
  setTimeout(() => { FX.sfx("pop"); t.className = "msg bot"; t.innerHTML = html; msgs.scrollTop = msgs.scrollHeight; setChips(chips); }, reduced ? 50 : 750);
}
function setChips(list) { $("#chips").innerHTML = (list || []).map(c => `<button data-chip="${esc(c)}">${esc(c)}</button>`).join(""); }
const mini = i => `<a class="mini" href="#/item/${i.id}"><span class="th">${art(i)}</span><span><b style="font-weight:600;font-size:13px">${esc(i.brand)}</b><br><span style="font-size:12.5px">${esc(i.name)} · ${money(i.price)}</span></span></a>`;
function answer(raw) {
  const q = raw.toLowerCase();
  const brand = BRANDS.find(b => q.includes(b.toLowerCase().split(" ")[0].normalize("NFD").replace(/[̀-ͯ]/g, "")) || q.includes(b.toLowerCase()));
  const under = q.match(/(?:under|below|less than)\s*\$?\s*([\d,]+)\s*(k)?/);
  if (under) { const lim = +under[1].replace(/,/g, "") * (under[2] ? 1000 : 1); const l = ITEMS.filter(i => i.price <= lim).sort((a, b) => b.price - a.price).slice(0, 3); return botSay(l.length ? `Here are my favorite pieces under ${money(lim)}:${l.map(mini).join("")}` : `Nothing under ${money(lim)} right now — want me to set an alert?`, ["Set an alert", "Show me Hermès"]); }
  if (brand) { const l = ITEMS.filter(i => i.brand === brand).slice(0, 3); return botSay(`We have ${l.length} ${esc(brand)} pieces online right now (and more in the store):${l.map(mini).join("")}`, ["Book a visit", "Is everything authentic?"]); }
  if (/consign|sell|split|earn/.test(q)) return botSay(`Consigning is simple: submit photos, drop off, we sell, you get paid within 2 days of the sale — 60% on pieces over $500. <a class="link" href="#/consign" style="font-size:10px;margin-top:8px">Start selling →</a>`, ["Earnings calculator", "What do you accept?"]);
  if (/calculator/.test(q)) { go("#/consign"); return botSay("Opening the earnings calculator for you ✦"); }
  if (/accept/.test(q)) return botSay("Designer handbags, shoes, belts, scarves and small leather goods in excellent to good condition — authentic only.", ["How does selling work?"]);
  if (/authentic|real|fake|guarantee/.test(q)) return botSay("Every piece is inspected by hand, independently verified over $1,000, and ships with a certificate. If it's ever proven inauthentic, you get a full refund — for life.", ["Show me Chanel", "Bags under $1,500"]);
  if (/book|appoint|viewing|visit|private/.test(q)) return botSay(`I'd love to host you. <a class="link" href="#/appointments" style="font-size:10px;margin-top:8px">Choose a time →</a>`, ["What are your hours?"]);
  if (/hour|open|where|address|located/.test(q)) return botSay("Mon–Fri 10–6, Sat 10–5, closed Sunday (sample hours). Call or text (248) 882-2833.", ["Book a visit"]);
  if (/alert|notify/.test(q)) { setTimeout(() => go("#/"), 400); return botSay("Scroll to “New arrival alerts” on the home page — add your designer and mobile, and we'll text you first."); }
  if (/hello|hi|hey/.test(q)) return botSay("Hello! What are you hunting for today?", ["Show me Hermès", "Bags under $1,500"]);
  return botSay("Great question — I'll have Christina follow up personally. Meanwhile, I can search the collection, explain how selling works, or book a visit.", ["Show me Hermès", "How does selling work?", "Book a visit"]);
}
function userSay(text) { const m = document.createElement("div"); m.className = "msg me"; m.textContent = text; msgs.appendChild(m); answer(text); }
function toggleChat(force) {
  const on = force ?? !chat.classList.contains("on"); chat.classList.toggle("on", on); $("#conciergeBtn").setAttribute("aria-expanded", on);
  if (on && !chatStarted) { chatStarted = true; botSay("Hi! Welcome to Christina's ✦ I can help you find a piece, check prices, or book a visit.", ["Show me Hermès", "Bags under $1,500", "How does selling work?", "Is everything authentic?"]); }
  if (on) setTimeout(() => $("#chatIn").focus(), 300);
}

/* ============================ EFFECTS ============================ */
let stopSilk = null;
function silk(canvas) {
  const gl = canvas.getContext("webgl", {antialias: false, alpha: false, powerPreference: "low-power"});
  if (!gl) { canvas.remove(); return () => {}; }
  const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const fs = `precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
  void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv;p.x*=r.x/r.y;float s=t*.05;
   vec2 q=vec2(fbm(p*1.1+s),fbm(p*1.1-s+3.7));
   float f=fbm(p*1.5+q*1.9+vec2(s*.8,-s*.6));
   float fold=sin((p.x*1.3+p.y*2.1)*3.2+f*7.5+t*.16);
   float sheen=pow(fold*.5+.5,9.);
   float soft=pow(fold*.5+.5,2.5)*.25;
   vec2 mp=m;mp.x*=r.x/r.y;float glow=exp(-3.*distance(p,mp));
   vec3 base=mix(vec3(.03,.026,.023),vec3(.16,.11,.065),smoothstep(.2,.95,f));
   vec3 col=base+vec3(.92,.79,.55)*(sheen*(.5+.7*glow)+soft*.35)+vec3(.3,.2,.1)*glow*.25;
   col*=smoothstep(1.3,.2,distance(uv,vec2(.66,.58)));
   gl_FragColor=vec4(col,1.);}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { canvas.remove(); return () => {}; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, "r"), uT = gl.getUniformLocation(pr, "t"), uM = gl.getUniformLocation(pr, "m");
  let raf, vis = true, mx = .7, my = .6, tx = .7, ty = .6; const t0 = performance.now();
  const size = () => { const d = Math.min(devicePixelRatio, 1.5); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; gl.viewport(0, 0, canvas.width, canvas.height); };
  const mv = e => { const b = canvas.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width; ty = 1 - (e.clientY - b.top) / b.height; };
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !reduced) loop(); });
  const frame = now => { mx += (tx - mx) * .05; my += (ty - my) * .05; gl.uniform2f(uR, canvas.width, canvas.height); gl.uniform1f(uT, (now - t0) / 1000 + 20); gl.uniform2f(uM, mx, my); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const loop = () => { cancelAnimationFrame(raf); const f = now => { if (!vis || document.hidden) return; frame(now); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  size(); frame(t0 + 8000); addEventListener("resize", size); addEventListener("pointermove", mv); io.observe(canvas);
  document.addEventListener("visibilitychange", loop);
  if (!reduced) loop();
  return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", size); removeEventListener("pointermove", mv); document.removeEventListener("visibilitychange", loop); };
}

function splitWords(root) {
  let k = 0;
  const walk = node => [...node.childNodes].forEach(ch => {
    if (ch.nodeType === 3) {
      const frag = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(" ")); return; }
        const o = document.createElement("span"); o.className = "w"; const i = document.createElement("span"); i.textContent = w; i.style.transitionDelay = (k++ * .07) + "s"; o.appendChild(i); frag.appendChild(o);
      });
      ch.replaceWith(frag);
    } else if (ch.nodeType === 1 && ch.tagName !== "BR") walk(ch);
  });
  walk(root);
}
let io;
function observe() {
  io?.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const el = e.target; el.classList.add("in"); io.unobserve(el);
    $$("[data-count]", el.matches("[data-count]") ? el.parentElement : el).forEach(countUp);
    $$("[data-w]", el).forEach(b => b.style.width = b.dataset.w + "%");
  }), {threshold: .12, rootMargin: "0px 0px -6% 0px"});
  $$("[data-split]").forEach(el => { if (!el.dataset.done) { splitWords(el); el.dataset.done = 1; } });
  $$(".rv,.split,.clip,.hero-meta,.kpi,.pnl").forEach(el => io.observe(el));
}
function countUp(el) {
  if (el.dataset.counted) return; el.dataset.counted = 1;
  const end = +el.dataset.count, isMoney = "money" in el.dataset, fmt = v => isMoney ? money(v) : Math.round(v).toLocaleString("en-US");
  if (reduced) return el.textContent = fmt(end);
  const t0 = performance.now(), d = 1600;
  (function f(t) { const p = Math.min((t - t0) / d, 1), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(end * e); if (p < 1) requestAnimationFrame(f); })(t0);
}

/* cursor + magnetic + tilt */
const cur = $("#cursor"), dot = $("#cursorDot");
let cx = innerWidth / 2, cy = innerHeight / 2, rx = cx, ry = cy;
if (fine && !reduced) {
  addEventListener("pointermove", e => { cx = e.clientX; cy = e.clientY; dot.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`; });
  (function f() { rx += (cx - rx) * .16; ry += (cy - ry) * .16; cur.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(f); })();
  document.addEventListener("pointerover", e => {
    const v = e.target.closest(".pcard .frame,.cat"), h = e.target.closest("a,button,input,select,label,summary,[data-chip]");
    cur.classList.toggle("view", !!v); cur.classList.toggle("hover", !v && !!h);
  });
  document.addEventListener("pointermove", e => {
    const m = e.target.closest("[data-mag]");
    $$("[data-mag].magging").forEach(x => { if (x !== m) { x.style.transform = ""; x.classList.remove("magging"); } });
    if (m) { const b = m.getBoundingClientRect(); m.classList.add("magging"); m.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * .25}px,${(e.clientY - b.top - b.height / 2) * .35}px)`; }
    const fr = e.target.closest(".pcard .frame");
    $$(".pcard .frame.tilting").forEach(x => { if (x !== fr) { x.style.transform = ""; x.classList.remove("tilting"); } });
    if (fr) { const b = fr.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height; fr.classList.add("tilting"); fr.style.transform = `rotateY(${(px - .5) * 9}deg) rotateX(${(.5 - py) * 9}deg)`; fr.style.setProperty("--mx", px * 100 + "%"); fr.style.setProperty("--my", py * 100 + "%"); }
  }, {passive: true});
} else { cur.remove(); dot.remove(); }

/* header */
let lastY = 0;
addEventListener("scroll", () => {
  const y = scrollY, h = $("#hdr");
  h.classList.toggle("scrolled", y > 30);
  h.classList.toggle("hide", y > 500 && y > lastY && !$("#nav").classList.contains("open"));
  lastY = y;
}, {passive: true});

/* ============================ BINDINGS PER VIEW ============================ */
function bind() {
  const sc = $("#silk"); if (sc) stopSilk = silk(sc);
  const rail = $("#rail");
  if (rail) {
    const upd = () => { $("#railbar").style.width = Math.max(12, (rail.scrollLeft + rail.clientWidth) / rail.scrollWidth * 100) + "%"; };
    rail.addEventListener("scroll", upd, {passive: true}); upd();
    let down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
    addEventListener("pointerup", () => { down = false; rail.classList.remove("drag"); });
    rail.addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 5) { moved = true; rail.classList.add("drag"); } rail.scrollLeft = sl - dx; });
    rail.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }
  const maxr = $("#maxr"); if (maxr) { maxr.oninput = () => $("#maxv").textContent = money(maxr.value); maxr.onchange = () => setQ("max", maxr.value); }
  const so = $("#sort"); if (so) so.onchange = () => setQ("sort", so.value);
  const calc = $("#calc");
  if (calc) { const u = () => { const v = +calc.value, o = v * (v >= 500 ? .6 : .5); $("#calcv").textContent = money(v); $("#calco").textContent = money(o); $("#calcc").textContent = `or ${money(o * 1.1)} in store credit`; calc.style.setProperty("--p", ((v - 200) / 14800 * 100) + "%"); }; calc.oninput = u; u(); }
  const stage = $("#stage");
  if (stage && fine) {
    const lens = $("#lens"), inner = lens.firstElementChild;
    stage.addEventListener("pointermove", e => { const b = stage.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; lens.style.left = x - 95 + "px"; lens.style.top = y - 95 + "px"; inner.style.left = -(x / b.width * inner.offsetWidth - 95) + "px"; inner.style.top = -(y / b.height * inner.offsetHeight - 95) + "px"; });
  }
  const drop = $("#drop"), files = $("#files");
  if (drop) {
    const show = fl => { const pv = $("#previews"); [...fl].filter(f => f.type.startsWith("image/") && f.size < 15e6).slice(0, 10).forEach(f => { const img = new Image(); img.alt = "Upload preview"; img.src = URL.createObjectURL(f); img.onload = () => URL.revokeObjectURL(img.src); pv.appendChild(img); }); };
    drop.addEventListener("dragover", e => { e.preventDefault(); drop.classList.add("over"); });
    drop.addEventListener("dragleave", () => drop.classList.remove("over"));
    drop.addEventListener("drop", e => { e.preventDefault(); drop.classList.remove("over"); show(e.dataTransfer.files); });
    files.onchange = () => show(files.files);
    drop.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); files.click(); } });
  }
  const chart = $("#chart");
  if (chart) {
    const vals = [2.1, 2.6, 2.2, 3.1, 2.9, 3.8, 4.4, 3.2, 3.6, 3.3, 4.1, 4.6, 3.9, 5.2, 4.8, 4.2, 4.9, 5.6, 5.1, 4.7, 5.9, 6.4, 5.5, 6.1, 6.8, 6.2, 7.1, 7.6, 6.9, 8.2];
    chart.addEventListener("pointermove", e => { const b = chart.getBoundingClientRect(), k = Math.round((e.clientX - b.left) / b.width * 29), x = k / 29 * 600, y = 200 - vals[k] / 9 * 200; $("#cx").setAttribute("x1", x); $("#cx").setAttribute("x2", x); $("#cx").setAttribute("opacity", .5); $("#cd").setAttribute("cx", x); $("#cd").setAttribute("cy", y); $("#cd").setAttribute("opacity", 1); const d = new Date(2026, 10, 5 + k); $("#tip").textContent = `${d.toLocaleDateString("en-US", {month: "short", day: "numeric"})} · ${money(vals[k] * 1000)}`; });
    const live = $("#live"), ev = [["♡", "A client in Birmingham saved <b>Chanel Boy Bag</b>"], ["◷", "New reservation: <b>Hermès Picotin</b>"], ["✦", "Online order <b>#10484</b> · $1,350"], ["◎", "<b>38 people</b> are browsing the site"], ["✉", "New item from a seller: <b>Hermès Birkin 30</b>"]];
    let n = 0; later(() => { if (!document.body.contains(live)) return; const d = document.createElement("div"); const [ic, t] = ev[n++ % ev.length]; d.innerHTML = `<span class="ic">${ic}</span><span>${t}<small>just now</small></span>`; d.style.animation = "msg .6s var(--ease)"; live.prepend(d); [...live.children].slice(4).forEach(x => x.remove()); }, 4200);
  }
  observe();
}
function setQ(k, v) { const [p, qs] = location.hash.split("?"); const q = new URLSearchParams(qs || ""); v ? q.set(k, v) : q.delete(k); go((p || "#/shop") + "?" + q, true); }

/* ============================ ROUTER ============================ */
let first = true, busy = false;
function render() {
  timers.forEach(clearInterval); timers = []; stopSilk?.(); stopSilk = null;
  const h = location.hash.slice(1) || "/", [path, qs] = h.split("?"), q = new URLSearchParams(qs || ""), p = path.split("/").filter(Boolean);
  let html, role = "shop";
  if (p[0] === "shop") html = vShop(q);
  else if (p[0] === "item") html = vItem(decodeURIComponent(p[1] || ""));
  else if (p[0] === "consign") html = vConsign();
  else if (p[0] === "appointments") html = vAppts();
  else if (p[0] === "portal") { role = "portal"; html = sess.get("auth_portal") ? vPortal() : vLocked("portal"); }
  else if (p[0] === "admin") { role = "admin"; html = sess.get("auth_admin") ? vAdmin() : vLocked("admin"); }
  else html = vHome();
  $("#app").innerHTML = html;
  document.title = (p[0] === "item" && byId(p[1]) ? byId(p[1]).brand + " " + byId(p[1]).name + " — " : "") + "Christina's Consignments";
  $$(".roles button").forEach(b => b.classList.toggle("on", b.dataset.role === role));
  $$("nav.main a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + h));
  $("#nav").classList.remove("open"); $("#burger").setAttribute("aria-expanded", "false");
  counts(); bind();
  if ((p[0] === "portal" || p[0] === "admin") && !sess.get("auth_" + p[0])) setTimeout(() => authModal(p[0]), first ? 1900 : 700);
}
let soft = false;
function go(href, quiet) { soft = !!quiet; if (location.hash === href) render(); else location.hash = href; }
let morphFrom = null;
document.addEventListener("click", e => { const f = e.target.closest(".pcard .frame,.mini"); morphFrom = f && f.classList.contains("frame") ? f : null; }, true);
async function route() {
  if (first || reduced || soft) { soft = false; render(); if (!first) scrollTo(0, 0); return; }
  if (busy) return; busy = true;
  const toItem = location.hash.startsWith("#/item/");
  if (toItem && morphFrom && document.startViewTransition && document.body.contains(morphFrom)) {
    FX.sfx("whoosh"); morphFrom.style.viewTransitionName = "piece";
    const vt = document.startViewTransition(() => { morphFrom = null; closeLayers(); render(); scrollTo(0, 0); const st = $("#stage"); if (st) st.style.viewTransitionName = "piece"; });
    try { await vt.finished; } catch {} const st = $("#stage"); if (st) st.style.viewTransitionName = ""; busy = false; return;
  }
  morphFrom = null; FX.sfx("whoosh");
  const c = $("#curtain"); c.className = "curtain in"; await sleep(560);
  closeLayers(); render(); scrollTo(0, 0);
  c.className = "curtain out"; await sleep(650); c.className = "curtain"; busy = false;
}
addEventListener("hashchange", route);

/* ============================ GLOBAL EVENTS ============================ */
document.addEventListener("click", e => {
  const t = e.target.closest("[data-wish],[data-add],[data-reserve],[data-remove],[data-checkout],[data-close],[data-quick],[data-role],[data-role-link],[data-rail],[data-filters],[data-q],[data-day],[data-slot],[data-book],[data-auth],[data-signout],[data-payout],[data-markdown],[data-tab],[data-view],[data-pay],[data-otpfill],[data-maglink],[data-ai],[data-notify],[data-approve],[data-decline],[data-revoke],[data-chip]");
  if (!t) return;
  const d = t.dataset;
  if (d.wish) { e.preventDefault(); wish.has(d.wish) ? wish.delete(d.wish) : wish.add(d.wish); store.set("wish", [...wish]); counts(); const on = wish.has(d.wish); $$(`[data-wish="${d.wish}"]`).forEach(b => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); if (!b.classList.contains("wish")) b.textContent = on ? "♥ In your wishlist" : "♡ Add to wishlist"; }); if (on) { FX.burst(t); FX.sfx("heart"); FX.buzz(10); } toast(on ? "Saved — we'll tell you if the price drops" : "Removed from wishlist"); return; }
  if (d.add) { const src = t.closest(".qv")?.querySelector(".art") || $("#stage .art") || $(`.pcard .frame[href="#/item/${d.add}"] .art`); if (!bag.includes(d.add)) bag.push(d.add); store.set("bag", bag); FX.sfx("chime"); FX.buzz(12); const go2 = () => { counts(); renderBag(); openLayer(drawer); }; if (src) { const p = FX.fly(src, $("#bagbtn")); closeLayers(); p.then(() => setTimeout(go2, 150)); } else { closeLayers(); go2(); } return; }
  if (d.reserve) { toast("Reserved for 48 hours · we've texted you a confirmation"); return; }
  if (d.remove) { bag = bag.filter(x => x !== d.remove); store.set("bag", bag); counts(); renderBag(); return; }
  if ("checkout" in d) { drawer.classList.remove("on"); co = {step: 1, ship: "pickup"}; renderCheckout(); openLayer(modal); return; }
  if ("pay" in d) { co.step = 3; bag = []; store.set("bag", bag); counts(); renderCheckout(); confetti(); return; }
  if ("close" in d) { closeLayers(); return; }
  if (d.quick) { quickView(d.quick); return; }
  if (d.role) { go(d.role === "shop" ? "#/" : "#/" + d.role); return; }
  if (d.roleLink) { e.preventDefault(); go("#/" + d.roleLink); return; }
  if (d.rail) { const r = $("#rail"); r.scrollBy({left: +d.rail * r.clientWidth * .8, behavior: reduced ? "auto" : "smooth"}); return; }
  if ("filters" in d) { openLayer($("#filters")); return; }
  if (d.q) { setQ(d.q, d.v); return; }
  if (d.day) { $$(".day").forEach(x => x.classList.toggle("on", x === t)); return; }
  if (d.slot) { $$(".slot").forEach(x => x.classList.toggle("on", x === t)); return; }
  if ("book" in d) { const s = $(".slot.on"); if (!s) return toast("Choose a time first"); const day = $(".day.on"); toast(`Requested ${day.textContent.replace(/(\D+)(\d+)/, "$1 $2")} at ${s.dataset.slot} · confirmation by text`); confetti(); return; }
  if (d.auth) { authModal(d.auth); return; }
  if (d.signout) { sess.del("auth_" + d.signout); toast("Signed out securely"); go("#/"); return; }
  if ("payout" in d) { toast("Payout requested · arrives by direct deposit in 1–2 business days"); confetti(); return; }
  if (d.markdown) { const i = byId(d.markdown); if (i) { i.was = i.was || i.price; i.price = Math.round(i.price * .85); i.days = 0; toast(`${i.brand} now ${money(i.price)} · ${saves(i)} shoppers who saved it were notified`); go(location.hash, true); } return; }
  if (d.tab) { adminTab = d.tab; $$(".tabs button").forEach(b => { b.classList.toggle("on", b === t); b.setAttribute("aria-selected", b === t); }); $("#tabpane").innerHTML = adminPane(); bind(); return; }
  if (d.view) { $$(".thumbs button").forEach(b => b.classList.toggle("on", b === t)); const i = byId($("#stage").dataset.id); $("#stage").firstElementChild.outerHTML = art(i, d.view); $("#lens").innerHTML = art(i, d.view); return; }
  if ("otpfill" in d) { const ins = $$(".otp input"); "482913".split("").forEach((n, k) => setTimeout(() => { ins[k].value = n; ins[k].focus(); if (k === 5) setTimeout(() => grant("admin"), 450); }, k * 120)); return; }
  if ("maglink" in d) { toast("One-time link sent · expires in 10 minutes"); return; }
  if ("ai" in d) { const f = t.closest("form"), b = f.brand.value, n = f.name.value || "piece", out = $("#desc"), txt = `${b} ${n}, in ${f.cond.value.toLowerCase()} condition. Hand-inspected and authenticated by Christina's, with a certificate of authenticity. Corners, hardware and interior photographed in detail — a timeless addition to any collection.`; out.value = ""; let k = 0; const iv = setInterval(() => { out.value = txt.slice(0, k += 3); if (k >= txt.length) clearInterval(iv); }, 16); return; }
  if ("notify" in d) { toast("12 clients texted about the new Hermès Kelly"); t.disabled = true; t.textContent = "Sent ✓"; return; }
  if (d.approve || d.decline) { const row = t.closest("[data-sub]"); row.style.transition = ".5s"; row.style.opacity = 0; setTimeout(() => row.remove(), 500); toast(d.approve ? "Approved · drop-off link sent to the seller" : "Declined politely · seller notified"); return; }
  if ("revoke" in d) { const r = t.closest(".sec-row"); r.style.opacity = .35; t.outerHTML = `<span class="pill warn">Signed out</span>`; toast("That device has been signed out"); return; }
  if (d.chip) { userSay(d.chip); return; }
});
document.addEventListener("submit", e => {
  const f = e.target.closest("[data-form]"); if (!f) return; e.preventDefault();
  const k = f.dataset.form;
  if (k === "search") return setQ("s", f.s.value.trim().slice(0, 80));
  if (k === "alert") { toast(`Alert set · we'll text you when ${f.querySelector("select").value} arrives`); f.reset(); return; }
  if (k === "consign") { toast("Submitted · Christina's team will reply within 24 hours"); confetti(); f.reset(); $("#previews").innerHTML = ""; return; }
  if (k === "auth1") { passkey(); return; }
  if (k === "otp") { const code = $$(".otp input").map(i => i.value).join(""); if (!/^\d{6}$/.test(code)) return toast("Enter all 6 digits"); grant("admin"); return; }
  if (k === "co1") { co.ship = f.ship.value; co.step = 2; renderCheckout(); return; }
  if (k === "co2") { co.step = 3; bag = []; store.set("bag", bag); counts(); renderCheckout(); confetti(); return; }
  if (k === "intake") {
    const fd = new FormData(f), price = Math.min(+fd.get("price"), 500000), cons = String(fd.get("cons")).replace(/\D/g, "").slice(0, 6);
    const n = {id: `${cons}-${100 + (hash(String(Date.now())) % 900)}`, brand: String(fd.get("brand")), name: String(fd.get("name")).slice(0, 80), cat: ["heel", "boot"].includes(fd.get("type")) ? "Shoes" : "Handbags", type: String(fd.get("type")), mat: fd.get("type") === "flap" ? "quilt" : undefined, color: /^#[0-9a-f]{6}$/i.test(fd.get("color")) ? fd.get("color") : "#1b1b1b", hw: "gold", price, cond: String(fd.get("cond")), days: 0};
    ITEMS.unshift(n); added.unshift(n); added = added.slice(0, 12); store.set("added", added);
    toast("Published · now in your store system and on the website"); confetti(); f.reset(); return;
  }
});
$("#chatForm").addEventListener("submit", e => { e.preventDefault(); const v = $("#chatIn").value.trim().slice(0, 200); if (!v) return; $("#chatIn").value = ""; userSay(v); });
document.addEventListener("input", e => { if (e.target.matches(".otp input")) { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 1); if (e.target.value) e.target.nextElementSibling?.focus(); } });
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeLayers(); toggleChat(false); }
  if (e.key === "Backspace" && e.target.matches(".otp input") && !e.target.value) e.target.previousElementSibling?.focus();
});
$("#bagbtn").onclick = () => { renderBag(); openLayer(drawer); };
scrim.onclick = closeLayers;
$("#burger").onclick = () => { const n = $("#nav"), on = !n.classList.contains("open"); n.classList.toggle("open", on); $("#burger").setAttribute("aria-expanded", on); };
$("#conciergeBtn").onclick = () => toggleChat();
$("#chatClose").onclick = () => toggleChat(false);

/* ============================ BOOT ============================ */
render(); first = false;
const loader = $("#loader"), pct = $("#pct");
if (reduced) { loader.remove(); document.body.classList.remove("locked", "booting"); }
else {
  const t0 = performance.now();
  (function f(t) { const p = Math.min((t - t0) / 1500, 1); pct.textContent = Math.round(p * 100); if (p < 1) requestAnimationFrame(f); else FX.gate(() => { loader.classList.add("done"); document.body.classList.remove("locked", "booting"); setTimeout(() => loader.remove(), 1200); }); })(t0);
}
})();
