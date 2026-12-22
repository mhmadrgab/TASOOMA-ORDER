/*
  inv-needs.js — نواقص الفروع: ما ينقص كل فرع، مجمّعاً في طلبات جاهزة: من المستودع، ثم من كل فرع عنده أكثر من حاجته.

  كل مصدر طلب واحد حقيقي. الكمية تُعدَّل في مكانها، ومقاس كميته صفر لا يُرسل.
*/

import { needsWhere, planOf, sizeOrder } from "./inv-query.js";
import { comma, countWord, filterIds } from "./inv-report.js";
import { html, icon, name } from "./inv-ui.js";
import { valuesOf } from "./inv-filters.js";
import { confirmOrders, itemsText, piecesText } from "./inv-orders.js";
import { isImportant, itemTitle, photo, says } from "./inv-parts.js";

const SHOWN = 10;

/* ───────────── النواقص المعروضة ───────────── */

/** النواقص المؤثرة التي تطابق الفلاتر */
export const readyNeeds = app => needsWhere(app.model, app.rules, filterIds(app.model, app.view.filters));

const editKey = (sku, from, to) => sku + "|" + from + "|" + to;
const qtyOf = (app, need, from, qty) => { const edited = app.state.needs.edits[editKey(need.sku, from, need.to)]; return edited === undefined ? qty : edited };

/** ما يخسره الفرع كل يوم من هذا الصنف. مقاس نفد يخسر بيعه كله */
const urgency = row => row.sizes.reduce((sum, { need }) => sum + need.rate * (need.have > 0 ? 0.2 : 1), 0);

/** نواقص فرع ← طلبات: المستودع أولاً ثم الأكبر. وداخل الطلب: صنف ولون في سطر، والأكواد المهمة أولاً ثم الأشد نقصاً */
function ordersOf(app, needs) {
  const bySource = new Map();
  for (const need of needs) {
    for (const { from, qty } of need.sources) {
      if (!bySource.has(from)) bySource.set(from, new Map());
      const rows = bySource.get(from), pair = app.model.sku.pair[need.sku];
      if (!rows.has(pair)) rows.set(pair, []);
      rows.get(pair).push({ need, qty: qtyOf(app, need, from, qty), planned: qty });
    }
  }
  const sum = rows => rows.reduce((all, row) => all + row.sizes.reduce((n, s) => n + s.qty, 0), 0), wh = app.model.warehouseId, first = row => isImportant(app, app.model.pair.code[row.pair]);
  return Array.from(bySource, ([from, pairs]) => { const rows = Array.from(pairs, ([pair, sizes]) => ({ pair, sizes })).sort((a, b) => first(b) - first(a) || urgency(b) - urgency(a)); return { from, rows, pieces: sum(rows) } })
    .sort((a, b) => (b.from === wh) - (a.from === wh) || b.pieces - a.pieces);
}

/* ───────────── الفرع المختار ───────────── */

/** الفروع بترتيب حاجتها، والأونلاين أولاً دائماً لأنه الأهم */
function branchesOf(app, needs) {
  const { model, view } = app, only = view.filters.place || [], count = new Map(), short = new Set();
  needs.forEach(need => { short.add(need.to); count.set(need.to, (count.get(need.to) || 0) + need.sources.reduce((sum, s) => sum + s.qty, 0)) });
  return valuesOf(app, "place").filter(x => model.places[x.id].kind === "br" && (only.length < 2 || only.indexOf(x.text) >= 0))
    .map(x => ({ id: x.id, raw: x.text, name: x.label, ready: count.get(x.id) || 0, short: short.has(x.id), first: model.places[x.id].code === "015" }))
    .sort((a, b) => b.first - a.first || b.ready - a.ready);
}

/** ما اختاره المستخدم، وإلا أول فرع ينقصه شيء بهذه الفلاتر (الأونلاين لو ينقصه)، فلا تُفتح الصفحة على فرع لا ينقصه شيء وغيره ناقص */
function currentBranch(app, list) {
  const only = app.view.filters.place || [];
  return list.find(b => only.length === 1 ? b.raw === only[0] : b.raw === app.state.needs.place) || list.find(b => b.short) || list[0];
}

/** كل النواقص بلا فلتر الفرع، حتى تبقى قائمة الفروع كاملة */
function scoped(app) {
  const only = app.view.filters.place || [], filters = Object.assign({}, app.view.filters);
  if (only.length < 2) delete filters.place;
  return needsWhere(app.model, app.rules, filterIds(app.model, filters), app.state.needs.everything);
}

/* ───────────── العرض ───────────── */

/** المقاسات في أعمدة: عند الفرع، وعند المُرسِل، والكمية. أسماء السطور مرة واحدة لكل صنف */
function sizesGrid(app, labels, columns) {
  return html`
    <div class="iv-sizes">
      <div class="iv-size names">${["", ...labels].map(text => html`<span>${text}</span>`)}</div>
      ${columns.map(({ need, key, cells, off }) => html`<div class="iv-size${off ? " off" : ""}" data-key="${key || need.sku}"><b data-notr>${app.model.skuText[need.sku][2] || "—"}</b>${cells}</div>`)}
    </div>`;
}

const stockCell = on => html`<span class="${on > 0 ? "" : "iv-bad"}">${comma(on)}</span>`;

function itemLine(app, pair, grid, skip) {
  const { model } = app, code = model.pair.code[pair];
  return html`
    <div class="iv-line" data-key="${pair}">
      ${photo(app, code)}
      <button class="iv-name" data-do="app.item" data-arg="${model.codes.list[code]}">${itemTitle(app, code)}<small data-notr>${model.colors.list[model.pair.color[pair]]}</small></button>
      ${grid}
      ${skip && html`<button class="iv-icon" data-do="needs.skip" data-arg="${skip}" aria-label="استبعاد الصنف من الطلب" data-tip="استبعاد من الطلب">${icon("close")}</button>`}
    </div>`;
}

function orderLines(app, order, rows) {
  const { model, rules } = app, { shelf } = planOf(model, rules), place = model.places[order.from], can = app.source.canSend, bySize = (a, b) => sizeOrder(model.skuText[a.need.sku][2]) - sizeOrder(model.skuText[b.need.sku][2]);
  const quantity = ({ need, qty }) => can ? html`<input type="text" inputmode="numeric" maxlength="4" value="${qty}" data-in="needs.qty" data-arg="${editKey(need.sku, order.from, need.to)}" aria-label="${"كمية مقاس " + model.skuText[need.sku][2]}">` : html`<strong>${qty}</strong>`;
  return rows.map(row => itemLine(app, row.pair, sizesGrid(app, ["عند الفرع", place.kind === "wh" ? "في المستودع" : "عند المُرسِل", "يُرسل"], row.sizes.slice().sort(bySize).map(size => ({ need: size.need, key: editKey(size.need.sku, order.from, size.need.to), off: !size.qty, cells: html`${stockCell(size.need.have)}<span>${comma(shelf.stock(size.need.sku, order.from))}</span>${quantity(size)}` }))), can && order.from + "|" + row.pair));
}

const itemsOf = (app, order) => new Set(order.rows.map(row => app.model.pair.code[row.pair])).size;

function warehouseCard(app, order) {
  const all = app.state.needs.open[order.from], rows = all ? order.rows : order.rows.slice(0, SHOWN);
  return html`
    <section class="iv-card iv-order" data-key="wh">
      <header>
        <h2>من المستودع<small>${piecesText(order.pieces)}، ${itemsText(itemsOf(app, order))}</small></h2>
        ${app.source.canSend && html`<button class="iv-btn" data-do="needs.send" data-arg="${order.from}"${!order.pieces && html` disabled`}>${icon("truck")}أرسل الطلب</button>`}
      </header>
      ${orderLines(app, order, rows)}
      ${order.rows.length > rows.length && html`<button class="iv-link" data-do="needs.open" data-arg="${order.from}">عرض الباقي (${order.rows.length - rows.length})</button>`}
    </section>`;
}

/** سطر لكل فرع يُحوِّل، يُفتح لأصنافه */
function transfersCard(app, orders) {
  const can = app.source.canSend, pieces = orders.reduce((sum, o) => sum + o.pieces, 0);
  return html`
    <section class="iv-card iv-order" data-key="br">
      <header>
        <h2>من فروع عندها أكثر من حاجتها<small>${piecesText(pieces)} من ${countWord(orders.length, "فرع واحد", "فرعين", "فروع", "فرعاً")}</small></h2>
        ${can && orders.length > 1 && html`<button class="iv-btn quiet" data-do="needs.sendAll"${!pieces && html` disabled`}>${icon("truck")}أرسلها كلها</button>`}
      </header>
      ${orders.map(order => { const open = !!app.state.needs.open[order.from]; return html`
        <div class="iv-route" data-key="${"r" + order.from}">
          <button class="iv-fold" aria-expanded="${open}" data-do="needs.open" data-arg="${order.from}"><span>${name(app.model.places[order.from].name)}<small>${piecesText(order.pieces)}، ${itemsText(itemsOf(app, order))}</small></span>${icon(open ? "up" : "down")}</button>
          ${can && html`<button class="iv-btn small quiet" data-do="needs.send" data-arg="${order.from}"${!order.pieces && html` disabled`}>أرسل</button>`}
        </div>
        ${open && orderLines(app, order, order.rows)}` })}
    </section>`;
}

function buyCard(app, needs) {
  const { model, state } = app, byPair = new Map(), open = !!state.needs.buy;
  needs.filter(need => need.buy > 0).forEach(need => { const pair = model.sku.pair[need.sku]; if (!byPair.has(pair)) byPair.set(pair, []); byPair.get(pair).push(need) });
  if (!byPair.size) return "";
  const total = needs.reduce((sum, need) => sum + need.buy, 0), sum = list => list.reduce((n, need) => n + need.buy, 0), pairs = Array.from(byPair).sort((a, b) => sum(b[1]) - sum(a[1])), shown = state.needs.open.buy ? pairs : pairs.slice(0, SHOWN);
  return html`
    <section class="iv-card iv-order" data-key="buy">
      <button class="iv-fold" aria-expanded="${open}" data-do="needs.buy"><h2>يحتاج شراء<small>${piecesText(total)}، ليست في المستودع ولا فائضة في فرع</small></h2>${icon(open ? "up" : "down")}</button>
      ${open && shown.map(([pair, list]) => itemLine(app, pair, sizesGrid(app, ["عند الفرع", "الناقص"], list.map(need => ({ need, cells: html`${stockCell(need.have)}<strong>${comma(need.buy)}</strong>` })))))}
      ${open && pairs.length > shown.length && html`<button class="iv-link" data-do="needs.open" data-arg="buy">عرض الباقي (${pairs.length - shown.length})</button>`}
    </section>`;
}

function sentence(branch, needs, orders, wh) {
  if (!needs.length) return html`لا ينقص ${name(branch.name)} شيء الآن.`;
  const pieces = from => orders.filter(o => (o.from === wh) === from).reduce((sum, o) => sum + o.pieces, 0), out = needs.filter(need => !need.have).length, buy = needs.reduce((sum, need) => sum + need.buy, 0);
  const parts = [pieces(true) && "يرسل المستودع " + piecesText(pieces(true)), pieces(false) && "وتحوّل فروع أخرى " + piecesText(pieces(false)), buy && "و" + comma(buy) + " تحتاج شراء"].filter(Boolean).join("، ").replace(/^و/, "");
  return html`${name(branch.name)} ينقصه ${countWord(needs.length, "مقاس واحد", "مقاسان", "مقاسات", "مقاساً")}${out > 0 && html`، نفد منها ${comma(out)}`}. ${parts}.`;
}

export function view(app) {
  const all = scoped(app), list = branchesOf(app, all), branch = currentBranch(app, list);
  if (!branch) return html`<section class="iv-card"><p class="iv-none">لا توجد فروع بهذه الاختيارات.</p></section>`;
  const needs = all.filter(need => need.to === branch.id), orders = ordersOf(app, needs), wh = app.model.warehouseId, first = orders.find(o => o.from === wh), others = orders.filter(o => o !== first);
  return html`
    <div class="iv-split">
      <nav class="iv-side" aria-label="الفروع">
        ${list.map(b => html`<button data-key="${b.id}" aria-current="${b === branch}" data-do="needs.branch" data-arg="${b.raw}">${name(b.name)}<b>${b.ready ? comma(b.ready) : ""}</b></button>`)}
      </nav>
      <div class="iv-main">
        ${says(sentence(branch, needs, orders, wh), needs.length ? "09-point" : "05-found", app.state.asked)}
        ${first && warehouseCard(app, first)}
        ${others.length > 0 && transfersCard(app, others)}
        ${buyCard(app, needs)}
        <label class="iv-switch iv-after"><input type="checkbox" data-in="needs.everything"${app.state.needs.everything && html` checked`}><i></i><span>أظهر أيضاً المقاسات التي يبيع منها الفرع أقل من قطعة في الشهر</span></label>
      </div>
    </div>`;
}

/* ───────────── الأفعال ───────────── */

const shownOrders = app => { const all = scoped(app), branch = currentBranch(app, branchesOf(app, all)); return { branch, orders: ordersOf(app, all.filter(need => need.to === branch.id)) } };

function sendOrders(app, wanted) {
  const { branch, orders } = shownOrders(app);
  confirmOrders(app, orders.filter(wanted).map(order => ({ from: order.from, to: branch.id, lines: order.rows.reduce((list, row) => list.concat(row.sizes.map(({ need, qty }) => ({ sku: need.sku, qty }))), []) })), () => { app.state.needs.edits = {} });
}

export const actions = {
  branch(app, raw) {
    app.state.needs.place = raw; app.state.needs.open = {};
    if ((app.view.filters.place || []).length === 1) app.setFilter("place", [raw]); else app.redraw();
    const head = document.querySelector("#inv .iv-says");
    if (head && head.getBoundingClientRect().top < 0) window.scrollTo({ top: 0 });
  },
  open(app, key) { const { open } = app.state.needs; open[key] = !open[key]; app.redraw() },
  buy(app) { app.state.needs.buy = !app.state.needs.buy; app.redraw() },
  skip(app, arg) {
    const [from, pair] = arg.split("|").map(Number), { orders } = shownOrders(app);
    orders.find(o => o.from === from).rows.find(row => row.pair === pair).sizes.forEach(({ need }) => { app.state.needs.edits[editKey(need.sku, from, need.to)] = 0 });
    app.redraw();
  },
  send(app, key) { sendOrders(app, order => order.from === Number(key)) },
  sendAll(app) { sendOrders(app, order => order.from !== app.model.warehouseId) }
};

export const inputs = {
  everything(app, on) { app.state.needs.everything = on; app.redraw() },
  qty(app, value, el) {
    const key = el.getAttribute("data-arg"), [sku, from] = key.split("|").map(Number), most = planOf(app.model, app.rules).shelf.free(sku, from), typed = Math.round(Number(value.replace(/[^\d]/g, "")) || 0);
    if (typed > most) { app.toast("المتاح عند المُرسِل " + piecesText(most) + " فقط"); el.value = String(most) }
    app.state.needs.edits[key] = Math.min(typed, most);
    app.redraw();
  }
};
