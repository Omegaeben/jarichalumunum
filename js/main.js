// WhatsApp number that receives enquiries (country code first, digits only)
const WHATSAPP = "263772318431";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const waLink = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

$("#year").textContent = new Date().getFullYear();
$$("[data-wa]").forEach(a => { a.href = waLink("Hello Jaricha, I'd like a quote for aluminium windows or doors."); });

/* Menu */
const menuBtn = $(".menu-btn"), nav = $("#nav");
const setMenu = open => { nav.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); };
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
});

/* Highlight the section being read */
const spy = new IntersectionObserver(entries => entries.forEach(e => {
  const link = $(`.nav a[href="#${e.target.id}"]:not(.btn)`);
  if (link) link.classList.toggle("on", e.isIntersecting);
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach(s => spy.observe(s));

/* Hero glass: reflection follows the pointer */
const frame = $("#frame");
$(".hero").addEventListener("pointermove", e => {
  if (e.pointerType === "mouse") frame.style.setProperty("--glint", `${(e.clientX / innerWidth - .5) * -90}%`);
});

/* Product drawings: open on hover or focus; on touch screens, open once as they scroll in */
$$(".card").forEach(card => {
  const live = on => card.classList.toggle("live", on);
  card.addEventListener("pointerenter", () => live(true));
  card.addEventListener("pointerleave", () => live(false));
  card.addEventListener("focusin", () => live(true));
  card.addEventListener("focusout", () => live(false));
});
if (matchMedia("(hover: none)").matches) {
  const io = new IntersectionObserver(entries => entries.forEach(e => e.target.classList.toggle("live", e.isIntersecting)),
    { rootMargin: "-30% 0px -30% 0px" });
  $$(".card").forEach(c => io.observe(c));
}

/* Gallery */
const shots = $$(".gallery button"), box = $("#lightbox");
let current = 0;
const visible = () => shots.filter(s => !s.hidden);
function show(i) {
  const list = visible();
  current = (i + list.length) % list.length;
  const img = $("img", list[current]);
  $("#lb-img").src = img.src;
  $("#lb-img").alt = img.alt;
  $("#lb-cap").textContent = $("span", list[current]).textContent;
  $(".lb-nav").hidden = list.length < 2;
  if (!box.open) box.showModal();
}
function filter(cat) {
  $$(".filters button").forEach(b => b.setAttribute("aria-pressed", b.dataset.filter === cat));
  shots.forEach(s => { s.hidden = cat !== "all" && s.dataset.cat !== cat; });
}
$$(".filters button").forEach(b => b.addEventListener("click", () => filter(b.dataset.filter)));
shots.forEach(s => s.addEventListener("click", () => show(visible().indexOf(s))));
$$("[data-open]").forEach(p => p.addEventListener("click", () => {
  filter("all");
  show(shots.findIndex(s => s.dataset.id === p.dataset.open));
}));
$$("[data-step]").forEach(b => b.addEventListener("click", () => show(current + +b.dataset.step)));
$(".lb-close").addEventListener("click", () => box.close());
box.addEventListener("click", e => { if (e.target === box) box.close(); });
box.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") show(current + 1);
  if (e.key === "ArrowLeft") show(current - 1);
});

/* Quote builder. mark = opening symbol, pane = rough panel width used for the drawing */
const TYPES = {
  "sliding-window":   { name: "Sliding window", w: 1500, h: 1200, pane: 900, mark: "slide" },
  "casement":         { name: "Casement or top-hung window", w: 1200, h: 1200, pane: 650, mark: "hinge" },
  "floor-to-ceiling": { name: "Floor-to-ceiling window", w: 2400, h: 2400, pane: 900 },
  "sliding-door":     { name: "Sliding door", w: 2400, h: 2100, pane: 1200, mark: "slide" },
  "folding-door":     { name: "Folding door", w: 3000, h: 2100, pane: 800, mark: "fold" },
  "shopfront":        { name: "Shopfront or office partition", w: 4000, h: 2700, pane: 1200 },
  "shower":           { name: "Shower cubicle", w: 900, h: 1900, pane: 500 },
  "custom":           { name: "Custom frame", w: 1500, h: 2100, pane: 800, mark: "cross" },
  "repairs":          { name: "Installation or repair", w: 1200, h: 1200, pane: 900 },
};
const COLOURS = { "Dark": "#11171B", "Light": "#F4F6F7", "Not sure yet": "#8E9BA5" };
const form = $("#builder"), f = form.elements;
f.type.innerHTML = Object.entries(TYPES).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join("");

const clamp = (v, el) => Math.min(+el.max, Math.max(+el.min, +v || +el.min));

function draw() {
  const t = TYPES[f.type.value], w = clamp(f.w.value, f.w), h = clamp(f.h.value, f.h);
  const k = Math.min(310 / w, 260 / h), W = w * k, H = h * k;
  const x = 45 + (310 - W) / 2, y = 8 + (260 - H) / 2;
  const n = Math.max(t.mark === "slide" ? 2 : 1, Math.round(w / t.pane));
  const c = COLOURS[f.colour.value], b = 5, pw = (W - b) / n;
  let s = `<rect x="${x}" y="${y}" width="${W}" height="${H}" fill="${c}" stroke="#7F95A5"/>`;
  for (let i = 0; i < n; i++) {
    const px = x + b + i * pw, py = y + b, gw = Math.max(pw - b, 2), gh = Math.max(H - 2 * b, 2);
    const cx = px + gw / 2, cy = py + gh / 2, a = Math.min(gw * .28, 22), dir = i % 2 ? -1 : 1;
    s += `<rect x="${px}" y="${py}" width="${gw}" height="${gh}" fill="#BFDCEB"/>`;
    const line = {
      slide: `M${cx - a * dir} ${cy}h${2 * a * dir}m${-6 * dir} -6l${6 * dir} 6l${-6 * dir} 6`,
      hinge: `M${px} ${py + gh}L${cx} ${py}L${px + gw} ${py + gh}`,
      fold: `M${dir > 0 ? px : px + gw} ${py}L${dir > 0 ? px + gw : px} ${cy}L${dir > 0 ? px : px + gw} ${py + gh}`,
      cross: `M${px} ${py}L${px + gw} ${py + gh}M${px + gw} ${py}L${px} ${py + gh}`,
    }[t.mark];
    if (line) s += `<path d="${line}" fill="none" stroke="#003F66" stroke-width="1.6" ${t.mark === "hinge" || t.mark === "fold" ? 'stroke-dasharray="5 4"' : ""}/>`;
  }
  const by = y + H + 18, lx = x - 16;
  s += `<path d="M${x} ${by}H${x + W}M${x} ${by - 5}v10M${x + W} ${by - 5}v10M${lx} ${y}V${y + H}M${lx - 5} ${y}h10M${lx - 5} ${y + H}h10" stroke="#FFB915" stroke-width="1.5"/>`
    + `<text x="${x + W / 2}" y="${by + 20}" text-anchor="middle" fill="#fff">${w} mm</text>`
    + `<text transform="translate(${lx - 9} ${y + H / 2}) rotate(-90)" text-anchor="middle" fill="#fff">${h} mm</text>`;
  $("#drawing").innerHTML = s;
  $("#summary").textContent = `${f.qty.value || 1} × ${t.name}, ${w} × ${h} mm`;
}
function setType(key) {
  f.type.value = key;
  const t = TYPES[key];
  f.w.value = $("#wr").value = t.w;
  f.h.value = $("#hr").value = t.h;
  draw();
}
form.addEventListener("input", e => {
  const id = e.target.id;
  if (id === "type") return setType(f.type.value);
  if (id === "wr") f.w.value = e.target.value;
  if (id === "hr") f.h.value = e.target.value;
  if (id === "w") $("#wr").value = f.w.value;
  if (id === "h") $("#hr").value = f.h.value;
  draw();
});
$$("[data-type]").forEach(a => a.addEventListener("click", () => {
  setType(a.dataset.type);
  // Note the chosen style, but never overwrite something the visitor typed
  if (!f.notes.value || /^Style I like: [^\n]*$/.test(f.notes.value)) {
    f.notes.value = a.dataset.style ? `Style I like: ${a.dataset.style}` : "";
  }
}));
form.addEventListener("submit", e => {
  e.preventDefault();
  const lines = [
    `Hello Jaricha, I'm ${f.name.value.trim()} from ${f.town.value.trim()}. I'd like a quote:`,
    `• ${f.qty.value} × ${TYPES[f.type.value].name}`,
    `• Size: about ${f.w.value} mm wide × ${f.h.value} mm high`,
    `• Frame colour: ${f.colour.value}`,
  ];
  if (f.notes.value.trim()) lines.push(`• Notes: ${f.notes.value.trim()}`);
  window.open(waLink(lines.join("\n")), "_blank", "noopener");
});
setType("sliding-window");

/* Hide the floating button where a WhatsApp button is already on screen */
const float = $(".wa-float"), near = new Set();
const fio = new IntersectionObserver(es => {
  es.forEach(e => near[e.isIntersecting ? "add" : "delete"](e.target));
  float.classList.toggle("away", near.size > 0);
});
[$(".hero"), $("#quote"), $("#contact")].forEach(s => fio.observe(s));
