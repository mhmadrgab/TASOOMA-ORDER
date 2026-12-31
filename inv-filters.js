/*
  inv-filters.js — شريط الفلاتر: الفترة، والفرع، وأي فلتر آخر. مكان واحد لكل الصفحات، فما يظهر في الشريط هو ما يُحسب.

  الفلاتر محفوظة نصوصاً في app.state.view.filters: { place: ["003-EL MALQA"], vendor: ["الياس تركيا"], name: ["فروة"] }
*/

import { COVER } from "./inv-rules.js";
import { FIELDS, labelOf, lastFullDay, runQuery, sizeOrder } from "./inv-query.js";
import { compareName, COMPARES, filterIds, periodRange, PERIODS, periodText, textOf } from "./inv-report.js";
import { toIso } from "./inv-model.js";
import { closeMenu, html, icon, name, openMenu, redrawMenu } from "./inv-ui.js";
import { openPicker, pickerView, showPicker } from "./inv-picker.js";

/** ما يظهر في «إضافة فلتر»، بترتيب الاستعمال */
const MORE = ["vendor", "dept", "cls", "item", "tone", "size", "cover"];
const PROBE = { from: ["got"], to: ["gave"], slip: ["way"], reason: ["minus"], hour: ["bills"], weekday: ["sold"] };      // ما لا يُقسم به البيع والرصيد معاً
const LONG = { item: 1, vendor: 1 };          // قوائم طويلة: البحث فيها أهم من عرضها كلها

/* ───────────── قيم كل فلتر ───────────── */

/** كل قيم الحقل التي لها بيع أو رصيد، والأكثر بيعاً أولاً. الفروع: الأونلاين أول القائمة دائماً */
export function valuesOf(app, field) {
  const { model, rules } = app;
  return model.memo("values:" + field, () => {
    if (field === "cover") return COVER.filter(c => c.id !== "none").map((c, id) => ({ text: c.id, label: c.text, sold: 0 }));
    const last = lastFullDay(model), result = runQuery(model, rules, { rows: [field], values: PROBE[field] || ["sold", "on"], from: last - rules.win + 1, to: last });
    const list = result.rows.map(row => ({ id: row.ids[0], text: textOf(model, field, row.ids[0]), label: labelOf(model, field, row.ids[0]), sub: field === "item" ? model.nameOf(row.ids[0]) : "", sold: row.v[0] })).filter(x => x.text);
    if (field === "size") return list.sort((a, b) => sizeOrder(a.text) - sizeOrder(b.text));
    if (field === "weekday" || field === "hour") return list.sort((a, b) => a.id - b.id);
    if (field !== "place") return list.sort((a, b) => b.sold - a.sold);
    return list.filter(x => model.places[x.id].kind !== "other").sort((a, b) => rankPlace(model.places[b.id]) - rankPlace(model.places[a.id]) || b.sold - a.sold);
  });
}

const rankPlace = place => place.kind === "wh" ? 2 : place.code === "015" ? 1 : 0;

/* ───────────── الشريط ───────────── */

const said = field => FIELDS[field].time || FIELDS[field].said;      // كلمات تُترجم، لا أسماء من البيانات

/** نص الفلتر المختار: اسم واحد، أو «3 فروع» */
function chosenText(app, field, texts) {
  if (field === "name") return "كل ما اسمه «" + texts.join("» أو «") + "»";
  const first = field === "cover" ? COVER.find(c => c.id === texts[0]).text : field === "place" || field === "from" || field === "to" ? labelOf(app.model, "place", filterIds(app.model, { place: [texts[0]] }).place[0]) : said(field) ? labelOf(app.model, field, Number(texts[0])) : texts[0];
  return texts.length === 1 ? first : texts.length + " مختارة";
}

const SHOWS_PERIOD = { summary: 1, why: 1, branches: 1, branch: 1, items: 1, item: 1, reports: 1, report: 1 };
const TIME_ONLY = { summary: 1, branches: 1, branch: 1 };          // أرقام الشركة كلها، أو فرع اختير داخل الصفحة
const ITEM_ONLY = { buying: ["vendor", "dept", "cls", "item"] };   // الشراء للشركة كلها: لا فرع ولا لون
const ON_BAR = { place: 1, vendor: 1, item: 1, color: 1, size: 1 };     // فلاتر لها خانتها في الشريط المشترك (inv-bar.js)
const offered = app => ITEM_ONLY[app.state.page] || (app.onPivot ? MORE.filter(f => !ON_BAR[f]) : MORE);

const chip = (app, field) => { const texts = app.view.filters[field]; return html`<span class="iv-pick set" data-key="${"f-" + field}"><button data-do="filters.open" data-arg="${field}">${field !== "name" && html`<small>${FIELDS[field].name}</small>`}${field === "cover" || (field !== "name" && said(field)) ? chosenText(app, field, texts) : name(chosenText(app, field, texts))}</button><button data-do="filters.clear" data-arg="${field}" aria-label="إزالة الفلتر">${icon("close")}</button></span>` };

/** في «التقارير»: ما ليس له خانة في الشريط المشترك (القسم، الفئة، حالة الرصيد، «كل ما اسمه…»)، وزر يضيفها */
export const extraFilters = app => Object.keys(app.view.filters).filter(field => !ON_BAR[field] && app.view.filters[field].length).map(field => chip(app, field));
export const addFilter = () => html`<button class="iv-pick add" data-key="add" data-do="filters.more">${icon("plus")}<span>فلتر آخر</span></button>`;

export function filterBar(app) {
  const { model, view, state } = app, filters = view.filters, places = filters.place || [], range = periodRange(view.period, model.today, lastFullDay(model));
  const whole = !!TIME_ONLY[state.page], only = ITEM_ONLY[state.page], chosen = whole ? [] : offered(app).concat("name").filter(field => (filters[field] || []).length);
  return html`
    <div class="iv-filters">
      ${SHOWS_PERIOD[state.page] && html`<button class="iv-pick" data-key="period" data-do="filters.period">${icon("calendar")}<span>${periodText(view.period, range)}</span>${icon("down")}</button>`}
      ${!whole && !only && html`<button class="iv-pick${places.length ? " set" : ""}" data-key="place" data-do="filters.open" data-arg="place">${icon("store")}<span>${places.length ? chosenText(app, "place", places) : "كل الفروع"}</span>${icon("down")}</button>`}
      ${chosen.map(field => chip(app, field))}
      ${!whole && html`<button class="iv-pick add" data-key="add" data-do="filters.more">${icon("plus")}<span>فلتر</span></button>`}
      ${(chosen.length > 0 || (!whole && !only && places.length > 0)) && html`<button class="iv-link" data-key="reset" data-do="filters.reset">مسح الفلاتر</button>`}
      <span class="iv-fresh" data-key="fresh">${freshness(app)}</span>
    </div>`;
}

/** متى قُرئ الرصيد. يتغيّر لونه لو تأخر عن موعده */
function freshness(app) {
  const late = app.source.stockLate, time = new Date(app.source.stockAt + 3 * 36e5), clock = (time.getUTCHours() % 12 || 12) + ":" + String(time.getUTCMinutes()).padStart(2, "0") + (time.getUTCHours() < 12 ? " ص" : " م");
  const day = toIso(app.model.today) === time.toISOString().slice(0, 10) ? "" : time.getUTCDate() + "/" + (time.getUTCMonth() + 1) + " ";
  return html`<button class="iv-link${late ? " late" : ""}" data-do="app.page" data-arg="settings">${late ? "الرصيد متأخر، آخر قراءة " : "الرصيد حتى "}${day + clock}</button>`;
}

/* ───────────── القوائم ───────────── */

const pickerOf = (app, field) => ({ values: () => valuesOf(app, field), chosen: () => app.view.filters[field] || [], change: list => app.setFilter(field, list), hint: LONG[field] ? "ابحث بالاسم أو الكود" : "بحث" });

const moreMenu = app => html`<div class="iv-list">${offered(app).map(field => html`<button data-do="filters.choose" data-arg="${field}"><span>${FIELDS[field].name}</span></button>`)}</div>`;

/* ── الفترة ── */

const isSame = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** بماذا تُقارن الفترة: آخر قائمة التاريخ */
export const compareMenu = app => { const { view } = app; return html`<p class="iv-cap">قارن مع</p>
    <div class="iv-list">
      ${view.compare && view.compare.from && html`<button aria-selected="true"><span>${compareName(view.compare)}</span></button>`}
      ${COMPARES.map(c => html`<button aria-selected="${view.compare === c.id}" data-do="filters.setCompare" data-arg="${c.id}"><span>${c.text}</span></button>`)}
    </div>` };

function periodMenu(app) {
  const { model, view } = app, range = periodRange(view.period, model.today, lastFullDay(model));
  return html`
    <div class="iv-list two">${PERIODS.map((p, i) => html`<button aria-selected="${isSame(p.period, view.period)}" data-do="filters.setPeriod" data-arg="${i}"><span>${p.text}</span></button>`)}</div>
    <div class="iv-dates">
      <label>من<input type="date" data-in="filters.from" value="${toIso(range.from)}" max="${toIso(model.today)}"></label>
      <label>إلى<input type="date" data-in="filters.to" value="${toIso(range.to)}" max="${toIso(model.today)}"></label>
    </div>
    ${compareMenu(app)}`;
}

/* ───────────── الأفعال ───────────── */

let choosing = false;                         // «فلتر +»: قائمة الحقول، ثم قيم الحقل المختار في مكانها

export const actions = {
  period(app, arg, el) { openMenu(el, () => periodMenu(app)) },
  setPeriod(app, arg) { app.setTime({ period: PERIODS[+arg].period }); closeMenu() },
  setCompare(app, arg) { app.setTime({ compare: arg }); redrawMenu() },
  open(app, field, el) { if (field !== "name") openPicker(el.closest(".iv-pick"), pickerOf(app, field)) },
  more(app, arg, el) { choosing = true; openMenu(el, () => choosing ? moreMenu(app) : pickerView()) },
  choose(app, field) { choosing = false; showPicker(pickerOf(app, field)); redrawMenu() },
  clear(app, field) { app.setFilter(field, []) },
  reset(app) { app.setFilters({}) }
};

/** يوم كتبه المستخدم في بداية الفترة أو نهايتها، والطرف الآخر كما هو */
function setEdge(app, edge, value) {
  if (!value) return;
  const range = periodRange(app.view.period, app.model.today, lastFullDay(app.model));
  app.setTime({ period: Object.assign({ from: toIso(range.from), to: toIso(range.to) }, { [edge]: value }) });
  redrawMenu();
}

export const inputs = {
  from(app, value) { setEdge(app, "from", value) },
  to(app, value) { setEdge(app, "to", value) }
};
