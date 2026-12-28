// Drawings: rig, drill bit and the rock symbols used on geological logs
const uri = s => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const rock = (w,h,b) => uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" fill="none" stroke="#1d1712" stroke-width="1.6">${b}</svg>`);
const dots = (c,r) => `<g fill="${c}" stroke="none"><circle cx="6" cy="7" r="${r}"/><circle cx="23" cy="13" r="${r}"/><circle cx="12" cy="23" r="${r}"/></g>`;
const ROCK = [
  ["#f3cd57", rock(34,30,dots("#1d1712",1.8))],
  ["#ea9a74", rock(60,34,`<path d="M4 10h16M34 27h16"/><path d="M38 6q6 8 12 0M8 24q6 8 12 0"/>`)],
  ["#93bda8", rock(52,24,`<path d="M2 6h22M30 6h14M12 18h28"/>`)],
  ["#7db7dc", rock(72,44,`<path d="M0 1h72M0 23h72M18 1v22M54 23v21"/>`)],
  ["#c9aedd", rock(72,44,`<path d="M0 1h72M0 23h72M24 1l-10 22M60 23l-10 22"/>`)],
  ["#e3d8c4", rock(40,40,`<path d="M10 5v10M5 10h10M30 25v10M25 30h10"/>`)],
  ["#33231a", rock(34,30,dots("#f3cd57",2.6))],
  ["#efb3a6", rock(44,32,`<path d="M4 8l8 6 8-6M26 24l8 6 8-6"/>`)]
];
const CASING = {1:84,2:66,3:48,4:36, 5:26};
const RIG = `<svg class="rig" viewBox="0 0 230 430" aria-hidden="true" fill="none" stroke="#1d1712" stroke-width="5" stroke-linejoin="round"><path fill="#fff" d="M52 330 98 34h34l46 296z"/><path d="M59 285h112M66 240h98M73 195h84M80 150h70M87 105h56M93 66h44M59 285l105-45M171 285 66 240M66 240l91-45M164 240l-91-45M73 195l77-45M157 195l-77-45M80 150l63-45M150 150l-63-45M87 105l50-39M143 105 93 66" stroke-width="3"/><path fill="#d9412f" d="M88 16h54v20H88z"/><path d="M115 36v300" stroke-width="7"/><path fill="#d9412f" d="M98 176h34v34H98z"/><path fill="#1d1712" d="M18 330h194v18H18z"/><path d="M34 348v82M196 348v82M34 430l60-82M196 430l-60-82"/><path fill="#fff" d="M150 286h56v44h-56z"/><path d="M162 298h16v14h-16z" fill="#a9dcec" stroke-width="3"/><path fill="#1d1712" d="M88 372h54v58H88z"/></svg>`;
const BIT = `<svg class="bit" viewBox="0 0 66 78" aria-hidden="true"><path d="M26 0h14v24H26z" fill="#1d1712"/><path d="M12 24h42l6 22H6z" fill="#d9412f" stroke="#1d1712" stroke-width="4"/><path d="M6 46h18l-3 26-12-7zM24 46h18l-3 30H27zM42 46h18l-3 19-12 7z" fill="#fff" stroke="#1d1712" stroke-width="4" stroke-linejoin="round"/></svg>`;
