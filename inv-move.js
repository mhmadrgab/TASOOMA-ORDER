/*
  inv-move.js — حركة الأصناف: ما استلمه كل فرع وما باعه وما عنده الآن.

  شريط فلاتر واحد في مكانه دائماً (الفرع · التاريخ · الصنف · اللون · المقاس)، وتحته جدول واحد يتبعه:
    بلا فرع ولا صنف   ← الفروع. الضغط على فرع يختاره في الفلتر
    فرع واحد          ← أصنافه، ومعها رصيد المستودع. الضغط على صنف يختاره في الفلتر
    صنف واحد          ← الفروع التي ليس عندها ثم التي عندها، و＋ يفتح ألوان الفرع ومقاساته مقابل المستودع
  «استلم» و«باع» للتاريخ المختار (التحويلات والمبيعات يوماً بيوم)، و«عنده الآن» و«مستودعي» من لقطة الرصيد فلا يتبعان التاريخ.
  اللون والمقاس مربوطان بالصنف: مقفولان حتى يُختار صنف، ثم لا يظهر إلا ألوانه ومقاساته، والمقاسات تتبع اللون المختار.
*/

import { comma, filterIds } from "./inv-report.js";
import { deskIndex, movementOf } from "./inv-desk.js";
import { arrow, html, icon, loadingLine, name } from "./inv-ui.js";
import { photo } from "./inv-parts.js";
import { branchesText, filterBar, itemsText, onlyOf } from "./inv-bar.js";

const PAGE = 40;
const above0 = n => n > 0 ? n : 0;
const vendorName = (model, id) => model.vendors.list[id] || "بلا مورد";

/** code = صنف تُفتح عليه الصفحة. period = فترة اختارها المستخدم من قبل */
export const start = (code, period) => ({ items: code ? [code] : [], places: [], color: [], size: [], period: period || { days: 90 }, open: [], shown: PAGE });
/** فرع أو صنف مفتوح: عرض داخلي له رجوع */
export const isInner = s => s.items.length === 1 || s.places.length === 1;
/* ───────────── الأرقام ───────────── */

/** استلم وباع لكل (فرع، صنف)، أو null وبياناته تُحمَّل */
const flowOf = (app, s) => app.report({ rows: ["place", "item"], values: ["got", "sold"], branches: true, only: onlyOf(s) }, { period: s.period, compare: "", filters: {} });

/** هل المقاس (sku) داخل فلاتر الصنف واللون والمقاس؟ */
function skuTest(model, only) {
  const ids = filterIds(model, { item: only.item, color: only.color, size: only.size }), { code, color, size } = model.sku;
  const has = field => ids[field] && new Set(ids[field]), items = has("item"), colors = has("color"), sizes = has("size");
  return sku => (!items || items.has(code[sku])) && (!colors || colors.has(color[sku])) && (!sizes || sizes.has(size[sku]));
}

/**
 * لكل فرع عامل: ما استلمه وباعه في الفترة وما عنده الآن داخل الفلاتر، ومن أي صنف. الأكثر بيعاً أولاً.
 *   [{ place, got, sold, on, items: [{ code, wh, got, sold, on }] }]
 */
export function branchMoves(model, desk, flow, only) {
  const index = deskIndex(model, desk), { width, stock, hidden } = index, whId = model.warehouseId, codeOf = model.sku.code, wanted = skuTest(model, only || {}), named = !!(only && only.item);
  const on = new Float64Array(model.codes.size * width), moved = new Map(), place = only && only.place && new Set(only.place);
  for (let i = 0; i < stock.n; i++) if (wanted(stock.sku[i])) on[codeOf[stock.sku[i]] * width + stock.place[i]] += above0(stock.on[i]);
  if (flow) for (const row of flow.rows) moved.set(row.ids[0] + "|" + row.ids[1], row.v);
  const top = (a, b) => b.sold - a.sold || b.got - a.got || b.on - a.on || a.code - b.code;
  return index.live.filter(id => !place || place.has(model.places[id].raw)).map(id => {
    const branch = { place: id, got: 0, sold: 0, on: 0, items: [] };
    for (let code = 0; code < model.codes.size; code++) {
      if (hidden[code] && !named) continue;
      const v = moved.get(id + "|" + code) || [0, 0], item = { code, wh: whId < 0 ? 0 : on[code * width + whId], got: v[0] || 0, sold: v[1] || 0, on: on[code * width + id] };
      if (!item.on && !item.got && !item.sold) continue;
      branch.got += item.got; branch.sold += item.sold; branch.on += item.on; branch.items.push(item);
    }
    branch.items.sort(top);
    return branch;
  }).sort((a, b) => b.sold - a.sold || b.got - a.got || b.on - a.on);
}

/* ───────────── الجدول ───────────── */

const wait = () => loadingLine("44px", "14px");
/** استلم · باع (وشريط بنسبته من أعلى فرع) · عنده الآن */
const numbers = (x, ready, top) => html`
  <span>${ready ? comma(x.got) : wait()}</span>
  <span class="sold">${ready ? comma(x.sold) : wait()}${top > 0 && html`<i><i style="width:${(above0(x.sold) / top * 100).toFixed(1)}%"></i></i>`}</span>
  <strong>${comma(x.on)}</strong>`;
const total = (rows, ready, cls) => rows.length > 1 && html`<div class="ivd-mr sum ${cls}"><span>المجموع</span>${numbers({ got: rows.reduce((n, x) => n + x.got, 0), sold: rows.reduce((n, x) => n + x.sold, 0), on: rows.reduce((n, x) => n + x.on, 0) }, ready)}</div>`;
const nothing = () => html`<section class="iv-card iv-empty"><h2>لا حركة ولا رصيد بهذه الفلاتر</h2><p>غيّر التاريخ أو امسح الفلاتر.</p></section>`;

function branchesView(app, rows, ready) {
  const { model } = app, top = rows.reduce((n, b) => Math.max(n, b.sold), 0);
  return html`
    <section class="ivd-title"><h1>حركة الفروع</h1><p>اضغط على الفرع لترى أصنافه.</p></section>
    <div class="iv-card ivd-mt">
      <div class="ivd-mr head go" aria-hidden="true"><span>الفرع</span><span>استلم</span><span>باع</span><span>عنده الآن</span></div>
      ${total(rows, ready, "go")}
      ${rows.map(b => html`
        <button class="ivd-mr go" data-do="move.place" data-arg="${model.places[b.place].raw}" data-key="${b.place}">
          <b>${name(model.places[b.place].name)}</b>${numbers(b, ready, top)}${arrow("next")}
        </button>`)}
    </div>`;
}

function branchView(app, branch, ready) {
  const { model, state } = app, { items } = branch, shown = items.slice(0, state.move.shown);
  return html`
    <section class="ivd-title"><h1>${name(model.places[branch.place].name)}</h1><p>${itemsText(items.length)}، الأكثر بيعاً أولاً. اضغط على الصنف لترى ألوانه ومقاساته.</p></section>
    ${items.length > 0 ? html`
    <div class="iv-card ivd-mt">
      <div class="ivd-mr head go item" aria-hidden="true"><span>الصنف</span><span>استلم</span><span>باع</span><span>عنده الآن</span><span>مستودعي</span></div>
      ${total(items, ready, "go item")}
      ${shown.map(x => html`
        <button class="ivd-mr go item${x.on <= 0 ? " out" : ""}" data-do="move.item" data-arg="${model.codes.list[x.code]}" data-key="${x.code}">
          <span class="what">${photo(app, x.code)}<b data-notr>${model.codes.list[x.code]}</b><em data-notr>${model.nameOf(x.code)}</em></span>${numbers(x, ready)}<span class="wh">${comma(x.wh)}</span>${arrow("next")}
        </button>`)}
      ${items.length > shown.length && html`<button class="iv-link ivd-more" data-do="move.more">عرض ${comma(Math.min(PAGE, items.length - shown.length))} أخرى (بقي ${comma(items.length - shown.length)})</button>`}
    </div>` : nothing()}`;
}

/** جدول الألوان × المقاسات لفرع: لكل لون سطر الفرع وتحته سطر المستودع. الأحمر: ليس عند الفرع والمستودع عنده */
function cross(app, move, place) {
  const { desk } = app, sizes = move.allSizes.filter(size => move.colors.some(c => c.sizes.some(x => x.size === size)));
  return html`<div class="ivd-matrix"><table>
    <thead><tr><th colspan="2">اللون</th>${sizes.map(size => html`<th data-notr>${size || "—"}</th>`)}<th>المجموع</th></tr></thead>
    <tbody>${move.colors.map(color => { const by = new Map(color.sizes.map(x => [x.size, x])); let sum = 0, whSum = 0; return html`
      <tr data-key="${color.color}"><th data-notr>${color.color || "بلا لون"}</th><td class="ivd-who"><b>الفرع</b><small>المستودع</small></td>
      ${sizes.map(size => { const x = by.get(size); if (!x) return html`<td class="void"></td>`;
        const on = x.cells.get(place) || 0; sum += on; whSum += x.wh;
        return html`<td class="${on <= 0 ? (x.wh > 0 ? "bad" : "zero") : on < desk.lim ? "warn" : ""}"><b>${comma(on)}</b><small class="${x.wh > 0 ? "iv-good" : ""}">${comma(x.wh)}</small></td>` })}
      <td class="sum"><b>${comma(sum)}</b><small>${comma(whSum)}</small></td></tr>` })}</tbody>
  </table></div>`;
}

function itemView(app, code) {
  const { model, desk, state } = app, s = state.move, result = flowOf(app, s), flow = new Map(result ? result.rows.map(row => [row.ids[0], { got: row.v[0] || 0, sold: row.v[1] || 0 }]) : []), ready = !!result;
  const move = movementOf(model, desk, code, { color: s.color, size: s.size }, flow), bySold = (a, b) => b.sold - a.sold || b.got - a.got || b.on - a.on;
  const rows = move.places.filter(p => p.place !== model.warehouseId && (!s.places.length || s.places.indexOf(model.places[p.place].raw) >= 0)), no = rows.filter(p => p.on <= 0).sort(bySold), has = rows.filter(p => p.on > 0).sort(bySold);
  const top = rows.reduce((n, p) => Math.max(n, p.sold), 0), alone = rows.length === 1, part = !!s.places.length;
  const line = p => { const raw = model.places[p.place].raw, open = alone || s.open.indexOf(raw) >= 0; return html`
      <button class="ivd-mr${p.on <= 0 ? " out" : p.on < desk.lim ? " few" : ""}" data-do="move.open" data-arg="${raw}" aria-expanded="${open}" data-key="${p.place}">
        <span class="what">${!alone && html`<i class="ivd-plus">${icon(open ? "minus" : "plus")}</i>`}<b>${name(model.places[p.place].name)}</b>${p.coming > 0 && html`<em class="way">${icon("truck")}${comma(p.coming)} في الطريق</em>`}</span>${numbers(p, ready, alone ? 0 : top)}
      </button>
      ${open && html`<div class="ivd-mopen" data-key="${"t" + p.place}">${cross(app, move, p.place)}</div>`}` };
  const group = (title, list, cls) => list.length > 0 && html`${!alone && html`<h3 class="${cls}" data-key="${cls}">${title}<small>${branchesText(list.length)}</small></h3>`}${list.map(line)}`;
  return html`
    <section class="ivd-item">
      ${photo(app, code)}
      <div><small data-notr>${vendorName(model, model.vendorOf(code))}</small>
        <h1><bdi data-notr>${model.codes.list[code]}</bdi> ${name(model.nameOf(code))}</h1>
        <p>${move.wh > 0 ? html`في مستودعك <b>${comma(move.wh)}</b> قطعة` : html`<b class="iv-bad">نفد من مستودعك</b>`}${!part && html`، وموجود في <b>${comma(move.holding)}</b> من ${branchesText(move.total)}`}. ${part && html`<button class="ivd-inline" data-do="move.drop" data-arg="places">اعرضه عند كل الفروع</button>`}</p>
      </div>
    </section>
    <div class="iv-card ivd-mt">
      <div class="ivd-mr head" aria-hidden="true"><span>الفرع</span><span>استلم</span><span>باع</span><span>عنده الآن</span></div>
      ${total(rows, ready, "")}
      ${group("ليس عنده", no, "bad")}${group("عنده", has, "good")}
    </div>`;
}

export function view(app) {
  const { model, desk, state } = app, s = state.move, back = isInner(s) && html`<button class="iv-link ivd-back" data-do="move.all">${arrow("back")} رجوع</button>`;
  if (s.items.length === 1) {
    const code = model.codes.find(s.items[0]);
    return html`${bar.view(app)}${back}${code >= 0 ? itemView(app, code) : html`<section class="iv-card iv-empty"><h2>لا صنف بهذا الكود</h2><p><bdi data-notr>${s.items[0]}</bdi> ليس في بيانات المخزون.</p></section>`}`;
  }
  const only = onlyOf(s), flow = flowOf(app, s), rows = model.memo("move:" + JSON.stringify([only, s.period, !!flow, desk.stale]), () => branchMoves(model, desk, flow, only));
  return html`${bar.view(app)}${back}${!rows.length ? nothing() : s.places.length === 1 ? branchView(app, rows[0], !!flow) : branchesView(app, rows, !!flow)}`;
}

/* ───────────── الأفعال ───────────── */

/** الحالة تُستبدل ولا تُعدَّل، فما حُفظ منها للرجوع يبقى كما كان */
const set = (app, change) => { app.state.move = Object.assign({}, app.state.move, { shown: PAGE }, change); app.redraw() };
const go = (app, change) => app.open("move", { move: Object.assign({}, app.state.move, { shown: PAGE, open: [] }, change) }, true);

/** شريط الفلاتر المشترك (inv-bar.js) بأفعال هذه الصفحة */
const bar = filterBar("move", set, app => { app.state.move = start("", app.state.move.period); app.redraw() });

export const actions = Object.assign({}, bar.actions, {
  all(app) { app.back() },
  place(app, raw) { go(app, { places: [raw] }) },
  item(app, code) { go(app, bar.withItems(app, [code])) },
  open(app, raw) { const { open } = app.state.move; app.state.move = Object.assign({}, app.state.move, { open: open.indexOf(raw) >= 0 ? open.filter(x => x !== raw) : open.concat(raw) }); app.redraw() },
  more(app) { app.state.move = Object.assign({}, app.state.move, { shown: app.state.move.shown + PAGE }); app.redraw() }
});

export const inputs = bar.inputs;
