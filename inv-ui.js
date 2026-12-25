/*
  inv-ui.js — أدوات الرسم لصفحات المخزون: قالب HTML آمن، ورسم يغيّر المختلف فقط، وأيقونات، وقائمة ونافذة وتلميح وسحب.

    draw(host, html`<p>${name}</p>`)

  كل قيمة داخل القالب تُهرَّب وحدها، فلا يصل نص من البيانات إلى الصفحة كوسم. لا طريق آخر لكتابة HTML هنا.
*/

/* ───────────── القالب ───────────── */

class Html { constructor(text) { this.text = text } }

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function textOf(value) {
  if (value instanceof Html) return value.text;
  if (Array.isArray(value)) return value.map(textOf).join("");
  if (value === null || value === undefined || value === false) return "";
  return String(value).replace(/[&<>"']/g, c => ENTITIES[c]);
}

export function html(parts, ...values) {
  return new Html(parts.reduce((text, part, i) => text + textOf(values[i - 1]) + part));
}

/* ───────────── الرسم ───────────── */

/** يرسم view داخل host. ما لم يتغيّر يبقى نفس العنصر، فلا يضيع المؤشر ولا التمرير ولا ما يُكتب الآن */
export function draw(host, view) {
  const next = document.createElement("template");
  next.innerHTML = textOf(view);
  syncChildren(host, next.content);
}

const keyOf = node => node.nodeType === 1 ? node.getAttribute("data-key") : null;
const sameKind = (a, b) => a.nodeType === b.nodeType && a.nodeName === b.nodeName;

function syncChildren(old, next) {
  const keyed = new Map();
  Array.from(old.childNodes).forEach(node => { const key = keyOf(node); if (key) keyed.set(key, node) });
  let at = old.firstChild;
  for (const wanted of Array.from(next.childNodes)) {
    const key = keyOf(wanted), match = key ? keyed.get(key) : at && !keyOf(at) ? at : null;
    if (!match || !sameKind(match, wanted)) { old.insertBefore(wanted, at); continue }
    if (match === at) at = at.nextSibling; else old.insertBefore(match, at);
    syncNode(match, wanted);
  }
  while (at) { const gone = at; at = at.nextSibling; gone.remove() }
}

/** ما كتبناه نحن في العنصر. الترجمة تغيّر النص بعدنا، فالمقارنة تكون بما كتبناه لا بما هو ظاهر */
const written = new WeakMap();

function syncNode(node, wanted) {
  if (node.nodeType !== 1) {
    const before = written.has(node) ? written.get(node) : node.data;
    if (before !== wanted.data) node.data = wanted.data;
    written.set(node, wanted.data);
    return;
  }
  const photo = node.getAttribute("data-pimg");
  if (photo && photo === wanted.getAttribute("data-pimg")) return;      // صورة الصنف يملؤها pimg.js
  syncAttributes(node, wanted);
  syncChildren(node, wanted);
  syncField(node, wanted);
}

function syncAttributes(node, wanted) {
  const before = written.get(node) || {}, now = {};
  for (const { name, value } of Array.from(wanted.attributes)) {
    now[name] = value;
    if ((before[name] === undefined ? node.getAttribute(name) : before[name]) !== value) node.setAttribute(name, value);
  }
  Array.from(node.attributes).forEach(({ name }) => { if (now[name] === undefined) node.removeAttribute(name) });
  written.set(node, now);
}

function syncField(node, wanted) {
  if (!/^(INPUT|TEXTAREA|SELECT)$/.test(node.nodeName)) return;
  if (node.type === "checkbox" || node.type === "radio") node.checked = wanted.hasAttribute("checked");
  else if (document.activeElement !== node && node.value !== wanted.value) node.value = wanted.value;
}

/* ───────────── الأيقونات: خط واحد بلون النص ───────────── */

const ICONS = {
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.3 15.3 20 20",
  bell: "M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 1.5h-15L6 16.5ZM10 20.5h4",
  tune: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4ZM9 14.8a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Z",
  plus: "M12 5.5v13M5.5 12h13",
  minus: "M5.5 12h13",
  close: "M6.5 6.5l11 11M17.5 6.5l-11 11",
  down: "M7 10l5 5 5-5",
  dots: "M6 12h.01M12 12h.01M18 12h.01",
  swap: "M7 4.5v13M4 14.5l3 3 3-3M17 19.5v-13M14 9.5l3-3 3 3",
  undo: "M9 6 4.5 10.5 9 15M4.5 10.5h9.5a5 5 0 0 1 0 10h-3",
  up: "M7 14l5-5 5 5",
  back: "M9.5 6l6 6-6 6",
  next: "M14.5 6l-6 6 6 6",
  calendar: "M5 6.5h14v13H5v-13ZM5 10.5h14M8.5 4v4M15.5 4v4",
  store: "M4.5 10.5v9h15v-9M3.5 9.5l2-5h13l2 5a2.8 2.8 0 0 1-5.6 0 2.8 2.8 0 0 1-5.8 0 2.8 2.8 0 0 1-5.6 0ZM10 19.5v-5h4v5",
  excel: "M12 4v11M7.5 10.8 12 15.3l4.5-4.5M5 19.5h14",
  print: "M7.5 9V4.5h9V9M7.5 17H4.5V9h15v8h-3M7.5 13.5h9v6h-9v-6Z",
  star: "M12 4.2l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4-3.9-3.8 5.4-.8L12 4.2Z",
  edit: "M14.8 5.2l4 4L8.5 19.5h-4v-4L14.8 5.2Z",
  trash: "M5 7.5h14M9.5 7.5v-3h5v3M7 7.5l.8 12h8.4l.8-12",
  check: "M5 12.5l4.5 4.5L19 7.5",
  truck: "M3 6.5h11v10H3v-10ZM14 10h3.8l3.2 3.2v3.3h-7V10ZM7 19a1.9 1.9 0 1 0 0-3.8A1.9 1.9 0 0 0 7 19ZM17.5 19a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.8Z",
  bars: "M5 7h14M5 12h9M5 17h5",
  columns: "M6 19v-7M12 19V5M18 19v-10",
  line: "M4 16.5l5-5.5 4 3.5 7-8.5",
  table: "M4.5 5.5h15v13h-15v-13ZM4.5 10h15M10 10v8.5",
  refresh: "M19 12a7 7 0 1 1-2.2-5.1M19 4.5v4.2h-4.2",
  copy: "M9 8.5h10.5v11H9v-11ZM15 8.5v-4H4.5v11H9",
  pin: "M9 4.5h6l-.8 6 3.3 3h-11l3.3-3L9 4.5ZM12 13.5v6",
  home: "M4.5 11.5 12 5l7.5 6.5M6.5 10v9.5h11V10M10 19.5v-5h4v5",
  boxes: "M4.5 8.5 12 4.5l7.5 4v7L12 19.5l-7.5-4v-7ZM4.5 8.5 12 12.5l7.5-4M12 12.5v7",
  alert: "M12 4.5 3.5 19h17L12 4.5ZM12 10v4.5M12 17h.01",
  cart: "M4 5h2.2l1.6 9.5h9.4l1.6-6.5H7M9.5 19a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4ZM16.5 19a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4Z",
  image: "M4.5 5.5h15v13h-15v-13ZM4.5 15l4-4 4 4 3-3 4 4M15.5 9.5h.01",
  ban: "M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM6.7 6.7l10.6 10.6",
  clock: "M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM12 8v4.2l2.8 1.8"
};

export const icon = name => new Html(`<svg class="iv-i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name]}"/></svg>`);

/** سهم يتبع اتجاه الصفحة: ينقلب مع الإنجليزية */
export const arrow = name => html`<span class="iv-flip">${icon(name)}</span>`;

/* ───────────── مكان عنصر عائم ───────────── */

const rtl = () => getComputedStyle(document.documentElement).direction === "rtl";
const isSmall = () => window.innerWidth <= 640;
const isTouch = () => !!(window.matchMedia && window.matchMedia("(pointer:coarse)").matches);

function placeUnder(box, anchor) {
  const a = anchor.getBoundingClientRect(), gap = 6, edge = 8;
  box.style.maxHeight = "";
  const width = box.offsetWidth, height = box.offsetHeight, below = window.innerHeight - a.bottom - gap - edge, above = a.top - gap - edge;
  const up = height > below && above > below, room = Math.max(180, up ? above : below), left = rtl() ? a.right - width : a.left;
  box.style.maxHeight = room + "px";
  box.style.left = Math.max(edge, Math.min(window.innerWidth - width - edge, left)) + "px";
  box.style.top = (up ? Math.max(edge, a.top - gap - Math.min(height, room)) : a.bottom + gap) + "px";
}

/* ───────────── القائمة المنسدلة ───────────── */

let menu = null;

/** يفتح قائمة عند anchor. view دالة ترجع html وتُنادى مع كل redrawMenu(). على الجوال تفتح من أسفل الشاشة */
export function openMenu(anchor, view, onClose) {
  const again = menu && menu.anchor === anchor;
  closeMenu();
  if (again) return;
  const box = document.createElement("div"), veil = document.createElement("div");
  veil.className = "iv iv-veil"; box.className = "iv iv-menu"; box.setAttribute("role", "dialog"); box.setAttribute("tabindex", "-1");
  if (isSmall()) document.body.appendChild(veil);
  document.body.appendChild(box);
  menu = { anchor, view, box, veil, onClose };
  anchor.setAttribute("aria-expanded", "true");
  redrawMenu();
  const field = box.querySelector("[data-focus]");
  (field && !isTouch() ? field : box).focus({ preventScroll: true });
}

export function redrawMenu() {
  if (!menu) return;
  draw(menu.box, menu.view());
  if (isSmall()) menu.box.removeAttribute("style"); else placeUnder(menu.box, menu.anchor);
}

export function closeMenu() {
  if (!menu) return;
  const { anchor, box, veil, onClose } = menu;
  menu = null;
  anchor.removeAttribute("aria-expanded");
  if (box.contains(document.activeElement)) anchor.focus({ preventScroll: true });
  box.remove(); veil.remove();
  if (onClose) onClose();
}
export const menuOpen = () => !!menu;

/* ───────────── النافذة ───────────── */

let sheet = null;

/** نافذة فوق الصفحة لما يحتاج قراراً أو نموذجاً. view دالة ترجع html */
export function openSheet(view, onClose) {
  const back = sheet ? sheet.back : document.activeElement;
  if (sheet) sheet.box.remove();
  const box = document.createElement("div");
  box.id = "invm"; box.className = "iv iv-sheet on"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
  box.innerHTML = '<div class="iv-paper" tabindex="-1"></div>';
  document.body.appendChild(box);
  sheet = { box, view, onClose, back };
  redrawSheet();
  const paper = box.firstChild, field = paper.querySelector("[data-focus]");
  (field && !isTouch() ? field : paper).focus({ preventScroll: true });
}

export function redrawSheet() { if (sheet) draw(sheet.box.firstChild, sheet.view()) }

export function closeSheet() {
  if (!sheet) return;
  const { box, onClose, back } = sheet;
  sheet = null;
  box.remove();
  if (back && back.isConnected) back.focus({ preventScroll: true });
  if (onClose) onClose();
}
export const sheetOpen = () => !!sheet;

/* ───────────── التلميح ───────────── */

let tip = null;

/** نص العنصر من data-tip: السطر الأول عنوان، والباقي قيم. يظهر بالماوس واللمس والتنقّل بالمفاتيح */
function showTip(target) {
  const lines = target.getAttribute("data-tip").split("\n");
  if (!tip) { tip = document.createElement("div"); tip.className = "iv iv-tip"; tip.setAttribute("role", "tooltip"); document.body.appendChild(tip) }
  draw(tip, html`<b>${rich(lines[0])}</b>${lines.slice(1).map(line => html`<span>${line}</span>`)}`);
  tip.classList.add("on");
  const point = (target.querySelector("[data-point]") || target).getBoundingClientRect(), width = tip.offsetWidth, height = tip.offsetHeight;
  const top = point.top - height - 10;
  tip.style.left = Math.max(8, Math.min(window.innerWidth - width - 8, point.left + point.width / 2 - width / 2)) + "px";
  tip.style.top = (top < 8 ? point.bottom + 10 : top) + "px";
}
const hideTip = () => { if (tip) tip.classList.remove("on") };

/* ───────────── السحب ───────────── */

const EDGE = 56, GLIDE = 14;      // قرب الحافة بهذا القدر (بكسل) يبدأ التمرير التلقائي، وهذه سرعته في كل إطار

/** أقرب أب يتمرر رأسياً وفيه ما يُمرَّر */
function scrollerOf(el) {
  for (let box = el.parentElement; box && box !== document.body; box = box.parentElement) {
    if (box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY)) return box;
  }
  return null;
}

/**
 * سحب عنصر عليه data-drag إلى مكان عليه data-drop. على شاشات اللمس الضغطة تكفي، فلا يتعطل تمرير الصفحة.
 * المكان البعيد يُوصَل إليه: المؤشر قرب حافة القائمة أو الشاشة يمرّرها.
 * onDrop(ما سُحب، المكان)
 */
class Dragger {
  constructor(onDrop) { this.onDrop = onDrop; this.item = null; this.ghost = null; this.zone = null; this.at = [0, 0]; this.frame = 0 }

  down(e) {
    const item = e.button === 0 && e.pointerType !== "touch" && e.target.closest(".iv [data-drag]");
    if (item) { this.item = item; this.x = e.clientX; this.y = e.clientY }
  }
  move(e) {
    if (!this.item) return;
    if (!this.ghost) {
      if (Math.hypot(e.clientX - this.x, e.clientY - this.y) < 6) return;
      this.ghost = document.createElement("div");
      this.ghost.className = "iv iv-ghost"; this.ghost.textContent = this.item.textContent;
      document.body.appendChild(this.ghost); document.documentElement.classList.add("iv-dragging");
    }
    this.ghost.style.transform = `translate(${e.clientX + 12}px,${e.clientY + 12}px)`;
    this.at = [e.clientX, e.clientY];
    this.aim();
    if (!this.frame) this.frame = requestAnimationFrame(() => this.glide());
  }
  /** المكان الذي تحت المؤشر الآن: يتغيّر بالحركة وبالتمرير */
  aim() {
    const under = document.elementFromPoint(this.at[0], this.at[1]), zone = under && under.closest(".iv [data-drop]");
    if (zone !== this.zone) { if (this.zone) this.zone.classList.remove("over"); if (zone) zone.classList.add("over"); this.zone = zone }
  }
  /** إطار من التمرير التلقائي: قائمة المسحوب أولاً إن بقي فيها ما يُمرَّر، وإلا الصفحة */
  glide() {
    this.frame = 0;
    if (!this.ghost) return;
    // لا تمرير إلا نحو الجهة التي تحرّك إليها المؤشر: من يبدأ السحب قرب حافة لا يقصد التمرير إليها
    const [x, y] = this.at, pull = (top, bottom) => y < top + EDGE && y < this.y ? -GLIDE : y > bottom - EDGE && y > this.y ? GLIDE : 0;
    const box = scrollerOf(this.item), view = box && box.getBoundingClientRect(), inside = view && x >= view.left && x <= view.right ? pull(view.top, view.bottom) : 0;
    if (inside && (inside < 0 ? box.scrollTop > 0 : box.scrollTop + box.clientHeight < box.scrollHeight - 1)) box.scrollTop += inside;
    else { const step = pull(0, window.innerHeight); if (step) window.scrollBy(0, step) }
    this.aim();
    this.frame = requestAnimationFrame(() => this.glide());
  }
  /** يرجع true لو كان سحباً لا ضغطة */
  up() {
    const { item, ghost, zone } = this;
    this.item = this.ghost = this.zone = null;
    cancelAnimationFrame(this.frame); this.frame = 0;
    if (!ghost) return false;
    ghost.remove(); document.documentElement.classList.remove("iv-dragging");
    if (zone) { zone.classList.remove("over"); this.onDrop(item.getAttribute("data-drag"), zone.getAttribute("data-drop")) }
    return true;
  }
}

/* ───────────── المستمعون ───────────── */

/**
 * مستمع واحد لكل ما داخل .iv (الصفحة والقائمة والنافذة).
 *   data-do="اسم" data-arg="…"   ضغطة ← handlers.act(name, arg, element, event)
 *   data-in="اسم"                 كتابة أو اختيار ← handlers.input(name, value, element, event)
 * يرجع دالة تلغي كل شيء
 */
export function listen(handlers) {
  const dragger = new Dragger(handlers.drop), off = [];
  let dragged = false;
  const on = (target, type, fn, options) => { target.addEventListener(type, fn, options); off.push(() => target.removeEventListener(type, fn, options)) };

  on(document, "click", e => {
    if (dragged) { dragged = false; return }
    if (menu && !menu.box.contains(e.target) && !menu.anchor.contains(e.target)) closeMenu();
    const el = e.target.closest(".iv [data-do]");
    if (!el || el.disabled) return;
    handlers.act(el.getAttribute("data-do"), el.getAttribute("data-arg") || "", el, e);
    if (!el.isConnected || !el.hasAttribute("data-tip")) hideTip();              // الضغطة غيّرت العنصر: تلميحه القديم لا يبقى فوق الصفحة
  });
  /* خانة الكتابة تُقرأ مع كل حرف (input). القائمة وخانة الاختيار والتاريخ والملف تُقرأ عند تغيّرها (change): متصفحات قديمة لا ترسل لها input */
  const settles = el => el.tagName === "SELECT" || /^(checkbox|radio|file|date)$/.test(el.type);
  const field = settled => e => {
    const el = e.target.closest && e.target.closest(".iv [data-in]");
    if (el && settles(el) === settled) handlers.input(el.getAttribute("data-in"), el.type === "checkbox" ? el.checked : el.value, el, e);
  };
  on(document, "input", field(false));
  on(document, "change", field(true));
  on(document, "keydown", e => {
    if (e.key === "Escape" && (menu || sheet)) { e.stopPropagation(); if (menu) closeMenu(); else closeSheet(); return }
    if (e.key === "Tab" && sheet && !menu) keepFocusInside(e, sheet.box);
    if (handlers.key) handlers.key(e);
  }, true);
  on(document, "pointerover", e => { const el = e.target.closest && e.target.closest(".iv [data-tip]"); if (el) showTip(el); else hideTip() });
  on(document, "focusin", e => { const el = e.target.closest && e.target.closest(".iv [data-tip]"); if (el) showTip(el) });
  on(document, "pointerdown", e => { dragged = false; dragger.down(e) });
  on(document, "pointermove", e => dragger.move(e));
  on(document, "pointerup", () => { dragged = dragger.up() });
  on(window, "scroll", e => { hideTip(); if (menu && !isSmall() && !menu.box.contains(e.target)) placeUnder(menu.box, menu.anchor) }, { capture: true, passive: true });
  on(window, "resize", () => { if (menu) redrawMenu() });

  return () => { off.forEach(stop => stop()); closeMenu(); closeSheet(); if (tip) { tip.remove(); tip = null } };
}

function keepFocusInside(e, box) {
  const list = Array.from(box.querySelectorAll("button,input,select,textarea,a[href]")).filter(el => !el.disabled && el.getClientRects().length);
  if (!list.length) return;
  const first = list[0], last = list[list.length - 1], at = document.activeElement;
  if (e.shiftKey ? at === first || !box.contains(at) : at === last || !box.contains(at)) { e.preventDefault(); (e.shiftKey ? last : first).focus() }
}

/* ───────────── قطع مشتركة ───────────── */

/** اسم من البيانات: لا يُترجم */
export const name = text => html`<span data-notr>${text}</span>`;

/** اسم من البيانات داخل نص عادي: يُحاط بعلامتي العزل U+2068 و U+2069 (لا تظهران)، و rich تعرضه بلا ترجمة */
export const isolate = text => "\u2068" + text + "\u2069";
const ISOLATED = /\u2068([^\u2069]*)\u2069/;
/** جملة فيها أسماء معزولة: الجملة تُترجم، والأسماء تبقى كما هي */
export const rich = text => String(text).split(ISOLATED).map((part, i) => i % 2 ? name(part) : part);

/** عرض ما داخل بطاقة بعرض الصفحة، بالبكسل */
export const roomInCard = () => { const page = document.getElementById("inv"); return Math.max(220, (page ? page.offsetWidth : 1000) - (isSmall() ? 76 : 98)) };

export const loadingLine = (width, height) => html`<i class="iv-wait" style="width:${width};height:${height || "16px"}"></i>`;

/** ملف جديد في التنزيلات */
export function saveFile(blob, fileName) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob); link.download = fileName;
  document.body.appendChild(link); link.click();
  setTimeout(() => { URL.revokeObjectURL(link.href); link.remove() }, 1500);
}
