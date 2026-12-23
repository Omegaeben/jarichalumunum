// WhatsApp number that receives enquiries (country code first, digits only)
const WHATSAPP = "263772318431";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const waLink = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

$("#year").textContent = new Date().getFullYear();
$$("[data-wa]").forEach(a => { a.href = waLink(a.dataset.wa || "Hello Jaricha, I'd like a quote for aluminium windows or doors."); });

/* Menu */
const menuBtn = $(".menu-btn"), nav = $("#nav");
const setMenu = open => { nav.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); };
menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
$(".logo").addEventListener("click", () => setMenu(false)); // "#top" is the very top of the page; no element may use that id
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

/* Header: see-through over the hero, solid after scrolling */
const head = $(".header"), shade = () => head.classList.toggle("clear", scrollY < 60);
addEventListener("scroll", shade, { passive: true });
shade();

/* Phones: the header slides away on the way down and returns on the way up */
let lastY = scrollY;
const tuck = on => document.documentElement.classList.toggle("tucked", on);
addEventListener("scroll", () => {
  const y = Math.min(Math.max(scrollY, 0), document.documentElement.scrollHeight - innerHeight); // ignore the bounce at either end
  if (y < 120 || nav.classList.contains("open")) tuck(false);
  else if (Math.abs(y - lastY) < 8) return; // a resting thumb is not a scroll
  else tuck(y > lastY);
  lastY = y;
}, { passive: true });
head.addEventListener("focusin", () => tuck(false)); // never hide what the keyboard is on

/* Phones: WhatsApp and Call us step aside while the page moves and return after a 2 second pause */
const PAUSE = 2000;
let restY = scrollY, pause;
const rest = () => { clearTimeout(pause); restY = scrollY; $(".bar").classList.remove("moving"); };
addEventListener("scroll", () => {
  if (Math.abs(scrollY - restY) > 6) $(".bar").classList.add("moving");
  clearTimeout(pause);
  pause = setTimeout(rest, PAUSE);
}, { passive: true });
$(".bar").addEventListener("focusin", rest);

/* Hero tabs: change the photo and words */
const NEEDS = {
  homes: { h: $("#hero-h").textContent, p: $("#hero-p").textContent, type: "casement" },
  businesses: { h: "Smart glass fronts for shops and offices", p: "Shopfronts, entrances and office partitions that keep your business bright and professional.", type: "shopfront" },
  repairs: { h: "Fitted properly, and repaired when you need it", p: "We fit the frames we make, and we repair aluminium and glass too.", type: "repairs" },
};
$$(".steps button").forEach(b => b.addEventListener("click", () => {
  const need = NEEDS[b.dataset.need], words = $(".hero-text");
  words.style.minHeight = `${words.offsetHeight}px`; // so the tabs stay put when the text gets shorter
  $$(".steps button").forEach(x => x.setAttribute("aria-pressed", x === b));
  $$(".bg picture").forEach(p => {
    const on = p.dataset.bg === b.dataset.need;
    // The other photos download only when someone asks for them
    if (on) $$("[data-srcset]", p).forEach(s => { s.srcset = s.dataset.srcset; s.removeAttribute("data-srcset"); });
    p.classList.toggle("on", on);
  });
  $("#hero-h").textContent = need.h;
  $("#hero-p").textContent = need.p;
  $("#hero-quote").dataset.type = need.type;
  // On phones the tabs sit below the words, so bring the change into view
  if ($("#hero-h").getBoundingClientRect().top < head.offsetHeight) scrollTo({ top: 0 });
}));
new IntersectionObserver(([e]) => $(".hero").classList.toggle("away", !e.isIntersecting)).observe($(".hero"));
let lastWidth = innerWidth; // phones fire resize when the address bar hides, so check the width really changed
addEventListener("resize", () => {
  if (innerWidth !== lastWidth) { lastWidth = innerWidth; $(".hero-text").style.minHeight = ""; }
});

/* About us window: swings shut when it comes into view, and the reflection follows the pointer */
const frame = $("#frame");
frame.classList.add("wait");
new IntersectionObserver(([e], io) => {
  if (e.isIntersecting) { frame.classList.remove("wait"); io.disconnect(); }
}, { threshold: .35 }).observe(frame);
$(".about").addEventListener("pointermove", e => {
  if (e.pointerType === "mouse") frame.style.setProperty("--glint", `${(e.clientX / innerWidth - .5) * -90}%`);
});

/* What we make: opening one product closes the last, and the rest slide to their new places */
const picks = $$(".pick"), calm = matchMedia("(prefers-reduced-motion: reduce)");
picks.forEach(pick => $("button", pick).addEventListener("click", () => {
  if (pick.classList.contains("open")) return;
  const tops = () => picks.map(p => p.getBoundingClientRect().top);
  const before = tops();
  picks.forEach(p => {
    p.classList.toggle("open", p === pick);
    p.classList.remove("live");
    $("button", p).setAttribute("aria-expanded", p === pick);
  });
  // On phones, keep the tapped product where the finger is
  if (innerWidth <= 820) scrollBy({ top: pick.getBoundingClientRect().top - before[picks.indexOf(pick)], behavior: "instant" });
  const after = tops();
  if (!calm.matches && innerWidth > 820) picks.forEach((p, i) => {
    // Only the rows move: the photo sits in its own column
    const move = [{ transform: `translateY(${before[i] - after[i]}px)` }, { transform: "none" }];
    if (before[i] !== after[i]) [$("h3", p), $(".info", p)].forEach(el => el.animate(move, { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" }));
  });
  setTimeout(() => pick.classList.toggle("live", pick.classList.contains("open")), 450); // then its drawing moves
}));

/* How it works: fetch the still background photo only when the reader is getting close */
new IntersectionObserver(([e], io) => {
  if (!e.isIntersecting) return;
  $$(".still [data-srcset]").forEach(s => { s.srcset = s.dataset.srcset; s.removeAttribute("data-srcset"); });
  io.disconnect();
}, { rootMargin: "900px 0px" }).observe($("#process"));

/* Photos inside each product: the arrow steps along and loops; on phones they can also be swiped */
const views = $$(".view").map(view => {
  const strip = $(".strip", view), pics = $$("img", strip), next = $(".next", view), count = $(".count", view), dots = $(".dots", view);
  let at = 0, timer;
  const ready = () => [at, (at + 1) % pics.length].forEach(i => { // this photo and the one after it; the rest wait
    const p = pics[i];
    if (p.dataset.srcset) { p.loading = "eager"; p.srcset = p.dataset.srcset; p.removeAttribute("data-srcset"); }
  });
  const mark = () => { count.textContent = `Photo ${at + 1} of ${pics.length}`; ready(); };
  if (next) {
    next.addEventListener("click", () => {
      at = (at + 1) % pics.length;
      strip.scrollTo({ left: at * strip.clientWidth, behavior: calm.matches || at === 0 ? "instant" : "smooth" });
      mark();
    });
    strip.addEventListener("scroll", () => {
      if (strip.clientWidth) dots.style.setProperty("--at", strip.scrollLeft / strip.clientWidth);
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (strip.clientWidth) { at = Math.round(strip.scrollLeft / strip.clientWidth); mark(); }
      }, 120);
    }, { passive: true });
  }
  return ready;
});
new IntersectionObserver(([e], io) => { if (e.isIntersecting) { views[0](); io.disconnect(); } }).observe($("#picks"));
picks.forEach((p, i) => $("button", p).addEventListener("click", () => views[i]()));

/* Gallery */
const shots = $$(".gallery button"), box = $("#lightbox");
let current = 0, spot = null; // spot = where the page was when a photo opened
const visible = () => shots.filter(s => !s.hidden);
function show(i) {
  const list = visible();
  current = (i + list.length) % list.length;
  const img = $("img", list[current]);
  $("#lb-img").src = img.src; // the largest copy
  $("#lb-img").alt = img.alt;
  const cap = $("span", list[current]), where = $("small", cap);
  $("#lb-cap").textContent = cap.firstChild.textContent + (where ? ", " + where.textContent : "");
  $(".lb-nav").hidden = list.length < 2;
  if (!box.open) {
    box.showModal();
    document.documentElement.classList.add("locked");
    spot = scrollY;
    history.scrollRestoration = "manual"; // we put the page back ourselves
    history.pushState({ photo: true }, ""); // so the phone's Back button closes the photo, not the site
  }
}
/* Closing: however the photo was closed, step back over the history entry it added */
let afterPhoto = null;
const closed = () => {
  if (spot === null) return;
  const go = afterPhoto;
  scrollTo({ top: spot, behavior: "instant" });
  afterPhoto = spot = null;
  history.scrollRestoration = "auto";
  if (go) setTimeout(go, 60);
};
box.addEventListener("close", () => {
  document.documentElement.classList.remove("locked");
  if (history.state && history.state.photo) history.back(); else closed();
});
addEventListener("popstate", () => { if (box.open) box.close(); else closed(); });
/* Swipe between photos */
let fromX = 0, fromY = 0;
box.addEventListener("touchstart", e => { fromX = e.touches.length === 1 ? e.touches[0].clientX : NaN; fromY = e.touches[0].clientY; }, { passive: true });
box.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - fromX, dy = e.changedTouches[0].clientY - fromY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
}, { passive: true });
/* Ask for something like the photo on screen */
const LIKE = { windows: "casement", shopfronts: "shopfront", showers: "shower", gates: "driveway-gate" };
const DOORS = { "work-folding-black": "folding-door", "work-folding-brown": "folding-door", "work-folding-door": "folding-door", "work-sliding-door": "sliding-door",
  "work-mutare": "double-door", "work-diamond-door": "double-door", "work-chevron-door": "double-door", "work-octagon-door": "double-door", "work-double-door": "double-door", "work-brick-front": "custom" };
$("#lb-quote").addEventListener("click", () => {
  const s = visible()[current], name = $("span", s).firstChild.textContent;
  setType(LIKE[s.dataset.cat] || DOORS[s.dataset.id] || "single-door");
  choose(name, $("img", s));
  afterPhoto = () => $("#quote").scrollIntoView();
  box.close();
});
function filter(cat) {
  $$(".filters button").forEach(b => b.setAttribute("aria-pressed", b.dataset.filter === cat));
  shots.forEach(s => { s.hidden = cat !== "all" && s.dataset.cat !== cat; });
  category = cat;
  shorten();
}
/* Start with a short gallery; the full-size view still steps through every photo */
const gallery = $("#gallery"), more = $("#more");
let category = "all", expanded = false;
function shorten() {
  gallery.classList.toggle("short", category === "all" && !expanded);
  const full = category === "all" && expanded;
  more.hidden = false;
  more.textContent = full ? "Show fewer photos" : `Show all ${shots.length} photos`;
  more.setAttribute("aria-expanded", full);
}
more.addEventListener("click", () => {
  const filtered = category !== "all";
  expanded = filtered || !expanded;
  filter("all");
  if (expanded && !filtered) shots[9].focus({ preventScroll: true });
  else $("#work").scrollIntoView();
});
shorten();
/* Photos rise in one after another as they come into view, once each */
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const rise = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => {
    e.target.style.setProperty("--late", `${Math.min(i, 5) * .08}s`);
    e.target.classList.replace("wait", "rise");
    rise.unobserve(e.target);
  }), { rootMargin: "0px 0px -8% 0px" });
  shots.forEach(s => { s.classList.add("wait"); rise.observe(s); s.addEventListener("animationend", () => s.classList.remove("rise")); });
}
$$(".filters button").forEach(b => b.addEventListener("click", () => filter(b.dataset.filter === category ? "all" : b.dataset.filter)));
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
  "toilet-window":    { name: "Toilet window", w: 600, h: 600, pane: 700, mark: "hinge" },
  "floor-to-ceiling": { name: "Floor-to-ceiling window", w: 2400, h: 2400, pane: 900 },
  "single-door":      { name: "Single door", w: 900, h: 2100, pane: 1200, mark: "fold" },
  "double-door":      { name: "Double hinged door", w: 1800, h: 2100, pane: 900, mark: "fold" },
  "sliding-door":     { name: "Vista sliding door", w: 4000, h: 2100, pane: 1000, mark: "slide", sidelights: true },
  "folding-door":     { name: "Folding door", w: 3000, h: 2100, pane: 800, mark: "fold" },
  "driveway-gate":    { name: "Driveway gate", w: 4000, h: 1800, pane: 2000, mark: "bars" },
  "shopfront":        { name: "Shopfront or office partition", w: 4000, h: 2700, pane: 1200 },
  "shower":           { name: "Shower cubicle", w: 900, h: 1900, pane: 500 },
  "custom":           { name: "Custom frame", w: 1500, h: 2100, pane: 800, mark: "cross" },
  "repairs":          { name: "Installation or repair", w: 1200, h: 1200, pane: 900 },
};
const COLOURS = { "Dark": "#11171B", "Brown or bronze": "#54392A", "Light": "#F4F6F7", "Not sure yet": "#8E9BA5" };
const GLASS = { "Clear": "#BFDCEB", "Frosted": "#E9EFF2", "Tinted": "#6F8794", "Not sure yet": "#BFDCEB" };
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
    s += `<rect x="${px}" y="${py}" width="${gw}" height="${gh}" fill="${t.mark === "bars" ? "#DCE6ED" : GLASS[f.glass.value]}"/>`;
    if (t.mark === "bars") for (let g = 6; g < gw - 4; g += 12) s += `<rect x="${px + g}" y="${py}" width="5" height="${gh}" fill="${c}"/>`;
    const fixed = t.sidelights && n > 2 && (i === 0 || i === n - 1);
    const line = !fixed && {
      slide: `M${cx - a * dir} ${cy}h${2 * a * dir}m${-6 * dir} -6l${6 * dir} 6l${-6 * dir} 6`,
      hinge: `M${px} ${py + gh}L${cx} ${py}L${px + gw} ${py + gh}`,
      fold: `M${dir > 0 ? px : px + gw} ${py}L${dir > 0 ? px + gw : px} ${cy}L${dir > 0 ? px : px + gw} ${py + gh}`,
      cross: `M${px} ${py}L${px + gw} ${py + gh}M${px + gw} ${py}L${px} ${py + gh}`,
    }[t.mark];
    if (line) s += `<path d="${line}" fill="none" stroke="#003F66" stroke-width="1.6" ${t.mark === "hinge" || t.mark === "fold" ? 'stroke-dasharray="5 4"' : ""}/>`;
  }
  const by = y + H + 18, lx = x - 16, unsure = f.unsure.checked;
  if (!unsure) s += `<path d="M${x} ${by}H${x + W}M${x} ${by - 5}v10M${x + W} ${by - 5}v10M${lx} ${y}V${y + H}M${lx - 5} ${y}h10M${lx - 5} ${y + H}h10" stroke="#FFB915" stroke-width="1.5"/>`
    + `<text x="${x + W / 2}" y="${by + 20}" text-anchor="middle" fill="#fff">${w} mm</text>`
    + `<text transform="translate(${lx - 9} ${y + H / 2}) rotate(-90)" text-anchor="middle" fill="#fff">${h} mm</text>`;
  $("#drawing").innerHTML = s;
  $("#summary").textContent = `${f.qty.value || 1} × ${t.name}, ${unsure ? "we'll measure it" : `${w} × ${h} mm`}`;
  $$(".range").forEach(x => { x.hidden = unsure; });
  $("#glass").hidden = t.mark === "bars";
  showGuide();
}
/* Guide price, read from the starting prices list on the page */
function guide() {
  const row = $(`#prices [data-for~="${f.type.value}"]`);
  if (!row) return null;
  const { from, to, w, h } = row.dataset, usd = n => (+n).toLocaleString("en-US");
  return {
    each: to ? `about US$${usd(from)}–${usd(to)} each` : `from ${"about" in row.dataset ? "about " : ""}US$${usd(from)} each`,
    size: w ? ("about" in row.dataset ? `, for a ${w} × ${h} mm size` : `, up to ${w} × ${h} mm`) : "",
    bigger: w && !f.unsure.checked && (+f.w.value > +w || +f.h.value > +h),
  };
}
function showGuide() {
  const g = guide();
  $("#estimate").textContent = !g ? "We'll work out a price for this one with you."
    : `Guide price: ${g.each}${g.size}. ${g.bigger ? "Yours is bigger, so expect to pay more." : "Estimate only."}`;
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
  choose(a.dataset.style, $("img", a));
}));
/* The style or photo the visitor picked, shown at the top of the form */
const chosen = $("#chosen");
let style = "";
function choose(name, img) {
  style = name || "";
  chosen.hidden = !style;
  if (!style) return;
  $("b", chosen).textContent = style;
  $("img", chosen).src = img.currentSrc || img.src;
}
$("button", chosen).addEventListener("click", () => { choose(); f.type.focus({ preventScroll: true }); });
form.addEventListener("submit", e => {
  e.preventDefault();
  const lines = [
    `Hello Jaricha, I'm ${f.name.value.trim()} from ${f.town.value.trim()}. I'd like a quote:`,
    `• ${f.qty.value} × ${TYPES[f.type.value].name}`,
    ...(style ? [`• Style I like: ${style}`] : []),
    f.unsure.checked ? "• Size: not sure yet, please measure" : `• Size: about ${f.w.value} mm wide × ${f.h.value} mm high`,
    `• Frame colour: ${f.colour.value}`,
    ...($("#glass").hidden ? [] : [`• Glass: ${f.glass.value}`]),
    `• House plans: ${f.plans.value}`,
  ];
  if (f.notes.value.trim()) lines.push(`• Notes: ${f.notes.value.trim()}`);
  const g = guide();
  if (g) lines.push(`• Guide price on the website: ${g.each}${g.size}`);
  window.open(waLink(lines.join("\n")), "_blank", "noopener");
});
setType("sliding-window");

/* Hide the floating button where a WhatsApp button is already on screen; the phone bar hides only over the quote form */
const float = $(".wa-float"), near = new Set();
const fio = new IntersectionObserver(es => {
  es.forEach(e => near[e.isIntersecting ? "add" : "delete"](e.target));
  float.classList.toggle("away", near.size > 0);
});
[$(".hero"), $("#quote"), $("#contact")].forEach(s => fio.observe(s));
new IntersectionObserver(([e]) => $(".bar").classList.toggle("away", e.isIntersecting), { rootMargin: "-50% 0px -40% 0px" }).observe($("#quote"));

/* Keep a copy on the phone for repeat visits and poor signal */
if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", () => navigator.serviceWorker.register("sw.js"));
