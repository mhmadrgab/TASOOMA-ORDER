/*
  inv-purch.js — المشتريات، بنفس شكل «المبيعات»: شريط الفلاتر (المورد · التاريخ · الصنف · اللون · المقاس)، ثم ما اشتريناه ورسمه، ثم جدول واحد يتبع الفلاتر.

  الجدول له أربعة أوجه: حسب المورد · حسب الصنف · حسب اللون والمقاس (لصنف مختار) · أيام الاستلام.
    بلا اختيار يتبع الفلاتر: بلا مورد ← الموردون، مورد واحد ← أصنافه، وصنف مختار ← أيام استلامه.
    الضغط على مورد أو صنف يجعله الفلتر، فينتقل الجدول إلى ما بعده.
  لكل مورد أو صنف: ما اشتريناه، وما تحوّل من المستودع إلى الفروع، وما باعته، وما بقي في المستودع وعند الفروع.
  «اشترينا» و«تحوّل» و«بيع» للتاريخ المختار، و«بقي» من لقطة الرصيد الآن فلا يتبع التاريخ.
  البيع في الفترة قد يكون من بضاعة أقدم منها، فالنسبة «بيع من المشترى» تقريب يُقرأ مع الرصيد الباقي. بالقطع فقط (لا تكلفة). أوامر الشراء من «خطة الشراء».
*/

import { toDate } from "./inv-model.js";
import { dayLabel, dayLong, monthLabel, sizeOrder } from "./inv-query.js";
import { change, comma, periodText } from "./inv-report.js";
import { codeRows, movementOf } from "./inv-desk.js";
import { columnChart, legend, tipText } from "./inv-chart.js";
import { arrow, html, icon, loadingLine, name, roomInCard } from "./inv-ui.js";
import { meter, photo, segment } from "./inv-parts.js";
import { colorsText, filterBar, itemsText, onlyOf, sizesText, vendorsText } from "./inv-bar.js";
import { head, none, rateText, row, waiting } from "./inv-sales.js";

const PAGE = 40, DAYS = 62;
const COMPARES = [["prev", "الفترة السابقة"], ["year", "السنة الماضية"]];
const VERSUS = { prev: "عن الفترة السابقة", year: "عن السنة الماضية" }, AGAINST = { prev: "الفترة السابقة", year: "السنة الماضية" };
const WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const monthOf = day => { const d = toDate(day); return (d.getUTCFullYear() - 2020) * 12 + d.getUTCMonth() };
const weekOf = day => Math.floor((day + 3) / 7), weekStart = week => week * 7 - 3;       // الأسبوع يبدأ الأحد، كما في محرك التقارير
const vendorName = (model, id) => model.vendors.list[id] || "بلا مورد";

/** period = فترة اختارها المستخدم من قبل. by فارغ = الجدول يتبع الفلاتر. old = أيام الاستلام من الأقدم */
export const start = period => ({ vendors: [], items: [], color: [], size: [], period: period || { days: 90 }, compare: "prev", by: "", shown: PAGE, days: DAYS, old: false });

/* ───────────── الأرقام ───────────── */

const daysOf = range => range.to - range.from + 1;
const viewOf = app => ({ period: app.state.purch.period, compare: app.state.purch.compare, filters: {} });
const plainView = app => ({ period: app.state.purch.period, compare: "", filters: {} });
const stepOf = range => { const n = daysOf(range); return n <= 62 ? "day" : n <= 200 ? "week" : "month" };

/** نقاط الرسم: { step, points: [{ id, label, long, now, was }], total, was, range }، أو null وهي تُحمَّل */
export function series(app) {
  const s = app.state.purch, range = bar.rangeOf(app), step = stepOf(range);
  const result = app.report({ rows: [step], values: ["bought"], only: onlyOf(s), ended: true }, viewOf(app));        // ended: يوم بلا شراء الآن يبقى برقم مقارنته
  if (!result) return null;
  const by = new Map(result.rows.map(r => [r.ids[0], r])), compared = !!result.past, idOf = step === "month" ? monthOf : step === "week" ? weekOf : day => day, points = [];
  for (let id = idOf(range.from); id <= idOf(range.to); id++) {
    const r = by.get(id), first = step === "week" ? Math.max(weekStart(id), range.from) : id;
    points.push({
      id, now: r ? r.v[0] || 0 : 0, was: compared ? (r && r.was ? r.was[0] || 0 : 0) : null,
      label: step === "month" ? monthLabel(id).split(" ")[0] : dayLabel(first),
      long: step === "month" ? monthLabel(id) : step === "week" ? "أسبوع " + dayLabel(first) : WEEKDAYS[(id + 3) % 7] + " " + dayLong(id)
    });
  }
  return { step, points, total: result.total.v[0] || 0, was: compared && result.total.was ? result.total.was[0] || 0 : null, range };
}

/** أيام الاستلام وحدها (يوم فيه شراء)، من الأحدث: [{ id, long, now }]، أو null وهي تُحمَّل */
export function receipts(app) {
  const result = app.report({ rows: ["day"], values: ["bought"], only: onlyOf(app.state.purch) }, plainView(app));
  if (!result) return null;
  return result.rows.filter(r => r.v[0] > 0).map(r => ({ id: r.ids[0], long: WEEKDAYS[(r.ids[0] + 3) % 7] + " " + dayLong(r.ids[0]), now: r.v[0] })).sort((a, b) => b.id - a.id);
}

/** أرقام الفترة لكل مورد أو لكل صنف داخل الفلاتر: Map(رقم ← { bought, moved, sold })، أو null وهي تُحمَّل */
export function flows(app, field) {
  const { model, state } = app, view = plainView(app), only = onlyOf(state.purch), wh = model.warehouseId >= 0 ? model.places[model.warehouseId].raw : "";
  const bought = app.report({ rows: [field], values: ["bought"], only }, view), sold = app.report({ rows: [field], values: ["sold"], branches: true, only }, view);
  const moved = app.report({ rows: [field], values: ["got"], branches: true, only: Object.assign({ from: [wh] }, only) }, view);
  if (!bought || !sold || !moved) return null;
  const by = new Map(), at = id => { if (!by.has(id)) by.set(id, { bought: 0, moved: 0, sold: 0 }); return by.get(id) };
  bought.rows.forEach(r => { at(r.ids[0]).bought = r.v[0] || 0 });
  moved.rows.forEach(r => { at(r.ids[0]).moved = r.v[0] || 0 });
  sold.rows.forEach(r => { at(r.ids[0]).sold = r.v[0] || 0 });
  return by;
}

/** رصيد الآن لكل صنف داخل الفلاتر: [{ code, vendor, wh, br }]. مع لون أو مقاس يُحسب من مقاساته وحدها */
export function stockRows(app) {
  const { model, desk, state } = app, s = state.purch, whId = model.warehouseId;
  let rows = codeRows(model, desk);
  if (s.vendors.length) rows = rows.filter(r => s.vendors.indexOf(vendorName(model, r.vendor)) >= 0);
  if (s.items.length) rows = rows.filter(r => s.items.indexOf(model.codes.list[r.code]) >= 0);
  if (!s.color.length && !s.size.length) return rows.map(r => ({ code: r.code, vendor: r.vendor, wh: r.wh, br: r.br }));
  return rows.map(r => {
    let wh = 0, br = 0;
    for (const p of movementOf(model, desk, r.code, { color: s.color, size: s.size }).places) if (p.place === whId) wh += p.on; else br += p.on;
    return { code: r.code, vendor: r.vendor, wh, br };
  });
}

/* ───────────── الرقم والرسم ───────────── */

/** ما الذي تُعرض مشترياته: «كل الموردين» أو «41007 فروة · BLACK · L» */
function subject(app) {
  const { model, state } = app, s = state.purch, parts = [];
  if (s.vendors.length) parts.push(s.vendors.length === 1 ? s.vendors[0] : vendorsText(s.vendors.length));
  if (s.items.length === 1) { const id = model.codes.find(s.items[0]); parts.push(s.items[0] + (id >= 0 ? " " + model.nameOf(id) : "")) } else if (s.items.length) parts.push(itemsText(s.items.length));
  if (s.color.length) parts.push(s.color.length === 1 ? s.color[0] || "بلا لون" : colorsText(s.color.length));
  if (s.size.length) parts.push(s.size.length === 1 ? s.size[0] || "—" : sizesText(s.size.length));
  return parts.length ? parts.join(" · ") : "كل الموردين";
}

const percent = (part, whole) => whole > 0 ? Math.round(part / whole * 100) + "%" : "—";

function chartCard(app, data, list) {
  const s = app.state.purch, range = bar.rangeOf(app), dates = s.period.from || daysOf(range) === 1 ? "" : dayLabel(range.from) + " – " + dayLong(range.to);
  const body = () => {
    if (!data) return html`<div class="iv-chart wait">${loadingLine("100%", "100%")}</div>`;
    if (!data.total && !data.points.some(p => p.was)) return html`<p class="iv-none ivd-nochart">لا مشتريات بهذه الفلاتر في هذه الفترة. غيّر التاريخ أو امسح الفلاتر.</p>`;
    const points = data.points.map(p => ({ label: p.label, now: p.now, was: p.was, tip: tipText(p.long, [["", p.now, "pcs"], [p.was === null ? "" : AGAINST[s.compare], p.was, "pcs"]]) }));
    return html`${data.points.some(p => p.was) && legend(periodText(s.period, range), AGAINST[s.compare])}${columnChart(points, "pcs", roomInCard())}`;
  };
  const rate = data && data.was !== null ? change(data.total, data.was) : null, ready = list.every(x => x.f), sum = key => list.reduce((n, x) => n + (x.f ? x.f[key] : 0), 0), wh = list.reduce((n, x) => n + x.stock.wh, 0), br = list.reduce((n, x) => n + x.stock.br, 0);
  const number = value => ready ? html`<b>${comma(value)}</b>` : loadingLine("44px", "14px");
  return html`
    <section class="iv-card ivd-chartcard">
      <header>
        <div><small>${name(subject(app))} · ${periodText(s.period, range)}${dates && " · " + dates}</small>
          <h1>${data ? html`اشترينا <b>${comma(Math.round(data.total))}</b> قطعة${rate !== null && html` <em class="ivd-delta ${rate >= 0 ? "up" : "down"}"><bdi dir="ltr">${rateText(rate)}</bdi> ${VERSUS[s.compare]}</em>`}${data.was === null && data.total > 0 && html` <em>لا بيانات كافية للمقارنة</em>`}` : loadingLine("220px", "36px")}</h1></div>
        <div class="ivd-chartside">${segment("purch.compare", COMPARES, s.compare, "المقارنة")}<button class="iv-btn quiet small" data-do="app.page" data-arg="buying">${icon("cart")}خطة الشراء وأوامره</button></div>
      </header>
      ${body()}
      <footer>
        <span>تحوّل للفروع ${number(sum("moved"))}</span>
        <span>باعته الفروع ${number(sum("sold"))}${ready && data && data.total > 0 && html` · <b>${percent(sum("sold"), data.total)}</b> من المشترى`}</span>
        <span>في المستودع الآن <b>${comma(wh)}</b></span>
        <span>عند الفروع الآن <b>${comma(br)}</b></span>
        ${data && data.was !== null && html`<span>${AGAINST[s.compare]} <b>${comma(Math.round(data.was))}</b></span>`}
      </footer>
    </section>`;
}

/* ───────────── الجدول ───────────── */

/** الجدول بلا اختيار يتبع الفلاتر */
const autoBy = s => s.items.length ? "time" : s.vendors.length === 1 ? "item" : "vendor";
const byOf = s => s.by && !(s.by === "parts" && !s.items.length) ? s.by : autoBy(s);

const rate = (sold, bought) => bought > 0 ? Math.min(1, sold / bought) : 0;
const cell = (label, value, cls) => html`<span data-label="${label}" class="${cls || ""}">${value}</span>`;
const names = html`<div class="ivd-pu names"><span></span><span>اشترينا</span><span>تحوّل للفروع</span><span>باعته الفروع</span><span>بيع من المشترى</span><span>في المستودع</span><span>عند الفروع</span></div>`;

function line(key, what, f, stock, action, arg, tip) {
  const wait = () => loadingLine("44px", "16px");
  return html`
    <div class="ivd-pu" data-key="${key}">
      <span class="ivd-pile-what">${what}</span>
      ${cell("اشترينا", f ? comma(f.bought) : wait(), "ivd-strong")}
      ${cell("تحوّل للفروع", f ? comma(f.moved) : wait())}
      ${cell("باعته الفروع", f ? comma(f.sold) : wait())}
      <span class="ivd-val" data-label="بيع من المشترى">${f ? html`${meter(rate(f.sold, f.bought), f.bought > 0 && f.sold / f.bought >= .6 ? "good" : "")}<b>${percent(f.sold, f.bought)}</b>` : ""}</span>
      ${cell("في المستودع", comma(stock.wh), stock.wh > 0 ? "" : "iv-mut")}
      ${cell("عند الفروع", comma(stock.br), stock.br > 0 ? "" : "iv-mut")}
      ${action && html`<button class="iv-icon ivd-go" data-do="${action}" data-arg="${arg}" aria-label="${tip}">${arrow("next")}</button>`}
    </div>`;
}

/** سطر لكل مورد: ما له رصيد أو حركة في الفترة. الأكثر شراءً أولاً */
export function vendorList(app) {
  const stock = new Map(), by = flows(app, "vendor");
  for (const r of stockRows(app)) { const v = stock.get(r.vendor) || { wh: 0, br: 0, codes: 0 }; v.wh += r.wh; v.br += r.br; v.codes++; stock.set(r.vendor, v) }
  const ids = new Set(stock.keys());
  if (by) by.forEach((f, id) => ids.add(id));
  return Array.from(ids).map(id => ({ id, f: by ? by.get(id) || { bought: 0, moved: 0, sold: 0 } : null, stock: stock.get(id) || { wh: 0, br: 0, codes: 0 } }))
    .filter(x => x.stock.wh + x.stock.br > 0 || (x.f && x.f.bought + x.f.sold > 0)).sort((a, b) => (b.f ? b.f.bought : 0) - (a.f ? a.f.bought : 0) || b.stock.wh - a.stock.wh);
}

/** سطر لكل صنف داخل الفلاتر. الأكثر شراءً أولاً */
export function itemList(app) {
  const by = flows(app, "item");
  return stockRows(app).map(r => ({ id: r.code, f: by ? by.get(r.code) || { bought: 0, moved: 0, sold: 0 } : null, stock: { wh: r.wh, br: r.br } })).sort((a, b) => (b.f ? b.f.bought : 0) - (a.f ? a.f.bought : 0) || b.stock.wh - a.stock.wh);
}

function byVendor(app, list) {
  const { model, state } = app;
  if (!list.length) return none("لا مشتريات ولا رصيد بهذه الفلاتر.");
  return html`${names}${list.map(x => { const text = model.vendors.list[x.id] || "", chosen = state.purch.vendors.indexOf(text) >= 0; return line(x.id, text
    ? html`<button class="ivd-code" data-do="purch.vendor" data-arg="${text}" aria-pressed="${chosen}"><b>${name(text)}</b><span>${itemsText(x.stock.codes)}</span></button>`
    : html`<span class="ivd-code"><b>بلا مورد</b><span>${itemsText(x.stock.codes)}</span></span>`, x.f, x.stock, text && "purch.vendor", text, "افتح أصناف المورد") })}`;
}

function byItem(app) {
  const { model, state } = app, s = state.purch, list = itemList(app), shown = list.slice(0, s.shown);
  if (!list.length) return none("لا مشتريات ولا رصيد بهذه الفلاتر.");
  return html`${names}${shown.map(x => { const code = model.codes.list[x.id]; return line(x.id, html`${photo(app, x.id)}<button class="ivd-code" data-do="purch.item" data-arg="${code}" aria-pressed="${s.items.indexOf(code) >= 0}"><b data-notr>${code}</b><span data-notr>${model.nameOf(x.id)}</span></button>`, x.f, x.stock, "app.item", code, "افتح حركته في الفروع") })}
    ${list.length > shown.length && html`<button class="iv-link ivd-smore" data-do="purch.more">اعرض ${comma(Math.min(PAGE, list.length - shown.length))} أخرى (من ${comma(list.length)})</button>`}`;
}

/** ألوان الصنف المختار × مقاساته: ما اشتريناه في الفترة، وتحته ما في المستودع الآن */
function byParts(app) {
  const { model, desk, state } = app, s = state.purch, many = s.items.length > 1;
  const result = app.report({ rows: ["item", "color", "size"], values: ["bought"], only: onlyOf(s) }, plainView(app));
  if (!result) return waiting();
  const bought = new Map(result.rows.map(r => [r.ids.join("|"), r.v[0] || 0])), lines = [], sizes = new Set();
  for (const text of s.items) {
    const code = model.codes.find(text);
    if (!(code >= 0)) continue;
    for (const color of movementOf(model, desk, code, { color: s.color, size: s.size }).colors) {
      const cells = new Map(); let sum = 0, wh = 0;
      for (const x of color.sizes) { const n = bought.get(code + "|" + model.sku.color[x.sku] + "|" + model.sku.size[x.sku]) || 0; cells.set(x.size, { n, wh: x.wh }); sum += n; wh += x.wh; sizes.add(x.size) }
      lines.push({ key: code + "|" + color.color, code: text, color: color.color, cells, sum, wh });
    }
  }
  if (!lines.length) return none("لا ألوان ولا مقاسات لهذا الصنف بهذه الفلاتر.");
  const cols = Array.from(sizes).sort((a, b) => sizeOrder(a) - sizeOrder(b)), top = lines.reduce((n, x) => Math.max(n, ...Array.from(x.cells.values()).map(c => c.n)), 0);
  const one = c => !c ? html`<td class="void"></td>` : html`<td class="${c.n ? "" : "zero"}">${c.n > 0 && html`<i style="opacity:${(c.n / top * 0.3).toFixed(3)}"></i>`}<b>${comma(c.n)}</b><small class="${c.wh > 0 ? "iv-good" : ""}">${comma(c.wh)}</small></td>`;
  return html`<div class="ivd-matrix ivd-sx"><table>
    <thead><tr><th colspan="2">اللون</th>${cols.map(size => html`<th data-notr>${size || "—"}</th>`)}<th>المجموع</th></tr></thead>
    <tbody>${lines.map(x => html`<tr data-key="${x.key}"><th>${many && html`<bdi data-notr>${x.code}</bdi> `}<span data-notr>${x.color || "بلا لون"}</span></th><td class="ivd-who"><b>اشترينا</b><small>المستودع الآن</small></td>${cols.map(size => one(x.cells.get(size)))}<td class="sum"><b>${comma(x.sum)}</b><small>${comma(x.wh)}</small></td></tr>`)}</tbody>
  </table></div>`;
}

function byTime(app) {
  const s = app.state.purch, list = receipts(app);
  if (!list) return waiting();
  if (!list.length) return none("لا استلام من الموردين بهذه الفلاتر في هذه الفترة.");
  const all = s.old ? list.slice().reverse() : list, rows = all.slice(0, s.days), top = all.reduce((n, p) => Math.max(n, p.now), 0), total = all.reduce((n, p) => n + p.now, 0);
  return html`${head("يوم الاستلام", "اشترينا", false)}${rows.map(p => row({ key: p.id, what: html`<b class="what when">${p.long}</b>`, now: p.now, was: null }, null, top, total))}
    ${all.length > rows.length && html`<button class="iv-link ivd-smore" data-do="purch.moreDays">اعرض ${comma(Math.min(DAYS, all.length - rows.length))} أخرى (من ${comma(all.length)})</button>`}`;
}

function table(app, list) {
  const s = app.state.purch, by = byOf(s), tabs = [["vendor", "حسب المورد"], ["item", "حسب الصنف"], ["parts", "حسب اللون والمقاس"], ["time", "أيام الاستلام"]];
  const hint = by === "vendor" ? "اضغط على مورد ليصير هو الفلتر، فترى أصنافه." : by === "item" ? "اضغط على صنف ليصير هو الفلتر، فترى أيام استلامه." : by === "parts" ? "الرقم الكبير ما اشتريناه في الفترة، وتحته ما في المستودع الآن." : "";
  return html`
    <section class="iv-card ivd-st">
      <header>
        <div class="ivd-seg" role="group" aria-label="طريقة عرض الجدول">${tabs.map(([id, text]) => id === "parts" && !s.items.length
          ? html`<button class="off" data-do="purch.first" data-tip="اختر الصنف أولاً">${text}</button>`
          : html`<button data-do="purch.by" data-arg="${id}" aria-pressed="${id === by}">${text}</button>`)}</div>
        ${hint && html`<small>${hint}</small>`}${by === "time" && html`<button class="iv-link ivd-sord" data-do="purch.order">${s.old ? "الترتيب: من الأقدم" : "الترتيب: من الأحدث"}</button>`}
      </header>
      ${by === "vendor" ? byVendor(app, list) : by === "item" ? byItem(app) : by === "parts" ? byParts(app) : byTime(app)}
    </section>`;
}

export function view(app) {
  const list = vendorList(app);                                                   // مجموعها = أرقام الفترة والرصيد داخل الفلاتر
  return html`${bar.view(app)}${chartCard(app, series(app), list)}${table(app, list)}`;
}

/* ───────────── الأفعال ───────────── */

/** تغيير المورد أو الصنف يعيد الجدول إلى ما يتبع الفلاتر، إلا أيام الاستلام فتبقى */
function set(app, change) {
  const s = app.state.purch, follow = (change.items || change.vendors) && s.by !== "time" && change.by === undefined;
  app.state.purch = Object.assign({}, s, { shown: PAGE, days: DAYS }, change, follow ? { by: "" } : {});
  app.redraw();
}

/** شريط الفلاتر المشترك (inv-bar.js): المورد مكان الفرع. المسح يُبقي التاريخ والمقارنة */
const bar = filterBar("purch", set, app => { const s = app.state.purch; app.state.purch = Object.assign(start(s.period), { compare: s.compare }); app.redraw() }, { first: "vendors" });

export const actions = Object.assign({}, bar.actions, {
  compare(app, id) { set(app, { compare: id }) },
  by(app, id) { set(app, { by: id }) },
  vendor(app, text) { const { vendors } = app.state.purch, same = vendors.length === 1 && vendors[0] === text; set(app, Object.assign(bar.withVendors(app, same ? [] : [text]), { by: "" })); window.scrollTo(0, 0) },
  item(app, code) { const { items } = app.state.purch; set(app, Object.assign(bar.withItems(app, items.length === 1 && items[0] === code ? [] : [code]), { by: "" })); window.scrollTo(0, 0) },
  order(app) { set(app, { old: !app.state.purch.old }) },
  moreDays(app) { app.state.purch = Object.assign({}, app.state.purch, { days: app.state.purch.days + DAYS }); app.redraw() },
  more(app) { app.state.purch = Object.assign({}, app.state.purch, { shown: app.state.purch.shown + PAGE }); app.redraw() }
});

export const inputs = bar.inputs;
