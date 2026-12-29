/*
  inv-sales.js — المبيعات: شريط الفلاتر نفسه (الفرع · التاريخ · الصنف · اللون · المقاس)، ثم الرقم ورسمه، ثم جدول واحد يتبع الفلاتر.

  الجدول له أربعة أوجه: حسب الفرع · حسب الصنف · حسب اللون والمقاس (لصنف مختار) · حسب الوقت.
    بلا اختيار يتبع الفلاتر: بلا فرع ← الفروع، فرع واحد ← أصنافه، وصنف مختار ← مبيعاته يوماً بيوم.
    الضغط على فرع أو صنف يجعله الفلتر، فينتقل الجدول إلى ما بعده.
    جدول الوقت يعرض كل أيام الفترة يوماً بيوم مهما طالت (الرسم وحده يجمعها أسابيع أو شهوراً)، من الأقدم أو من الأحدث.
  الرسم بحسب طول الفترة: يوم واحد ← ساعاته، حتى شهرين ← يوماً بيوم، حتى نصف سنة ← أسبوعاً بأسبوع، وأطول ← شهراً بشهر.
  الأرقام من محرك التقارير نفسه (المبيعات بالقطع بعد المرتجع). الريال لمن له صلاحيته فقط، ولا ريال مع فلتر المقاس (المبالغ تصل للون لا للمقاس).
*/

import { toDate, toIso } from "./inv-model.js";
import { dayLabel, dayLong, hourLabel, monthLabel, sizeOrder } from "./inv-query.js";
import { change, changeText, comma, periodText } from "./inv-report.js";
import { columnChart, legend, lineChart, tipText } from "./inv-chart.js";
import { html, loadingLine, name, roomInCard } from "./inv-ui.js";
import { meter, segment } from "./inv-parts.js";
import { branchesText, colorsText, filterBar, itemsText, onlyOf, placeName, sizesText } from "./inv-bar.js";

const PAGE = 20, DAYS = 62;                          // أصناف تُعرض أولاً، وأيام تُعرض أولاً في جدول الوقت
const UNITS = [["pcs", "بالقطع"], ["sar", "بالريال"]], COMPARES = [["prev", "الفترة السابقة"], ["year", "السنة الماضية"]];
const VERSUS = { prev: "عن الفترة السابقة", year: "عن السنة الماضية", week: "عن اليوم نفسه من الأسبوع الماضي" };
const AGAINST = { prev: "الفترة السابقة", year: "السنة الماضية", week: "اليوم نفسه من الأسبوع الماضي" };
const STEP_TEXT = { hour: "ساعة بساعة", day: "يوماً بيوم", week: "أسبوعاً بأسبوع", month: "شهراً بشهر" };
const WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const monthOf = day => { const d = toDate(day); return (d.getUTCFullYear() - 2020) * 12 + d.getUTCMonth() };
const weekOf = day => Math.floor((day + 3) / 7), weekStart = week => week * 7 - 3;       // الأسبوع يبدأ الأحد، كما في محرك التقارير

/** period = فترة اختارها المستخدم من قبل. by فارغ = الجدول يتبع الفلاتر */
export const start = period => ({ places: [], items: [], color: [], size: [], period: period || { days: 30 }, unit: "pcs", compare: "prev", by: "", shown: PAGE, days: DAYS, old: true });

/* ───────────── ما يُسأل عنه ───────────── */

const moneyOn = app => app.source.canMoney && app.state.sales.unit === "sar" && !app.state.sales.size.length;
const valueOf = app => moneyOn(app) ? "amt" : "sold";
const daysOf = range => range.to - range.from + 1;

/** بماذا نقارن: يوم واحد يقارَن باليوم نفسه من الأسبوع الماضي لا بأمسه */
function compareOf(app) {
  const s = app.state.sales, range = bar.rangeOf(app);
  if (s.compare === "prev" && daysOf(range) === 1) return { id: "week", mode: { from: toIso(range.from - 7), to: toIso(range.from - 7) } };
  return { id: s.compare, mode: s.compare };
}
const viewOf = app => ({ period: app.state.sales.period, compare: compareOf(app).mode, filters: {} });
const stepOf = range => { const n = daysOf(range); return n === 1 ? "hour" : n <= 62 ? "day" : n <= 200 ? "week" : "month" };

/**
 * نقاط الرسم وجدول الوقت: { step, points: [{ id, label, long, now, was }], total, was, range }، أو null وهي تُحمَّل.
 * ساعات اليوم من جدول الفواتير (لا تعرف الصنف ولا الريال)، فلو لم تتوفر عُرضت الأيام الأربعة عشر حتى ذلك اليوم (recent).
 */
export function series(app) {
  const s = app.state.sales, view = viewOf(app), value = valueOf(app), range = bar.rangeOf(app), only = onlyOf(s), step = stepOf(range);
  if (step === "hour") {
    const total = app.report({ rows: ["day"], values: [value], branches: true, only, ended: true }, view);
    const hours = s.items.length || value === "amt" ? { rows: [] } : app.report({ rows: ["hour"], values: ["pieces"], branches: true, only: s.places.length ? { place: s.places } : {} }, Object.assign({}, view, { compare: "" }));
    if (!total || !hours) return null;
    const sum = total.total.v[0] || 0, was = total.past && total.total.was ? total.total.was[0] || 0 : null;
    const by = new Map(hours.rows.filter(row => row.ids[0] < 24).map(row => [row.ids[0], row.v[0] || 0])), ids = Array.from(by.keys()).sort((a, b) => a - b), points = [];
    if (ids.length) for (let h = ids[0]; h <= ids[ids.length - 1]; h++) points.push({ id: h, label: hourLabel(h), long: hourLabel(h), now: by.get(h) || 0, was: null });
    if (points.length) return { step, points, total: sum, was, range };
    const recent = app.report({ rows: ["day"], values: [value], branches: true, only }, { period: { from: toIso(range.to - 13), to: toIso(range.to) }, compare: "", filters: {} });
    if (!recent) return null;
    const byDay = new Map(recent.rows.map(row => [row.ids[0], row.v[0] || 0]));
    for (let id = range.to - 13; id <= range.to; id++) points.push({ id, label: dayLabel(id), long: WEEKDAYS[(id + 3) % 7] + " " + dayLong(id), now: byDay.get(id) || 0, was: null });
    return { step: "day", points, total: sum, was, range, recent: true };
  }
  const result = app.report({ rows: [step], values: [value], branches: true, only, ended: true }, view);        // ended: يوم بلا بيع الآن يبقى برقم مقارنته
  if (!result) return null;
  const by = new Map(result.rows.map(row => [row.ids[0], row])), compared = !!result.past, idOf = step === "month" ? monthOf : step === "week" ? weekOf : day => day, points = [];
  for (let id = idOf(range.from); id <= idOf(range.to); id++) {
    const row = by.get(id), first = step === "week" ? Math.max(weekStart(id), range.from) : id;
    points.push({
      id, now: row ? row.v[0] || 0 : 0, was: compared ? (row && row.was ? row.was[0] || 0 : 0) : null,
      label: step === "month" ? monthLabel(id).split(" ")[0] : dayLabel(first),
      long: step === "month" ? monthLabel(id) : step === "week" ? "أسبوع " + dayLabel(first) : WEEKDAYS[(id + 3) % 7] + " " + dayLong(id)
    });
  }
  return { step, points, total: result.total.v[0] || 0, was: compared && result.total.was ? result.total.was[0] || 0 : null, range };
}

/* ───────────── الرقم والرسم ───────────── */

/** ما الذي تُعرض مبيعاته: «كل الشركة» أو «41007 فروة · BLACK · L · الملقا» */
function subject(app) {
  const { model, state } = app, s = state.sales, parts = [];
  if (s.items.length === 1) { const id = model.codes.find(s.items[0]); parts.push(s.items[0] + (id >= 0 ? " " + model.nameOf(id) : "")) } else if (s.items.length) parts.push(itemsText(s.items.length));
  if (s.color.length) parts.push(s.color.length === 1 ? s.color[0] || "بلا لون" : colorsText(s.color.length));
  if (s.size.length) parts.push(s.size.length === 1 ? s.size[0] || "—" : sizesText(s.size.length));
  if (s.places.length) parts.push(s.places.length === 1 ? placeName(app, s.places[0]) : branchesText(s.places.length));
  return parts.length ? parts.join(" · ") : "كل الشركة";
}

/** نسبة التغيّر. عشرة أضعاف فأكثر تُكتب «×35» بدل ‎+3400%‎ */
export const rateText = rate => rate >= 9 ? "×" + comma(Math.round(rate + 1)) : changeText(rate);
const delta = (now, was) => { const rate = was === null || was === undefined ? null : change(now, was); return html`<i class="ivd-delta ${rate === null ? "" : rate >= 0 ? "up" : "down"}">${rate !== null && html`<bdi dir="ltr">${rateText(rate)}</bdi>`}</i>` };

function chartCard(app, data) {
  const s = app.state.sales, money = moneyOn(app), unit = money ? "sar" : "pcs", word = money ? "ريال" : "قطعة", against = compareOf(app).id, range = bar.rangeOf(app);
  const dates = s.period.from || daysOf(range) === 1 ? "" : dayLabel(range.from) + " – " + dayLong(range.to);
  const body = () => {
    if (!data) return html`<div class="iv-chart wait">${loadingLine("100%", "100%")}</div>`;
    if (!data.total && !data.points.some(p => p.now)) return html`<p class="iv-none ivd-nochart">لا مبيعات بهذه الفلاتر في هذه الفترة. غيّر التاريخ أو امسح الفلاتر.</p>`;
    const points = data.points.map(p => ({ label: p.label, now: p.now, was: p.was, tip: tipText(p.long, [["", p.now, unit], [p.was === null ? "" : AGAINST[against], p.was, unit]]) }));
    return html`${data.recent && html`<p class="ivd-chartnote">مبيعات الساعات غير متوفرة لهذا اليوم بهذه الفلاتر، فهذه الأيام الأربعة عشر حتى اليوم المختار.</p>`}${data.points.some(p => p.was) && legend(periodText(s.period, range), AGAINST[against])}${data.step === "day" && !data.recent ? lineChart(points, unit, roomInCard()) : columnChart(points, unit, roomInCard())}`;
  };
  const rate = data && data.was !== null ? change(data.total, data.was) : null, best = data && data.points.length > 1 ? data.points.reduce((a, b) => b.now > a.now ? b : a) : null;
  return html`
    <section class="iv-card ivd-chartcard">
      <header>
        <div><small>${name(subject(app))} · ${periodText(s.period, range)}${dates && " · " + dates}</small>
          <h1>${data ? html`<b>${comma(Math.round(data.total))}</b> ${word}${rate !== null && html` <em class="ivd-delta ${rate >= 0 ? "up" : "down"}"><bdi dir="ltr">${rateText(rate)}</bdi> ${VERSUS[against]}</em>`}${data.was === null && data.total > 0 && html` <em>لا بيانات كافية للمقارنة</em>`}` : loadingLine("220px", "36px")}</h1></div>
        <div class="ivd-chartside">${segment("sales.compare", COMPARES, s.compare, "المقارنة")}${app.source.canMoney && !s.size.length && segment("sales.unit", UNITS, s.unit, "الوحدة")}</div>
      </header>
      ${body()}
      ${data && data.total > 0 && html`<footer>
        ${daysOf(range) > 1 && html`<span>المتوسط اليومي <b>${comma(Math.round(data.total / daysOf(range)))}</b></span>`}
        ${best && best.now > 0 && html`<span>الأعلى: <b>${best.long}</b> (${comma(Math.round(best.now))})</span>`}
        ${data.was !== null && html`<span>${AGAINST[against]} <b>${comma(Math.round(data.was))}</b></span>`}
      </footer>`}
    </section>`;
}

/* ───────────── الجدول ───────────── */

/** الجدول بلا اختيار يتبع الفلاتر */
const autoBy = s => s.items.length ? "time" : s.places.length === 1 ? "item" : "place";
const byOf = s => s.by && !(s.by === "parts" && !s.items.length) ? s.by : autoBy(s);

/** سطر: ترتيبه · اسمه · شريط بنسبته من الأعلى · قيمته · حصته من المجموع · تغيّره */
/* سطر الجدول ورأسه وحالتا الانتظار والفراغ: تستعملها «المشتريات» أيضاً */
export const row = (x, i, top, total, more) => html`
  <${x.act ? "button" : "div"} class="ivd-sr"${x.act && html` data-do="${x.act}" data-arg="${x.arg}" aria-pressed="${!!x.on}"`} data-key="${x.key}">
    <span class="ivd-n">${i === null ? "" : i + 1}</span>${x.what}
    ${meter(top > 0 ? Math.max(0, x.now) / top : 0)}<b class="num">${comma(Math.round(x.now))}</b>
    <em>${total > 0 ? (x.now / total * 100).toFixed(1) + "%" : ""}</em>${delta(x.now, x.was)}${more}
  </${x.act ? "button" : "div"}>`;
export const head = (what, value, compared) => html`<div class="ivd-sr head" aria-hidden="true"><span></span><span>${what}</span><span></span><span class="num">${value}</span><span>الحصة</span><span>${compared && "التغيّر"}</span></div>`;
export const waiting = () => Array.from({ length: 6 }, () => html`<div class="ivd-sr wait">${loadingLine("100%", "22px")}</div>`);
export const none = text => html`<p class="iv-none">${text || "لا مبيعات بهذه الفلاتر في هذه الفترة."}</p>`;
const wasOf = (result, r) => result.past ? (r.was ? r.was[0] || 0 : 0) : null;

function byPlace(app, title) {
  const { model, state } = app, s = state.sales, only = onlyOf(s);
  delete only.place;                                                              // كل الفروع دائماً، والمختار منها معلَّم: يُرى ترتيبه بينها
  const result = app.report({ rows: ["place"], values: [valueOf(app)], branches: true, only }, viewOf(app));
  if (!result) return waiting();
  const rows = result.rows.filter(r => r.v[0] > 0).sort((a, b) => b.v[0] - a.v[0]), total = rows.reduce((n, r) => n + r.v[0], 0), top = rows.length ? rows[0].v[0] : 0;
  if (!rows.length) return none();
  return html`${head("الفرع", title, !!result.past)}${rows.map((r, i) => { const place = model.places[r.ids[0]]; return row({ key: place.raw, act: "sales.place", arg: place.raw, on: s.places.indexOf(place.raw) >= 0, what: html`<b class="what">${name(place.name)}</b>`, now: r.v[0], was: wasOf(result, r) }, i, top, total) })}`;
}

function byItem(app, title) {
  const { model, state } = app, s = state.sales, result = app.report({ rows: ["item"], values: [valueOf(app)], branches: true, only: onlyOf(s) }, viewOf(app));
  if (!result) return waiting();
  const rows = result.rows.filter(r => r.v[0] > 0).sort((a, b) => b.v[0] - a.v[0]), total = rows.reduce((n, r) => n + r.v[0], 0), top = rows.length ? rows[0].v[0] : 0;
  if (!rows.length) return none();
  return html`${head("الصنف", title, !!result.past)}${rows.slice(0, s.shown).map((r, i) => { const code = model.codes.list[r.ids[0]]; return row({ key: code, act: "sales.item", arg: code, on: s.items.indexOf(code) >= 0, what: html`<b class="what"><bdi data-notr>${code}</bdi> <span>${name(model.nameOf(r.ids[0]))}</span></b>`, now: r.v[0], was: wasOf(result, r) }, i, top, total) })}
    ${rows.length > s.shown && html`<button class="iv-link ivd-smore" data-do="sales.more">اعرض ${comma(Math.min(PAGE, rows.length - s.shown))} أخرى (من ${comma(rows.length)})</button>`}`;
}

/** ألوان الصنف المختار × مقاساته بالقطع. بالريال: الألوان وحدها (المبالغ لا تصل للمقاس) */
function byParts(app, title) {
  const { model, state } = app, s = state.sales, money = moneyOn(app), many = s.items.length > 1;
  const result = app.report({ rows: money ? ["item", "color"] : ["item", "color", "size"], values: [valueOf(app)], branches: true, only: onlyOf(s) }, Object.assign({}, viewOf(app), money ? {} : { compare: "" }));
  if (!result) return waiting();
  /* اسم اللون كما هو مكتوب للصنف في النظام، وهو نفسه ما في فلتر اللون */
  const written = new Map(), colorText = r => { const key = r.ids[0] + "|" + r.ids[1]; if (!written.has(key)) { let text = model.colors.list[r.ids[1]] || ""; for (const sku of model.skusOf(r.ids[0])) if (model.sku.color[sku] === r.ids[1]) { text = model.skuText[sku][1]; break } written.set(key, text) } return written.get(key) };
  const label = r => html`<b class="what">${many && html`<bdi data-notr>${model.codes.list[r.ids[0]]}</bdi> `}<span data-notr>${colorText(r) || "بلا لون"}</span></b>`;
  if (money) {
    const rows = result.rows.filter(r => r.v[0] > 0).sort((a, b) => b.v[0] - a.v[0]), total = rows.reduce((n, r) => n + r.v[0], 0), top = rows.length ? rows[0].v[0] : 0;
    return rows.length ? html`${head("اللون", title, !!result.past)}${rows.map((r, i) => row({ key: r.ids[0] + "|" + r.ids[1], what: label(r), now: r.v[0], was: wasOf(result, r) }, i, top, total))}<p class="ivd-snote">المبالغ تصل للون لا للمقاس. للمقاسات اختر «بالقطع».</p>` : none();
  }
  const lines = new Map(), sizes = new Set(), bySize = new Map();
  for (const r of result.rows) {
    if (!r.v[0]) continue;
    const key = r.ids[0] + "|" + r.ids[1], size = model.sizes.list[r.ids[2]] || "";
    if (!lines.has(key)) lines.set(key, { key, r, sum: 0, cells: new Map() });
    const line = lines.get(key);
    line.cells.set(size, (line.cells.get(size) || 0) + r.v[0]); line.sum += r.v[0]; sizes.add(size); bySize.set(size, (bySize.get(size) || 0) + r.v[0]);
  }
  const list = Array.from(lines.values()).sort((a, b) => b.sum - a.sum), cols = Array.from(sizes).sort((a, b) => sizeOrder(a) - sizeOrder(b)), all = list.reduce((n, x) => n + x.sum, 0);
  if (!list.length) return none();
  const top = list.reduce((n, x) => Math.max(n, ...Array.from(x.cells.values())), 0), cell = n => n ? html`<td><i style="opacity:${(Math.max(0, n) / top * 0.3).toFixed(3)}"></i><b>${comma(n)}</b></td>` : html`<td class="zero"><b>0</b></td>`;
  return html`<div class="ivd-matrix ivd-sx"><table>
    <thead><tr><th>اللون</th>${cols.map(size => html`<th data-notr>${size || "—"}</th>`)}<th>المجموع</th><th>الحصة</th></tr></thead>
    <tbody>${list.map(x => html`<tr data-key="${x.key}"><th>${label(x.r)}</th>${cols.map(size => cell(x.cells.get(size) || 0))}<td class="sum"><b>${comma(x.sum)}</b></td><td class="sum">${all > 0 ? (x.sum / all * 100).toFixed(1) + "%" : ""}</td></tr>`)}
      ${list.length > 1 && html`<tr class="total" data-key="total"><th>المجموع</th>${cols.map(size => html`<td class="sum"><b>${comma(bySize.get(size) || 0)}</b></td>`)}<td class="sum"><b>${comma(all)}</b></td><td class="sum"></td></tr>`}</tbody>
  </table></div>`;
}

/** أيام الفترة كلها يوماً بيوم مهما طالت. الرسم يجمع الفترة الطويلة أسابيع أو شهوراً، والجدول لا */
export function daily(app, data) {
  if (!data || data.step === "day" || data.step === "hour") return data;
  const result = app.report({ rows: ["day"], values: [valueOf(app)], branches: true, only: onlyOf(app.state.sales), ended: true }, viewOf(app));
  if (!result) return null;
  const by = new Map(result.rows.map(r => [r.ids[0], r])), compared = !!result.past, points = [];
  for (let id = data.range.from; id <= data.range.to; id++) { const r = by.get(id); points.push({ id, label: dayLabel(id), long: WEEKDAYS[(id + 3) % 7] + " " + dayLong(id), now: r ? r.v[0] || 0 : 0, was: compared ? (r && r.was ? r.was[0] || 0 : 0) : null }) }
  return { step: "day", points, total: data.total, was: data.was, range: data.range };
}

function byTime(app, data, title) {
  const s = app.state.sales, d = daily(app, data);
  if (!d) return waiting();
  const all = s.old ? d.points : d.points.slice().reverse(), rows = all.slice(0, s.days), top = all.reduce((n, p) => Math.max(n, p.now), 0), total = all.reduce((n, p) => n + p.now, 0);
  if (!total) return none();
  return html`${head(d.step === "hour" ? "الساعة" : "اليوم", title, d.was !== null)}${rows.map(p => row({ key: p.id, what: html`<b class="what when">${p.long}</b>`, now: p.now, was: p.was }, null, top, total))}
    ${all.length > rows.length && html`<button class="iv-link ivd-smore" data-do="sales.moreDays">اعرض ${comma(Math.min(DAYS, all.length - rows.length))} أخرى (من ${comma(all.length)})</button>`}`;
}

function table(app, data) {
  const s = app.state.sales, by = byOf(s), title = moneyOn(app) ? "المبيعات بالريال" : "المبيعات بالقطع", step = data && data.step === "hour" ? "hour" : "day";
  const tabs = [["place", "حسب الفرع"], ["item", "حسب الصنف"], ["parts", "حسب اللون والمقاس"], ["time", STEP_TEXT[step]]];
  const hint = by === "place" ? "اضغط على فرع ليصير هو الفلتر." : by === "item" ? "اضغط على صنف ليصير هو الفلتر، فترى ألوانه ومقاساته." : "";
  return html`
    <section class="iv-card ivd-st">
      <header>
        <div class="ivd-seg" role="group" aria-label="طريقة عرض الجدول">${tabs.map(([id, text]) => id === "parts" && !s.items.length
          ? html`<button class="off" data-do="sales.first" data-tip="اختر الصنف أولاً">${text}</button>`
          : html`<button data-do="sales.by" data-arg="${id}" aria-pressed="${id === by}">${text}</button>`)}</div>
        ${hint && html`<small>${hint}</small>`}${by === "time" && step === "day" && html`<button class="iv-link ivd-sord" data-do="sales.order">${s.old ? "الترتيب: من الأقدم" : "الترتيب: من الأحدث"}</button>`}
      </header>
      ${by === "place" ? byPlace(app, title) : by === "item" ? byItem(app, title) : by === "parts" ? byParts(app, title) : byTime(app, data, title)}
    </section>`;
}

export function view(app) {
  const data = series(app);
  return html`${bar.view(app)}${chartCard(app, data)}${table(app, data)}`;
}

/* ───────────── الأفعال ───────────── */

/** تغيير الفرع أو الصنف يعيد الجدول إلى ما يتبع الفلاتر، إلا جدول الوقت فيبقى */
function set(app, change) {
  const s = app.state.sales, follow = (change.items || change.places) && s.by !== "time" && change.by === undefined;
  app.state.sales = Object.assign({}, s, { shown: PAGE, days: DAYS }, change, follow ? { by: "" } : {});
  app.redraw();
}

/** شريط الفلاتر المشترك (inv-bar.js) بأفعال هذه الصفحة. المسح يُبقي التاريخ والوحدة والمقارنة */
const bar = filterBar("sales", set, app => { const s = app.state.sales; app.state.sales = Object.assign(start(s.period), { unit: s.unit, compare: s.compare }); app.redraw() });

export const actions = Object.assign({}, bar.actions, {
  unit(app, id) { set(app, { unit: id }) },
  compare(app, id) { set(app, { compare: id }) },
  by(app, id) { set(app, { by: id }) },
  place(app, raw) { const { places } = app.state.sales; set(app, { places: places.length === 1 && places[0] === raw ? [] : [raw], by: "" }) },
  item(app, code) { const { items } = app.state.sales; set(app, Object.assign(bar.withItems(app, items.length === 1 && items[0] === code ? [] : [code]), { by: "" })) },
  order(app) { set(app, { old: !app.state.sales.old }) },
  moreDays(app) { app.state.sales = Object.assign({}, app.state.sales, { days: app.state.sales.days + DAYS }); app.redraw() },
  more(app) { app.state.sales = Object.assign({}, app.state.sales, { shown: app.state.sales.shown + PAGE }); app.redraw() }
});

export const inputs = bar.inputs;
