/*
  inv-short.js — نواقص الفروع: اختر فرعاً، فترى ما عنده مقابل ما في المستودع، وتحدّد الأصناف وتكتب الكميات ثم تعتمد طلباً واحداً للفرع.
  الصفحة لا تقترح كمية: صاحب القرار يكتبها في نافذة المراجعة، والمقاس الذي يتركه فارغاً لا يدخل الطلب.

  النقص وكمياته من inv-desk.js (حد النقص من الإعدادات). صنف معلَّم «غير موجود في المستودع» لا يظهر هنا.
  التحديد والكميات المعدّلة تبقى حتى يُرسل الطلب أو يُلغى التحديد. الإرسال بنافذة التأكيد المشتركة (inv-orders.js) فيُنشأ طلب حقيقي.
*/

import { comma, countWord } from "./inv-report.js";
import { goneKey, hotCodes, shortGroups, shortSummary } from "./inv-desk.js";
import { closeMenu, closeSheet, html, icon, name, openMenu, openSheet, redrawSheet } from "./inv-ui.js";
import { confirmOrders } from "./inv-orders.js";
import { codeButton, photo, saveError, segment } from "./inv-parts.js";

const PAGE = 30;
const sizesText = n => countWord(n, "مقاس واحد", "مقاسان", "مقاسات", "مقاساً");
const itemsText = n => countWord(n, "صنف واحد", "صنفان", "أصناف", "صنفاً");
const piecesText = n => countWord(n, "قطعة واحدة", "قطعتان", "قطع", "قطعة");
const fold = text => String(text || "").toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

/* ───────────── الفرع المختار وما يُعرض ───────────── */

/** الفروع العاملة: الأونلاين أولاً لأنه الأهم، ثم الأكثر نقصاً */
function branches(app) {
  const { model, desk } = app;
  return shortSummary(model, desk).map(s => Object.assign({ raw: model.places[s.place].raw, name: model.places[s.place].name, first: model.places[s.place].code === "015" }, s)).sort((a, b) => b.first - a.first || b.lines - a.lines);
}

function current(app, list) {
  const wanted = app.state.short.place;
  return list.find(b => b.raw === wanted) || list.find(b => b.lines > 0) || list[0];
}

const pickKey = (place, pair) => place + "|" + pair, editKey = (place, sku) => place + "|" + sku;
const qtyOf = (app, place, size) => app.state.short.edits[editKey(place, size.sku)] || 0;      // ما كتبه المستخدم فقط

/** ما يطابق البحث والمورد و«الأكثر مبيعاً» */
function shown(app, branch) {
  const { model, desk, state } = app, s = state.short, hot = s.hot ? new Set(hotCodes(model, desk)) : null, words = fold(s.q).split(/\s+/).filter(Boolean);
  return shortGroups(model, desk, branch.place, s.fresh).filter(group => {
    if (hot && !hot.has(group.code)) return false;
    if (s.vendor && (model.vendors.list[model.vendorOf(group.code)] || "") !== s.vendor) return false;
    if (!words.length) return true;
    const text = fold(model.codes.list[group.code] + " " + model.nameOf(group.code) + " " + model.colors.list[model.pair.color[group.pair]]);
    return words.every(word => text.indexOf(word) >= 0);
  });
}

const pickedOf = (app, branch) => shortGroups(app.model, app.desk, branch.place, app.state.short.fresh).filter(group => app.state.short.picked[pickKey(branch.place, group.pair)]);
const linesOf = (app, branch, groups) => groups.reduce((list, group) => list.concat(group.sizes.filter(size => size.short).map(size => ({ sku: size.sku, qty: Math.min(Math.floor(size.wh), Math.max(0, qtyOf(app, branch.place, size))) }))), []).filter(line => line.qty > 0);

/* ───────────── العرض ───────────── */

function branchList(app, list, branch) {
  const top = Math.max(1, ...list.map(b => b.lines));
  return html`
    <aside class="ivd-side" aria-label="الفروع">
      <select class="ivd-side-pick" data-in="short.place" aria-label="الفرع">${list.map(b => html`<option value="${b.raw}"${b === branch && html` selected`} data-notr>${b.name} (${comma(b.lines)})</option>`)}</select>
      <ul>${list.map(b => html`<li data-key="${b.place}"><button data-do="short.place" data-arg="${b.raw}" aria-current="${b === branch}"><span>${name(b.name)}${b.first && icon("star")}</span><b>${comma(b.lines)}</b><i style="width:${(b.lines / top * 100).toFixed(1)}%"></i></button></li>`)}</ul>
    </aside>`;
}

/** أعمدة الجدول: تُكتب مرة فوق القائمة، وعلى الجوال فوق كل صنف */
const COLS = () => html`<span>المقاس</span><span>عند الفرع</span><span>في المستودع</span>`;

/** سطر لكل مقاس ناقص: ما عند الفرع، وما في المستودع */
function sizeLine(size) {
  const on = Math.max(0, size.on);
  return html`
    <div class="ivd-sline" data-key="${size.sku}">
      <b data-notr>${size.size || "—"}</b>
      <span class="${on > 0 ? "few" : "zero"}">${comma(on)}${size.coming > 0 && html`<sup data-tip="${"في الطريق إلى الفرع"}">+${comma(size.coming)}</sup>`}</span>
      <span class="wh">${comma(Math.max(0, size.wh))}</span>
    </div>`;
}

/** لون من الصنف: مربع الاختيار، اللون، ثم مقاساته الناقصة */
function colorRow(app, branch, group) {
  const { model, source, state } = app, key = pickKey(branch.place, group.pair), picked = !!state.short.picked[key], color = model.colors.list[model.pair.color[group.pair]];
  return html`
    <div class="ivd-scolor${picked ? " on" : ""}" data-key="${group.pair}">
      ${source.canSend ? html`<label class="ivd-check"><input type="checkbox" data-in="short.pick" data-id="${group.pair}"${picked && html` checked`} aria-label="${"اختر " + model.codes.list[group.code] + " " + color}"><i>${icon("check")}</i></label>` : html`<span></span>`}
      <span class="ivd-color" data-notr>${color || "بلا لون"}</span>
      <div class="ivd-slines">${group.sizes.filter(size => size.short).map(size => sizeLine(size))}</div>
      ${source.canSend ? html`<button class="iv-icon" data-do="short.menu" data-arg="${group.pair}" aria-label="خيارات الصنف" data-tip="غير موجود في المستودع؟">${icon("dots")}</button>` : html`<span></span>`}
    </div>`;
}

/** صنف واحد: كوده في عمود ووصفه في عمود، مرة واحدة، وبجانبهما ألوانه الناقصة */
function itemBlock(app, branch, item) {
  return html`
    <div class="ivd-sitem" data-key="${"c" + item.code}">
      <div class="ivd-what">${photo(app, item.code)}${codeButton(app, item.code, "", true)}</div>
      <div class="ivd-sdesc"><span data-notr>${app.model.nameOf(item.code) || "—"}</span><small>بيع الفرع في 30 يوماً: ${comma(item.sold)}</small></div>
      <div class="ivd-scolors"><p class="ivd-scap" aria-hidden="true">${COLS()}</p>${item.groups.map(group => colorRow(app, branch, group))}</div>
    </div>`;
}

/** الألوان المعروضة مجمّعة تحت كودها، بترتيب ظهورها (الأكثر بيعاً في الفرع أولاً) */
function byCode(groups) {
  const items = new Map();
  for (const group of groups) { if (!items.has(group.code)) items.set(group.code, { code: group.code, sold: group.sold, groups: [] }); items.get(group.code).groups.push(group) }
  return Array.from(items.values());
}

function basketBar(app, branch) {
  const groups = pickedOf(app, branch), sizes = groups.reduce((n, group) => n + group.short, 0);
  if (!groups.length) return "";
  return html`
    <div class="ivd-basket" data-key="basket">
      <span class="ivd-mark">${icon("cart")}</span>
      <p><b>${itemsText(groups.length)}</b> محدّدة لفرع ${name(branch.name)}<small>${sizesText(sizes)} ناقصة. اكتب كمياتها في الخطوة التالية.</small></p>
      <button class="iv-btn quiet" data-do="short.clear">إلغاء التحديد</button>
      <button class="iv-btn" data-do="short.review">راجع الطلب ${icon("next")}</button>
    </div>`;
}

export function view(app) {
  const { model, desk, state, source } = app, s = state.short, list = branches(app), branch = current(app, list);
  if (!branch) return html`<section class="iv-card iv-empty"><h2>لا فروع عاملة في البيانات</h2><p>تحقق من المخازن في الإعدادات.</p></section>`;
  const all = shortGroups(model, desk, branch.place, s.fresh), groups = shown(app, branch), rows = groups.slice(0, s.shown), vendors = Array.from(new Set(all.map(g => model.vendors.list[model.vendorOf(g.code)] || ""))).filter(Boolean).sort((a, b) => a.localeCompare(b, "ar"));
  const lines = all.reduce((n, g) => n + g.short, 0), everyPicked = rows.length > 0 && rows.every(g => s.picked[pickKey(branch.place, g.pair)]);
  return html`
    <div class="ivd-split">
      ${branchList(app, list, branch)}
      <div class="ivd-main">
        <section class="ivd-title">
          <h1>${name(branch.name)}${lines > 0 ? html`: ينقصه <b>${comma(lines)}</b> ${sizesText(lines).replace(/^[\d,]+\s*/, "")} في <b>${comma(all.length)}</b> ${itemsText(all.length).replace(/^[\d,]+\s*/, "")}` : ": لا نواقص يغطيها المستودع"}</h1>
          <p>ناقص = رصيد الفرع أقل من ${desk.lim} والمستودع عنده منه. <button class="ivd-inline" data-do="short.rules">عدّل القواعد</button></p>
        </section>
        <div class="ivd-tools">
          <label class="ivd-search">${icon("search")}<input type="search" data-in="short.q" value="${s.q}" placeholder="كود أو اسم أو لون" aria-label="ابحث في نواقص الفرع" maxlength="60"></label>
          ${vendors.length > 1 && html`<select data-in="short.vendor" aria-label="المورد"><option value="">كل الموردين</option>${vendors.map(v => html`<option value="${v}"${v === s.vendor && html` selected`} data-notr>${v}</option>`)}</select>`}
          ${segment("short.hot", [["", "كل الأصناف"], ["1", "رائجة في الشركة"]], s.hot ? "1" : "", "ما يُعرض")}
          <label class="ivd-toggle"><input type="checkbox" data-in="short.fresh"${s.fresh && html` checked`}><span>أضف ما لم يصل الفرع من قبل</span></label>
        </div>
        ${rows.length > 0 && html`
          <section class="iv-card ivd-needs">
            ${source.canSend && html`<label class="ivd-all"><span class="ivd-check"><input type="checkbox" data-in="short.all"${everyPicked && html` checked`} aria-label="حدّد كل المعروض"><i>${icon("check")}</i></span>حدّد المعروض (${comma(rows.length)})<small>${groups.length > rows.length ? "من " + comma(groups.length) + "، الأكثر بيعاً في الفرع أولاً" : "الأكثر بيعاً في الفرع أولاً"}</small></label>`}
            <div class="ivd-sitem ivd-shead" aria-hidden="true"><span>الصنف</span><span>الوصف</span><div class="ivd-scolor"><span></span><span>اللون</span><div class="ivd-sline">${COLS()}</div><span></span></div></div>
            ${byCode(rows).map(item => itemBlock(app, branch, item))}
            ${groups.length > rows.length && html`<button class="iv-link ivd-more" data-do="short.more">عرض ${comma(Math.min(PAGE, groups.length - rows.length))} أخرى (بقي ${comma(groups.length - rows.length)})</button>`}
          </section>`}
        ${!rows.length && html`<section class="iv-card iv-empty"><h2>${all.length ? "لا صنف يطابق البحث" : "لا نواقص لهذا الفرع"}</h2><p>${all.length ? "غيّر البحث أو المورد." : "كل ما رصيده أقل من الحد إما في الطريق إليه أو ليس في المستودع."}</p></section>`}
        ${basketBar(app, branch)}
      </div>
    </div>`;
}

/* ───────────── مراجعة الطلب قبل اعتماده ───────────── */

function reviewView(app) {
  const list = branches(app), branch = current(app, list), groups = pickedOf(app, branch), lines = linesOf(app, branch, groups), pieces = lines.reduce((n, line) => n + line.qty, 0), { model } = app;
  return html`
    <header><h2>طلب نواقص ${name(branch.name)}</h2><button class="iv-icon" data-do="short.closeReview" aria-label="إغلاق">${icon("close")}</button></header>
    <p class="iv-lead">${itemsText(groups.length)}${pieces > 0 && html`، ${piecesText(pieces)}`}<small>اكتب الكمية لكل مقاس. المقاس الفارغ لا يدخل الطلب، ولا كمية تزيد عما في المستودع.</small></p>
    <div class="ivd-review">${groups.map(group => html`
      <div class="ivd-rline" data-key="${group.pair}">
        <div class="ivd-what"><b data-notr>${model.codes.list[group.code]} ${model.nameOf(group.code)}</b><span class="ivd-color" data-notr>${model.colors.list[model.pair.color[group.pair]] || "بلا لون"}</span></div>
        <div class="ivd-qtys"><p class="ivd-qcap" aria-hidden="true"><span>المقاس</span><span>عند الفرع</span><span>في المستودع</span><span>الكمية</span></p>${group.sizes.filter(size => size.short).map(size => html`<label data-key="${size.sku}"><span data-notr>${size.size || "—"}</span><small class="${size.on > 0 ? "" : "zero"}">${comma(Math.max(0, size.on))}</small><small class="wh">${comma(Math.max(0, size.wh))}</small><input type="text" inputmode="numeric" maxlength="4" value="${qtyOf(app, branch.place, size) || ""}" placeholder="0" data-in="short.qty" data-id="${size.sku}" aria-label="${"كمية مقاس " + size.size}"></label>`)}</div>
        <button class="iv-icon" data-do="short.drop" data-arg="${group.pair}" aria-label="أزل من الطلب" data-tip="أزل من الطلب">${icon("trash")}</button>
      </div>`)}</div>
    <footer><button class="iv-btn" data-focus data-do="short.send"${!pieces && html` disabled`}>${icon("truck")}اعتمد الطلب للفرع</button><button class="iv-btn quiet" data-do="short.closeReview">رجوع للتعديل</button></footer>`;
}

/* ───────────── «غير موجود في المستودع» ───────────── */

function menuView(app, branch, group) {
  const { model } = app, [code, color] = [model.codes.list[group.code], model.colors.list[model.pair.color[group.pair]]];
  return html`
    <p class="iv-cap ivd-wrap">غير موجود على رف المستودع؟ يختفي من نواقص كل الفروع حتى تعيده من الإعدادات.</p>
    <div class="iv-list">
      ${group.sizes.filter(size => size.short).map(size => html`<button data-do="short.gone" data-arg="${JSON.stringify([code, color, size.size])}">${icon("ban")}<span>المقاس <b data-notr>${size.size || "—"}</b> غير موجود</span></button>`)}
      <button data-do="short.gone" data-arg="${JSON.stringify([code, color])}">${icon("ban")}<span>اللون <b data-notr>${color || "بلا لون"}</b> كله غير موجود</span></button>
      <button data-do="short.gone" data-arg="${JSON.stringify([code])}">${icon("ban")}<span>الكود <b data-notr>${code}</b> كله غير موجود</span></button>
    </div>`;
}

/* ───────────── الأفعال ───────────── */

const here = app => current(app, branches(app));
const groupOf = (app, branch, pair) => shortGroups(app.model, app.desk, branch.place, app.state.short.fresh).find(g => g.pair === +pair);

export const actions = {
  place(app, raw) { Object.assign(app.state.short, { place: raw, shown: PAGE }); app.redraw(); window.scrollTo(0, 0) },
  hot(app, on) { Object.assign(app.state.short, { hot: !!on, shown: PAGE }); app.redraw() },
  more(app) { app.state.short.shown += PAGE; app.redraw() },
  rules(app) { app.open("settings", { settings: Object.assign({}, app.state.settings, { section: "rules" }) }) },
  clear(app) { const branch = here(app), s = app.state.short; Object.keys(s.picked).forEach(key => { if (key.indexOf(branch.place + "|") === 0) delete s.picked[key] }); app.redraw() },
  review(app) { openSheet(() => reviewView(app)) },
  closeReview() { closeSheet() },
  drop(app, pair) { const branch = here(app); delete app.state.short.picked[pickKey(branch.place, pair)]; if (pickedOf(app, branch).length) redrawSheet(); else closeSheet(); app.redraw() },
  send(app) {
    const branch = here(app), lines = linesOf(app, branch, pickedOf(app, branch));
    if (!lines.length) return;
    confirmOrders(app, [{ from: app.model.warehouseId, to: branch.place, lines }], () => { actions.clear(app); app.state.short.edits = {} });
  },
  menu(app, pair, el) { const branch = here(app), group = groupOf(app, branch, pair); if (group) openMenu(el, () => menuView(app, branch, group)) },
  async gone(app, arg) {
    const parts = JSON.parse(arg);
    closeMenu();
    try { await app.source.saveGone(set => set.add(goneKey(...parts))); app.toast("أُخفي من النواقص. يُعاد من الإعدادات ← أصناف غير موجودة") }
    catch (error) { app.toast(saveError(error, "تعليم الصنف «غير موجود» للأدمن ومالك النظام")) }
  }
};

export const inputs = {
  place(app, raw) { actions.place(app, raw) },
  q(app, value) { Object.assign(app.state.short, { q: value, shown: PAGE }); app.redraw() },
  vendor(app, value) { Object.assign(app.state.short, { vendor: value, shown: PAGE }); app.redraw() },
  fresh(app, checked) { Object.assign(app.state.short, { fresh: checked, shown: PAGE }); app.redraw() },
  pick(app, checked, el) { const branch = here(app), key = pickKey(branch.place, el.getAttribute("data-id")); if (checked) app.state.short.picked[key] = 1; else delete app.state.short.picked[key]; app.redraw() },
  all(app, checked) {
    const branch = here(app), s = app.state.short;
    shown(app, branch).slice(0, s.shown).forEach(group => { const key = pickKey(branch.place, group.pair); if (checked) s.picked[key] = 1; else delete s.picked[key] });
    app.redraw();
  },
  qty(app, value, el) {
    const branch = here(app), sku = +el.getAttribute("data-id"), n = parseInt(String(value).replace(/[^\d]/g, ""), 10);
    let wh = 0; pickedOf(app, branch).forEach(group => group.sizes.forEach(size => { if (size.sku === sku) wh = Math.max(0, Math.floor(size.wh)) }));
    const qty = isFinite(n) ? Math.min(n, wh) : 0;
    app.state.short.edits[editKey(branch.place, sku)] = qty;
    if (String(qty || "") !== String(value)) el.value = qty || "";                // أكثر مما في المستودع، أو حرف ليس رقماً: الخانة تعرض ما سيُحسب فعلاً
    if (isFinite(n) && n > wh) app.toast("لا يوجد في المستودع من هذا المقاس أكثر من " + comma(wh));
    redrawSheet(); app.redraw();
  }
};

export const start = () => ({ place: "", q: "", vendor: "", hot: false, fresh: false, shown: PAGE, picked: {}, edits: {} });
