/*
  inv-item.js — صفحة صنف واحد: هل هو موزّع صح؟ ومن ينقصه ومن عنده زيادة؟ وماذا أرسل؟

  جدول واحد: المستودع ثم كل فرع × المقاسات. الملوّن ناقص، وآخر عمود القرار.
*/

import { dayLabel, lastFullDay, needsOf, planOf, sizeOrder } from "./inv-query.js";
import { change, changeText, cellText, comma, compareShort, countWord, periodRange, periodText } from "./inv-report.js";
import { html, icon, isolate, loadingLine, name, roomInCard } from "./inv-ui.js";
import { confirmOrders, piecesText } from "./inv-orders.js";
import { photo, says } from "./inv-parts.js";
import { spreadOrder } from "./inv-items.js";
import { FLAGS, itemLives } from "./inv-life.js";
import { buyingNow } from "./inv-buying-page.js";
import { salesTrend } from "./inv-summary.js";

/* ───────────── البيانات ───────────── */

/** ألوان الصنف ورصيد كل لون، الأكثر رصيداً أولاً */
function colorsOf(app, codeId) {
  const { model, rules } = app, { shelf } = planOf(model, rules), byColor = new Map();
  for (const sku of model.skusOf(codeId)) {
    let on = 0; for (let place = 0; place < model.places.length; place++) on += shelf.stock(sku, place);
    byColor.set(model.sku.color[sku], (byColor.get(model.sku.color[sku]) || 0) + on);
  }
  return Array.from(byColor, ([id, on]) => ({ id, on, text: model.colors.list[id] || "بلا لون" })).sort((a, b) => b.on - a.on);
}

/**
 * الجدول: لكل مخزن خانة لكل مقاس { on, wanted, need } وقراره.
 * الكميات من النواقص نفسها التي تعرضها صفحة النواقص والتقارير، فلا يختلف رقمان في صفحتين.
 */
function matrixOf(app, codeId, colorId) {
  const { model, rules } = app, { shelf } = planOf(model, rules), needs = needsOf(model, rules), skus = model.skusOf(codeId).filter(sku => colorId < 0 || model.sku.color[sku] === colorId), wh = model.warehouseId;
  const sizes = Array.from(new Set(skus.map(sku => model.sku.size[sku]))).sort((a, b) => sizeOrder(model.sizes.list[a]) - sizeOrder(model.sizes.list[b])), mine = new Set(skus), plan = needs.filter(need => mine.has(need.sku));
  const rows = new Map(), listed = (wh < 0 ? [] : [wh]).concat(spreadOrder(app));
  const places = Array.from(new Set(listed.concat(...plan.map(need => [need.to].concat(need.sources.map(s => s.from))))));      // فرع خلا من البضاعة قد يكون له اقتراح
  places.forEach(id => rows.set(id, { id, place: model.places[id], cells: new Map(sizes.map(size => [size, { on: 0, wanted: false, need: 0 }])), on: 0, coming: 0, gets: 0, gives: 0, buy: 0 }));
  for (const sku of skus) for (const id of places) {
    const row = rows.get(id), cell = row.cells.get(model.sku.size[sku]), on = shelf.stock(sku, id);
    cell.on += on; row.on += on; row.coming += shelf.arriving(sku, id);
    if (row.place.kind === "br" && shelf.wanted(sku, id)) cell.wanted = true;
  }
  for (const need of plan) {
    const row = rows.get(need.to);
    row.cells.get(model.sku.size[need.sku]).need += need.need; row.buy += need.buy;
    need.sources.forEach(s => { row.gets += s.qty; rows.get(s.from).gives += s.qty });
  }
  return { sizes, rows: places.map(id => rows.get(id)), plan };
}

/* ───────────── الحكم ───────────── */

/** جملة واحدة: موزّع أم لا، ومن ينقصه، وهل يُغطّى */
function verdict(app, matrix, sold) {
  const branches = matrix.rows.filter(row => row.place.kind === "br"), have = branches.filter(row => row.on > 0).length, short = branches.filter(row => row.gets || row.buy), gets = short.reduce((sum, row) => sum + row.gets, 0), buy = short.reduce((sum, row) => sum + row.buy, 0), wh = matrix.rows.find(row => row.place.kind === "wh");
  const where = have === branches.length ? "موجود في كل الفروع" : have ? "موجود في " + have + " من " + branches.length + " فرعاً" : wh && wh.on ? "في المستودع فقط، ولا رصيد له في أي فرع" : "لا رصيد له في أي مكان";
  const worst = short.slice(0, 3).map(row => isolate(row.place.name)).join(" و"), lack = short.length ? "، وينقص " + (short.length > 3 ? countWord(short.length, "فرعاً واحداً", "فرعين", "فروع", "فرعاً") + " أولها " + isolate(short[0].place.name) : worst) : sold > 0 ? "، ولا ينقص أي فرع" : "";
  const plan = gets ? " " + piecesText(gets) + " جاهزة للإرسال" + (buy ? "، و" + comma(buy) + " تحتاج شراء." : ".") : buy ? " " + piecesText(buy) + " تحتاج شراء." : "";
  return where + lack + "." + plan;
}

const daysText = days => countWord(Math.round(days), "يوماً واحداً", "يومين", "أيام", "يوماً");

/** الفرع أو الفروع المختارة في الفلتر (أو التي سُئل عنها ذيب): ما باعته في الفترة، ورصيدها، وما يُقترح لها */
function placesLine(app, rows, numbers) {
  const { model, view } = app, one = rows.length === 1, total = field => rows.reduce((sum, row) => sum + row[field], 0);
  const sold = rows.reduce((sum, row) => sum + ((numbers.get(row.id) || {}).sold || 0), 0), on = total("on"), gets = total("gets"), gives = total("gives"), buy = total("buy");
  const during = periodText(view.period, periodRange(view.period, model.today, lastFullDay(model))), days = one ? (numbers.get(rows[0].id) || {}).days : null;
  const steps = [
    gets > 0 && html`${one ? "يصله" : "يصلها"} ${piecesText(gets)}`,
    gives > 0 && html`${one ? "يحوّل لفروع أخرى" : "تحوّل لفروع أخرى"} ${piecesText(gives)}`,
    buy > 0 && html`${piecesText(buy)} تحتاج شراء`
  ].filter(Boolean);
  return html`${one ? name(rows[0].place.name) : "الفروع المختارة"} ${sold > 0
    ? html`${one ? "باع من هذا الصنف" : "باعت من هذا الصنف"} ${piecesText(sold)} في ${during}`
    : html`${one ? "لم يبع من هذا الصنف شيئاً في" : "لم تبع من هذا الصنف شيئاً في"} ${during}`}${on > 0
    ? html`، ${one ? "ورصيده منه" : "ورصيدها منه"} ${piecesText(on)}${one && days > 0 && isFinite(days) && html`، يكفي ${daysText(days)}`}`
    : html`، ${one ? "ولا رصيد عنده منه" : "ولا رصيد عندها منه"}`}.${steps.length > 0 && html` ${steps.map((step, i) => html`${i > 0 && "، و"}${step}`)}.`}`;
}

/* ───────────── العرض ───────────── */

function cellView(cell, isBranch) {
  const tone = !isBranch || !cell.need ? "" : cell.on > 0 ? "warn" : "bad";
  return html`<td class="n iv-cell ${tone}">${cell.on ? comma(cell.on) : cell.wanted ? "0" : html`<span class="iv-nil">·</span>`}</td>`;
}

/** قرار الفرع في الصنف */
function decision(row) {
  if (row.place.kind === "wh") return row.gives ? html`يرسل ${comma(row.gives)}` : "";
  return html`<span class="iv-acts">${row.gets > 0 && html`<b class="iv-good">يصله ${comma(row.gets)}</b>`}${row.gives > 0 && html`<b class="iv-over">يحوّل ${comma(row.gives)}</b>`}${row.buy > 0 && html`<span>شراء ${comma(row.buy)}</span>`}</span>`;
}

function matrixTable(app, matrix, numbers) {
  const { model, view } = app, only = view.filters.place || [], most = matrix.sizes.length > 1;
  const visible = matrix.rows.filter(row => row.place.kind === "wh" || app.state.item.all || row.on || row.gets || row.buy || (numbers.get(row.id) || {}).sold), hidden = matrix.rows.length - visible.length;
  return html`
    <div class="iv-scroll"><table class="iv-table iv-matrix">
      <thead><tr><th>الفرع</th>${most && matrix.sizes.map(size => html`<th class="n" data-notr>${model.sizes.list[size] || "—"}</th>`)}<th class="n">الرصيد</th><th class="n">المباع</th><th class="n">يكفي (يوم)</th><th>المقترح</th></tr></thead>
      <tbody>${visible.map(row => { const n = numbers.get(row.id) || {}; return html`
        <tr data-key="${row.id}" class="${row.place.kind === "wh" ? "wh" : ""}${only.indexOf(row.place.raw) >= 0 ? " on" : ""}">
          <td>${name(row.place.name)}${row.coming > 0 && html`<small>في الطريق ${comma(row.coming)}</small>`}<span class="iv-under">${decision(row)}</span></td>
          ${most && matrix.sizes.map(size => cellView(row.cells.get(size), row.place.kind === "br"))}
          <td class="n strong">${comma(row.on)}</td>
          <td class="n">${n.sold ? comma(n.sold) : html`<span class="iv-nil">0</span>`}</td>
          <td class="n">${n.days === null || n.days === undefined || row.place.kind === "wh" ? html`<span class="iv-nil">—</span>` : n.days === Infinity ? "لا يُباع" : cellText(n.days, "days")}</td>
          <td class="iv-do">${decision(row)}</td>
        </tr>` })}</tbody>
    </table></div>
    ${(hidden > 0 || app.state.item.all) && html`<button class="iv-link" data-do="item.all">${app.state.item.all ? "إخفاء الفروع التي لا يعنيها الصنف" : "فروع لا رصيد لها ولا بيع (" + hidden + ")"}</button>`}`;
}

/** متى ينفد الصنف من الشركة كلها، ومتى يُطلب من المورد. ما يكفي أكثر من سنة لا يُذكر */
function runOut(app, codeId) {
  const plan = buyingNow(app), item = plan && plan.all.get(codeId);
  if (!item || item.ends === null || item.ends - app.model.today > 365 || item.on <= 0) return "";
  const late = item.orderBy <= app.model.today, lacks = item.urgency === "sizes" ? Array.from(new Set(item.sizes.filter(size => size.short > 0).map(size => app.model.skuText[size.sku][2]).filter(Boolean))).slice(0, 4) : [];
  if (lacks.length) return html`<p class="iv-note iv-ends">رصيد الشركة كله يكفي حتى ${dayLabel(item.ends)}، لكن الناقص منه ${lacks.length > 1 ? "مقاسات" : "مقاس"} ${name(lacks.join("، "))}.</p>`;
  return html`<p class="iv-note iv-ends">${Math.abs(item.then - 1) > 0.1 ? "بمعدل بيعه وموسم العام الماضي" : "بهذا المعدل"} ينفد من الشركة كلها${item.coming > 0 && " هو وما طُلب منه"} في ${dayLabel(item.ends)}، ${item.urgency === "after" ? "وما يُطلب الآن يصل بعد انتهاء موسمه" : late ? html`<b class="iv-bad">ووقت طلبه من المورد الآن</b>` : "وآخر موعد لطلبه من المورد " + dayLabel(item.orderBy)}.</p>`;
}

/** سعر المقاسات التي لها رصيد: رقم، أو من وإلى لو اختلفت */
function prices(model, codeId) {
  const on = new Set(), skus = model.skusOf(codeId), mine = new Set(skus);
  for (const c of model.tables.stock) for (let i = 0; i < c.n; i++) if (c.on[i] > 0 && mine.has(c.sku[i])) on.add(c.sku[i]);
  const list = (on.size ? Array.from(on) : skus).map(sku => Math.round(model.priceOf(sku))).filter(n => n > 0), low = Math.min(...list), high = Math.max(...list);
  return low === high ? comma(low) : "من " + comma(low) + " إلى " + comma(high);
}

const LINKS = [["month", "المبيعات شهراً بشهر"], ["got", "ما استلمه كل فرع"], ["bought", "المشتريات"], ["color", "الألوان"]];

export function view(app) {
  const { model } = app, codeId = model.codes.find(app.state.item.code);
  if (codeId < 0 || !model.skusOf(codeId).length) return html`<section class="iv-card"><p class="iv-none">الكود ${name(app.state.item.code)} غير موجود في بيانات المخزون.</p></section>`;
  const life = itemLives(model, app.rules)[codeId], flags = FLAGS.filter(flag => life.flags.indexOf(flag.id) >= 0);
  const info = model.infoOf(codeId), colors = colorsOf(app, codeId), chosen = colors.find(c => c.id === app.state.item.color) || null, matrix = matrixOf(app, codeId, chosen ? chosen.id : -1);
  const filters = Object.assign({ item: [model.codes.list[codeId]] }, chosen ? { color: [model.colors.list[chosen.id]] } : {}), time = Object.assign({}, app.view, { filters });
  const byPlace = app.report({ rows: ["place"], values: ["sold", "days"] }, time), numbers = new Map(byPlace ? byPlace.rows.map(row => [row.ids[0], { sold: row.v[0], days: row.v[1], was: row.was ? row.was[0] : null }]) : []), total = byPlace ? byPlace.total : null;
  const wh = matrix.rows.find(row => row.place.kind === "wh"), gets = matrix.rows.reduce((sum, row) => sum + row.gets, 0);
  /* فرع أو أكثر في الفلتر: الجملة والأرقام عنها هي، والجدول يبقى بكل الفروع للمقارنة */
  const only = app.view.filters.place || [], picked = matrix.rows.filter(row => row.place.kind === "br" && only.indexOf(row.place.raw) >= 0), scope = picked.length ? picked : matrix.rows.filter(row => row.place.kind === "br");
  const one = picked.length === 1 ? picked[0] : null, of = field => picked.reduce((sum, row) => sum + ((numbers.get(row.id) || {})[field] || 0), 0);
  const sold = picked.length ? of("sold") : total ? total.v[0] : 0, was = picked.length ? of("was") : total && total.was ? total.was[0] : null, rate = was ? change(sold, was) : null;
  const onHand = scope.reduce((sum, row) => sum + row.on, 0), days = one ? (numbers.get(one.id) || {}).days : picked.length ? null : chosen ? total ? total.v[1] : null : life.days;
  return html`
    <div class="iv-title">
      ${photo(app, codeId)}
      <div><h1 data-notr><b>${model.codes.list[codeId]}</b> ${info.name}</h1><p>${[info.vendor >= 0 && html`${name(model.vendors.list[info.vendor])}`, info.price > 0 && app.source.canMoney && html`السعر ${prices(model, codeId)} ريال`].filter(Boolean).map((part, i) => html`${i > 0 && "، "}${part}`)}</p></div>
      ${flags.map(flag => html`<span class="iv-chip" data-key="${flag.id}" tabindex="0" data-tip="${flag.about}">${flag.text}</span>`)}
      ${app.alerts.allowed && html`<button class="iv-icon wide" data-do="alerts.forItem" data-arg="${model.codes.list[codeId]}">${icon("bell")}<span>نبّهني</span></button>`}
      ${app.source.canSend && gets > 0 && html`<button class="iv-btn" data-do="item.send">${icon("truck")}أرسل المقترح (${comma(gets)})</button>`}
    </div>
    ${says(picked.length && byPlace ? placesLine(app, picked, numbers) : verdict(app, matrix, sold), gets ? "09-point" : "05-found", app.state.asked)}
    <section class="iv-card">
      <div class="iv-nums still">
        <div class="iv-num"><span>${picked.length ? html`المباع في ${one ? name(one.place.name) : "الفروع المختارة"}` : "المباع"}</span><strong>${byPlace ? html`<b>${comma(sold)}</b>` : loadingLine("80px", "28px")}</strong><em>${rate !== null && html`<span class="iv-delta ${rate < 0 ? "less" : "more"}">${changeText(rate)}</span> ${compareShort(app.view.compare)}`}</em></div>
        <div class="iv-num"><span>${picked.length ? html`الرصيد في ${one ? name(one.place.name) : "الفروع المختارة"}` : "في الفروع"}</span><strong><b>${comma(onHand)}</b></strong><em>${days !== null && days !== undefined && isFinite(days) && days > 0 && html`${picked.length ? "يكفي" : "الرصيد كله يكفي"} ${daysText(days)}`}</em></div>
        <div class="iv-num"><span>في المستودع</span><strong><b>${comma(wh ? wh.on : 0)}</b></strong><em></em></div>
      </div>
      ${colors.length > 1 && html`<div class="iv-row iv-colors"><button class="iv-chip" aria-pressed="${!chosen}" data-do="item.color" data-arg="-1">كل الألوان</button>${colors.map(c => html`<button class="iv-chip" data-key="${c.id}" aria-pressed="${c === chosen}" data-do="item.color" data-arg="${c.id}"><span data-notr>${c.text}</span> <small>${comma(c.on)}</small></button>`)}</div>`}
      ${matrixTable(app, matrix, numbers)}
    </section>
    <section class="iv-card" data-key="trend"><h2>كيف يتحرك بيعه${picked.length > 0 && html` في ${one ? name(one.place.name) : "الفروع المختارة"}`}</h2>
      ${salesTrend(app, "sold", Object.assign({}, time, { filters: Object.assign({}, filters, picked.length ? { place: only } : {}) }), roomInCard())}
      ${!chosen && runOut(app, codeId)}
    </section>
    <p class="iv-row iv-after">${LINKS.map(([id, text]) => html`<button class="iv-link" data-do="item.report" data-arg="${id}">${text}</button>`)}</p>`;
}

/* ───────────── الأفعال ───────────── */

const REPORTS = {
  month: { title: "المبيعات شهراً بشهر", rows: ["month"], values: ["sold", "amt"], chart: "columns", period: { full: 12 } },
  got: { title: "ما استلمه كل فرع", rows: ["place"], values: ["got", "sold", "on"], chart: "bars", period: { days: 90 } },
  bought: { title: "المشتريات من المورد", rows: ["month"], values: ["bought", "sold"], chart: "columns", period: { full: 12 } },
  color: { title: "الألوان", rows: ["color"], values: ["sold", "on", "onWh"], chart: "bars" }
};

export const actions = {
  color(app, id) { app.state.item.color = Number(id); app.redraw() },
  all(app) { app.state.item.all = !app.state.item.all; app.redraw() },
  report(app, id) { app.openReport(REPORTS[id], { filters: { item: [app.state.item.code] } }) },
  send(app) {
    const { model } = app, codeId = model.codes.find(app.state.item.code), color = app.state.item.color, routes = new Map();
    for (const need of matrixOf(app, codeId, color === undefined ? -1 : color).plan) for (const s of need.sources) {
      const key = s.from + "|" + need.to;
      if (!routes.has(key)) routes.set(key, { from: s.from, to: need.to, lines: [] });
      routes.get(key).lines.push({ sku: need.sku, qty: s.qty });
    }
    confirmOrders(app, Array.from(routes.values()));
  }
};

export const start = code => ({ code, color: -1, all: false });
