/*
  inv-bar.js — شريط الفلاتر الواحد لصفحات «حركة الأصناف» و«الاستلامات» و«المبيعات» و«المشتريات» و«التقارير»: الفرع (أو المورد) · التاريخ · الصنف · اللون · المقاس.

  الحالة في app.state[key]: { places أو vendors أو from و to, items, color, size } قوائم نصوص، و period فترة بصيغة التقارير.
  في المشتريات المورد مكان الفرع، والصنف مربوط به: مع مورد مختار لا تظهر إلا أصنافه.
  اللون والمقاس مربوطان بالصنف: مقفولان حتى يُختار صنف، ثم لا يظهر إلا ألوانه ومقاساته، والمقاسات تتبع اللون المختار.
  الأفعال باسم الصفحة نفسها (move.pick، sales.pick…) فتُدمج في أفعالها.
*/

import { countWord, periodRange, PERIODS, periodText } from "./inv-report.js";
import { lastFullDay, sizeOrder } from "./inv-query.js";
import { toIso } from "./inv-model.js";
import { deskIndex, movementOf } from "./inv-desk.js";
import { arrow, closeMenu, html, icon, name, openMenu, redrawMenu } from "./inv-ui.js";
import { openPicker } from "./inv-picker.js";
import { valuesOf } from "./inv-filters.js";

export const branchesText = n => countWord(n, "فرع واحد", "فرعين", "فروع", "فرعاً");
export const itemsText = n => countWord(n, "صنف واحد", "صنفان", "أصناف", "صنفاً");
export const colorsText = n => countWord(n, "لون واحد", "لونان", "ألوان", "لوناً");
export const vendorsText = n => countWord(n, "مورد واحد", "موردان", "موردين", "مورداً");
export const sizesText = n => countWord(n, "مقاس واحد", "مقاسان", "مقاسات", "مقاساً");

/** فلتر واحد عليه ✕ يكفي، و«مسح الفلاتر» لأكثر من واحد */
export const isMany = s => [s.items, s.places, s.vendors, s.from, s.to, s.color, s.size].filter(list => list && list.length).length > 1;

/** الفلاتر المختارة كما يفهمها محرك التقارير */
export function onlyOf(s) {
  const only = {};
  if (s.places && s.places.length) only.place = s.places;
  if (s.vendors && s.vendors.length) only.vendor = s.vendors;
  if (s.items.length) only.item = s.items;
  if (s.color.length) only.color = s.color;
  if (s.size.length) only.size = s.size;
  return only;
}

/** ألوان الأصناف المختارة ومقاساتها كما في النظام. colors = ألوان مختارة: المقاسات منها وحدها */
export function partsOf(app, items, colors) {
  const { model, desk } = app, all = new Set(), sizes = new Set();
  for (const text of items) {
    const id = model.codes.find(text);
    if (!(id >= 0)) continue;
    const m = movementOf(model, desk, id, { color: colors });
    m.allColors.forEach(c => all.add(c)); m.colors.forEach(c => c.sizes.forEach(x => sizes.add(x.size)));
  }
  return { colors: Array.from(all).sort((a, b) => a.localeCompare(b, "ar")), sizes: Array.from(sizes).sort((a, b) => sizeOrder(a) - sizeOrder(b)) };
}

/** الفروع العاملة: الأونلاين أولاً، ثم الأكثر بيعاً */
function placeValues(app) {
  const { model, desk } = app, { live, soldPlace } = deskIndex(model, desk), first = id => model.places[id].code === "015" ? 1 : 0;
  return live.slice().sort((a, b) => first(b) - first(a) || soldPlace[b] - soldPlace[a]).map(id => ({ text: model.places[id].raw, label: model.places[id].name }));
}

/** كل مخزن أرسل أو استلم: المستودع أولاً ثم الأونلاين ثم الفروع بأسمائها */
const moverValues = app => app.model.memo("movers", () => {
  const { model } = app, seen = new Set(), first = p => p.kind === "wh" ? 2 : p.code === "015" ? 1 : 0;
  ["ins", "way"].forEach(table => model.tables[table].forEach(c => { for (let i = 0; i < c.n; i++) { seen.add(c.from[i]); seen.add(c.place[i]) } }));
  return Array.from(seen).filter(id => id >= 0).map(id => model.places[id]).sort((a, b) => first(b) - first(a) || a.name.localeCompare(b.name, "ar")).map(p => ({ text: p.raw, label: p.name }));
});

export const placeName = (app, raw) => { const id = app.model.placeIds.get(raw); return id === undefined ? raw : app.model.places[id].name };

/**
 * key = اسم الصفحة في الحالة والأفعال. set(app, change) تغيّر حالتها وترسم. reset(app) تمسح الفلاتر (والتاريخ يبقى).
 * opts.first = "vendors": المورد مكان الفرع (المشتريات). opts.order = الخانات بترتيبها، و["from", "to"] داخلها خانة واحدة من طرفين.
 * opts.state(app) = الحالة لو لم تكن في app.state[key]. opts.dates(app) = ما يُضاف في قائمة التاريخ.
 * opts.tight: اللون والمقاس لا يظهران إلا بعد اختيار صنف.
 * ← { view(app, side), actions, inputs, rangeOf(app), withItems(app, items, colors), withVendors(app, vendors) }
 */
export function filterBar(key, set, reset, opts) {
  const { state = app => app.state[key], first: lead = "places", order = [lead, "period", "items", "color", "size"], dates, tight } = opts || {};
  const vendorOf = (app, id) => app.model.vendors.list[app.model.vendorOf(id)] || "";
  /** أصناف الموردين المختارين وحدها */
  const itemValues = app => { const list = valuesOf(app, "item"), vendors = state(app).vendors; return vendors && vendors.length ? list.filter(x => vendors.indexOf(vendorOf(app, x.id)) >= 0) : list };
  const PICKS = {
    places: { title: "الفرع", all: "كل الفروع", count: branchesText, values: placeValues, one: placeName },
    vendors: { title: "المورد", all: "كل الموردين", count: vendorsText, values: app => valuesOf(app, "vendor").map(x => ({ text: x.text, label: x.label })), hint: "ابحث باسم المورد" },
    from: { title: "من", all: "من أي مكان", count: branchesText, values: moverValues, one: placeName },
    to: { title: "إلى", all: "إلى أي مكان", count: branchesText, values: moverValues, one: placeName },
    items: { title: "الصنف", all: "كل الأصناف", count: itemsText, values: itemValues, hint: "ابحث بالاسم أو الكود" },
    color: { title: "اللون", all: "كل الألوان", needsItem: true, count: colorsText, one: (app, text) => text || "بلا لون", values: app => partsOf(app, state(app).items).colors.map(text => ({ text, label: text || "بلا لون" })) },
    size: { title: "المقاس", all: "كل المقاسات", needsItem: true, count: sizesText, one: (app, text) => text || "—", values: app => partsOf(app, state(app).items, state(app).color).sizes.map(text => ({ text, label: text || "—" })) }
  };

  const rangeOf = app => periodRange(state(app).period, app.model.today, lastFullDay(app.model));

  function pill(app, id) {
    const pick = PICKS[id], chosen = state(app)[id];
    if (id === "period") return html`<span class="iv-pick" data-key="period"><button data-do="${key}.dates" aria-label="التاريخ"><span>${periodText(state(app).period, rangeOf(app))}</span>${icon("down")}</button></span>`;
    if (Array.isArray(id)) return html`<span class="ivd-pair" data-key="pair">${pill(app, id[0])}${arrow("next")}${pill(app, id[1])}</span>`;
    if (pick.needsItem && !state(app).items.length) return !tight && html`<span class="iv-pick off" data-key="${id}"><button data-do="${key}.first" data-tip="اختر الصنف أولاً"><span>${pick.title}</span></button></span>`;
    return html`<span class="iv-pick${chosen.length ? " set" : ""}" data-key="${id}">
      <button data-do="${key}.pick" data-arg="${id}" aria-label="${pick.title}">${chosen.length ? html`<small>${pick.title}</small>` : ""}<span>${!chosen.length ? pick.all : chosen.length > 1 ? pick.count(chosen.length) : name(pick.one ? pick.one(app, chosen[0]) : chosen[0])}</span>${!chosen.length && icon("down")}</button>
      ${chosen.length > 0 && html`<button class="x" data-do="${key}.drop" data-arg="${id}" aria-label="إزالة الفلتر">${icon("close")}</button>`}
    </span>`;
  }

  /** side = ما يُضاف آخر الشريط (اختياري) */
  const view = (app, side) => html`
    <div class="ivd-fbar${tight ? " tight" : ""}">
      ${order.map(id => pill(app, id))}
      ${isMany(state(app)) && html`<button class="iv-link" data-key="clear" data-do="${key}.clear">مسح الفلاتر</button>`}${side}
    </div>`;

  function datesMenu(app) {
    const range = rangeOf(app), now = JSON.stringify(state(app).period), today = toIso(app.model.today);
    return html`
      <div class="iv-list two">${PERIODS.map((p, i) => html`<button aria-selected="${JSON.stringify(p.period) === now}" data-do="${key}.setPeriod" data-arg="${i}"><span>${p.text}</span></button>`)}</div>
      <div class="iv-dates">
        <label>من<input type="date" data-in="${key}.from" value="${toIso(range.from)}" max="${today}"></label>
        <label>إلى<input type="date" data-in="${key}.to" value="${toIso(range.to)}" max="${today}"></label>
      </div>${dates && dates(app)}`;
  }

  /** اللون والمقاس يتبعان الصنف: ما ليس فيه يسقط من الفلتر، وبلا صنف لا لون ولا مقاس */
  function withItems(app, items, colors) {
    const s = state(app), color = partsOf(app, items).colors.filter(text => (colors || s.color).indexOf(text) >= 0), { sizes } = partsOf(app, items, color);
    return { items, color, size: s.size.filter(text => sizes.indexOf(text) >= 0) };
  }
  /** الصنف يتبع المورد: ما ليس من الموردين المختارين يسقط من الفلتر، ومعه لونه ومقاسه */
  function withVendors(app, vendors) {
    const s = state(app), items = !vendors.length ? s.items : s.items.filter(text => { const id = app.model.codes.find(text); return id >= 0 && vendors.indexOf(vendorOf(app, id)) >= 0 });
    return Object.assign({ vendors }, withItems(app, items));
  }
  const change = (app, id, list) => set(app, id === "items" ? withItems(app, list) : id === "color" ? withItems(app, state(app).items, list) : id === "vendors" ? withVendors(app, list) : { [id]: list });

  function setEdge(app, edge, value) {
    if (!value) return;
    const range = rangeOf(app);
    set(app, { period: Object.assign({ from: toIso(range.from), to: toIso(range.to) }, { [edge]: value }) });
    redrawMenu();
  }

  const actions = {
    pick(app, id, el) { const pick = PICKS[id]; openPicker(el.closest(".iv-pick"), { values: () => pick.values(app), chosen: () => state(app)[id], change: list => change(app, id, list), hint: pick.hint }) },
    /** لون أو مقاس قبل الصنف: نفتح قائمة الأصناف */
    first(app) { app.toast("اختر الصنف أولاً، ثم لونه ومقاسه"); const el = document.querySelector('.ivd-fbar [data-arg="items"]'); if (el) actions.pick(app, "items", el) },
    drop(app, id) { closeMenu(); change(app, id, []) },
    clear(app) { closeMenu(); reset(app) },
    dates(app, arg, el) { openMenu(el.closest(".iv-pick"), () => datesMenu(app)) },
    setPeriod(app, i) { closeMenu(); set(app, { period: PERIODS[+i].period }) }
  };
  const inputs = {
    from(app, value) { setEdge(app, "from", value) },
    to(app, value) { setEdge(app, "to", value) }
  };
  return { view, actions, inputs, rangeOf, withItems, withVendors };
}
