/*
  inv-buying-page.js — الشراء: صف لكل مورد يحتاج طلباً، ثم مراجعة طلبه بالمقاسات ورأي ذيب، ثم أمر شراء معبّأ في قسم «أوامر الشراء».

  من أوامر المنصة (ctx.purchase) تأخذ الخطة مدة وصول كل مورد وما في الطريق منه. من لا يرى أوامر الشراء يرى الخطة بلا هذين، والصفحة تقول ذلك.
*/

import { buyingPlan, linkSuppliers, monthsFor } from "./inv-buying.js";
import { toDay } from "./inv-model.js";
import { dayLabel, sizeOrder } from "./inv-query.js";
import { asName, cellText, comma, countWord, filterIds } from "./inv-report.js";
import { html, icon, loadingLine, name, saveFile } from "./inv-ui.js";
import { itemTitle, photo, says } from "./inv-parts.js";

const STOCKS = [30, 45, 60, 90, 120, 180], WEEK = 7;
const MOST_LINES = 200;                           // أمر الشراء الواحد لا يقبل أكثر من هذا

const pieces = n => countWord(n, "قطعة واحدة", "قطعتان", "قطع", "قطعة");
const itemsText = n => countWord(n, "صنف واحد", "صنفان", "أصناف", "صنفاً");
const sizesText = n => countWord(n, "مقاس واحد", "مقاسان", "مقاسات", "مقاساً");
const daysText = n => countWord(n, "يوم واحد", "يومين", "أيام", "يوماً");
const sum = (list, field) => list.reduce((total, item) => total + item[field], 0);

/* ───────────── الخطة ───────────── */

/** ما يلزم الخطة من قسم أوامر الشراء: { create يُنشئ أوامر؟, suppliers, orders }، أو null لا يراها هذا الحساب، أو "wait" وهي تُقرأ */
const purchases = app => (app.ctx.purchase && app.ctx.purchase.read()) || null;

/** خطة الشراء، أو null وبياناتها تُحمَّل. من نموذج الأمر: supplier = المورد المختار فيه (مدة وصوله هو لا مدة المورد المعتاد)، وexcept = الأمر الذي يُعدَّل فلا يُحسب في الطريق */
export function buyingNow(app, supplier, except) {
  const { model, rules, source, state } = app, bought = purchases(app), stock = state.buying.stock || rules.stock;
  if (bought === "wait") return null;
  const suppliers = bought ? bought.suppliers : [], horizon = Math.max(rules.lead, ...suppliers.map(s => s.days || 0)) + stock + 30;
  if (!source.ensure(["po"].concat(monthsFor(model, rules, horizon).map(ym => "d" + ym)))) return null;
  return model.memo("buying:" + JSON.stringify([rules, stock, supplier || "", except || "", bought ? bought.version : -1]), () => {
    const links = linkSuppliers(model, suppliers), one = suppliers.find(s => s.id === supplier && s.days), known = s => s && s.days ? { days: s.days, n: s.n } : null;
    const plan = buyingPlan(model, rules, { stock, horizon, leadOf: vendor => known(one || links.get(vendor)), orders: bought ? bought.orders.filter(o => o.id !== except).map(o => Object.assign({}, o, { day: o.due ? toDay(o.due) : null, from: toDay(o.from), stored: o.stored ? toDay(o.stored) : null })) : [] });
    return Object.assign(plan, { links, hidden: !bought, create: !!bought && bought.create });
  });
}

/** فلاتر الشريط التي تخص الصنف نفسه */
export function passesItem(model, filters) {
  const ids = filterIds(model, filters), has = (field, id) => !ids[field] || ids[field].indexOf(id) >= 0;
  return code => { const info = model.info[code] || {}; return has("item", code) && has("vendor", model.vendorOf(code)) && has("dept", info.dept) && has("cls", info.cls) };
}

const vendorName = (model, vendor) => vendor >= 0 ? model.vendors.list[vendor] : "";

/** كل مورد له ما يُطلب: main ما حان وقته، وgaps ما رصيده كافٍ وتنقصه مقاسات. وafter ما يصل بعد موسمه */
function vendorsOf(app, plan) {
  const pass = passesItem(app.model, app.view.filters), groups = new Map(), after = [];
  plan.list.forEach(item => {
    if (!pass(item.code) || item.urgency === "later") return;
    if (item.urgency === "after") { after.push(item); return }
    if (!groups.has(item.vendor)) groups.set(item.vendor, { vendor: item.vendor, name: vendorName(app.model, item.vendor), lead: plan.leadFor(item.vendor), main: [], gaps: [] });
    groups.get(item.vendor)[item.urgency === "sizes" ? "gaps" : "main"].push(item);
  });
  const all = Array.from(groups.values()), bySize = (a, b) => b.qty - a.qty;
  all.forEach(v => { v.main.sort(bySize); v.gaps.sort(bySize); v.qty = sum(v.main, "qty"); v.gapQty = sum(v.gaps, "qty"); v.by = Math.min(...v.main.map(item => item.orderBy)) });
  return { all, wanted: all.filter(v => v.main.length).sort((a, b) => Math.max(a.by, plan.today) - Math.max(b.by, plan.today) || b.qty - a.qty), partial: all.filter(v => !v.main.length).sort((a, b) => b.gapQty - a.gapQty), after };
}

const loading = () => html`<section class="iv-card">${Array.from({ length: 6 }, () => html`<div class="iv-line">${loadingLine("100%", "34px")}</div>`)}</section>`;
const who = v => v.name ? html`<b data-notr>${v.name}</b>` : html`<b>أصناف بلا مورد مسجّل</b>`;
const choice = (value, options) => html`<select data-in="buying.days" aria-label="مدة التغطية">${(options.indexOf(value) < 0 ? options.concat(value).sort((a, b) => a - b) : options).map(n => html`<option value="${n}"${n === value && html` selected`}>${daysText(n)}</option>`)}</select>`;
const leadText = lead => html`<span>${daysText(lead.days)}</span><small>${lead.n ? "من " + countWord(lead.n, "أمر واحد وصل", "أمرين وصلا", "أوامر وصلت", "أمراً وصل") : "مدة عامة، لم يصل منه أمر بعد"}</small>`;

/* ───────────── الموردون ───────────── */

function sentence(wanted, urgent) {
  if (!wanted.length) return "رصيد الشركة وما في الطريق يكفي، ولا شيء يحتاج شراء الآن.";
  if (!urgent.length) return "لا شيء عاجل اليوم. أقرب موعد طلب " + dayLabel(wanted[0].by) + ".";
  const first = urgent.filter(v => v.name).slice(0, 2).map(v => asName(v.name)).join(" و"), more = urgent.length - 2;
  if (!first) return "أصناف بلا مورد مسجّل وقت طلبها هذا الأسبوع.";
  return "اطلب هذا الأسبوع من " + first + (more > 0 ? " و" + countWord(more, "مورد آخر", "موردين آخرين", "موردين آخرين", "مورداً آخر") : "") + "، قبل أن " + (urgent.length === 1 ? "تنفد أصنافه." : "تنفد أصنافهم.");
}

/** ما حُسب من أوامر المنصة وما لم يُحسب، حتى يعرف القارئ على أي شيء بُنيت الكميات */
function wayNote({ seen, hidden }) {
  if (hidden) return html`<p class="iv-note iv-foot">أوامر الشراء المفتوحة لا تظهر لحسابك، فقد يكون بعض هذه الكميات في الطريق.</p>`;
  const orders = n => countWord(n, "أمر واحد", "أمران", "أوامر", "أمراً");
  const parts = [seen.orders && "في الطريق " + orders(seen.orders) + " (" + pieces(seen.pieces) + ")، محسوبة قبل اقتراح أي كمية.", seen.blank && orders(seen.blank) + " بلا أصناف مكتوبة أو بأكواد غير معروفة، فلم تُحسب.", seen.late && orders(seen.late) + " تأخر وصولها أكثر من شهرين، فلم تُحسب. حدّث مرحلتها أو ألغِها."].filter(Boolean);
  return parts.length > 0 && html`<p class="iv-note iv-foot">${icon("truck")} ${parts.map(text => html`<span>${text} </span>`)}</p>`;
}

export function view(app) {
  const plan = buyingNow(app), { model, state } = app;
  if (!plan) return loading();
  const { wanted, partial, after } = vendorsOf(app, plan), urgent = wanted.filter(v => v.by <= plan.today + WEEK), open = state.buying;
  return html`
    ${says(sentence(wanted, urgent), urgent.length ? "09-point" : "05-found", state.asked)}
    <div class="iv-row iv-assume"><span>اطلب ما يكفي</span>${choice(plan.stock, STOCKS)}<span>بعد وصول البضاعة</span></div>
    <section class="iv-card flush">
      <table class="iv-table iv-stack iv-buying ivo-vendors">
        <thead><tr><th>المورد</th><th>ماذا نطلب</th><th class="n">القطع</th><th>تصل بعد</th><th>موعد الطلب</th><th></th></tr></thead>
        <tbody>${wanted.map(v => html`
          <tr data-key="${"v" + v.vendor}" data-do="buying.review" data-arg="${v.vendor}">
            <td class="ivo-who">${who(v)}</td>
            <td class="ivo-what"><span>${itemsText(v.main.length)}</span><small data-notr>${v.main.slice(0, 2).map(item => model.codes.list[item.code] + " " + model.nameOf(item.code)).join("، ")}${v.main.length > 2 && "…"}</small></td>
            <td class="n strong" data-label="القطع">${comma(v.qty)}</td>
            <td class="ivo-lead" data-label="تصل بعد">${leadText(v.lead)}</td>
            <td data-label="موعد الطلب">${v.by <= plan.today ? html`<b class="iv-bad">الآن</b>` : dayLabel(v.by)}</td>
            <td class="ivo-go"><button class="iv-btn small${v.by <= plan.today + WEEK ? "" : " quiet"}">راجع الطلب</button></td>
          </tr>`)}</tbody>
      </table>
      ${!wanted.length && html`<p class="iv-none iv-pad">لا أصناف وقت طلبها الآن.</p>`}
      ${wayNote(plan)}
    </section>
    ${partial.length > 0 && html`
    <section class="iv-card" data-key="gaps">
      <button class="iv-fold" aria-expanded="${!!open.sizes}" data-do="buying.sizes"><h2>مقاسات ناقصة من ${countWord(partial.length, "مورد واحد", "موردين", "موردين", "مورداً")}<small>رصيد الصنف كافٍ، لكن مقاسات منه تنقص. أضفها إلى أول طلب من المورد.</small></h2>${icon(open.sizes ? "up" : "down")}</button>
      ${open.sizes && html`<div class="iv-lines">${partial.map(v => html`<button class="iv-line" data-key="${"g" + v.vendor}" data-do="buying.review" data-arg="${v.vendor}"><span class="iv-name">${who(v)}<small>${itemsText(v.gaps.length)}</small></span><small>${pieces(v.gapQty)}</small></button>`)}</div>`}
    </section>`}
    ${after.length > 0 && html`
    <section class="iv-card" data-key="after">
      <button class="iv-fold" aria-expanded="${!!open.after}" data-do="buying.after"><h2>لا تطلبها الآن: ${itemsText(after.length)} ${after.length === 1 ? "يصل بعد انتهاء موسمه" : "تصل بعد انتهاء موسمها"}<small>الرصيد ينفد قريباً، لكن ما يُطلب اليوم يصل وقد هدأ البيع. خطّط لها للموسم القادم.</small></h2>${icon(open.after ? "up" : "down")}</button>
      ${open.after && html`<div class="iv-lines">${after.map(item => html`<button class="iv-line" data-key="${"a" + item.code}" data-do="app.item" data-arg="${model.codes.list[item.code]}">${photo(app, item.code)}<span class="iv-name">${itemTitle(app, item.code)}<small>الرصيد ${comma(item.on)}، ويباع الآن ${cellText(item.rate, "dec")} يومياً</small></span><small>لو طُلب اليوم يصل ${dayLabel(plan.today + item.lead)}</small></button>`)}</div>`}
    </section>`}`;
}

/* ───────────── رأي ذيب ───────────── */

function lastText(days) {
  if (days === null || days >= 365) return "أكثر من سنة";
  return days >= 75 ? countWord(Math.round(days / 30), "شهراً", "شهرين", "أشهر", "شهراً") : daysText(days);
}

/** { tone, head, text }: الحكم على كمية بكلمة، وسببه بجملة قصيرة */
export function opinionText(plan, code, qty) {
  const o = plan.opinion(code, qty), item = plan.all.get(code);
  if (o.id === "after") return { tone: "bad", head: "تصل بعد الموسم", text: "تصل " + dayLabel(o.arrives) + " وقد هدأ بيعه" };
  if (o.id === "have") { const own = plan.opinion(code, 0).lasts; return { tone: "bad", head: "عندك ما يكفي", text: "ما عندك وما طُلب يكفي " + lastText(own === null ? null : own + item.lead) } }
  if (o.id === "much") return { tone: "warn", head: "كمية كبيرة", text: "تكفي " + lastText(o.lasts) + " بعد وصولها" };
  if (o.id === "little") return { tone: "warn", head: "كمية صغيرة", text: o.lasts > 0 ? "تكفي " + lastText(o.lasts) + " فقط بعد وصولها" : "لا تكفي بعد وصولها" };
  return { tone: "good", head: "مناسبة", text: "تكفي " + lastText(o.lasts) + " بعد وصولها" };
}

/** أصناف يكتبها المستخدم في نموذج أمر الشراء: [{ c, q }] ← { list: [{ code, name, tone, head, text, facts }] } */
export function opinions(app, { lines, supplier, except }) {
  const plan = buyingNow(app, supplier, except), { model } = app;
  if (!plan) return { wait: true };
  const say = ({ c, q }) => {
    const code = model.codes.find(c), item = code >= 0 ? plan.all.get(code) : null;
    if (item) return Object.assign({ code: c, name: model.nameOf(code), facts: "عندك " + comma(item.on) + (item.coming ? " وفي الطريق " + comma(item.coming) : "") + "، ويباع " + cellText(item.rate, "dec") + " يومياً" }, opinionText(plan, code, q));
    const on = code >= 0 ? model.skusOf(code).reduce((n, sku) => n + stockOf(model, sku), 0) : 0;
    if (on > 0) return { code: c, name: model.nameOf(code), tone: "bad", head: "عندك منه ولا يُباع", facts: "عندك " + comma(on), text: "لم يُبع منه شيء في آخر " + daysText(app.rules.win) };
    const twin = plan.similar(c), title = code >= 0 && model.nameOf(code) || "";
    if (twin) return { code: c, name: title, tone: "new", head: "صنف جديد، قارن بشبيهه", facts: "أقرب صنف له " + asName([model.codes.list[twin.code], model.nameOf(twin.code)].filter(Boolean).join(" ")), text: "وصل منه " + comma(twin.got) + " وباع " + comma(twin.sold) + " في أول 45 يوماً" };
    return { code: c, name: title, tone: "new", head: "صنف جديد", facts: "لا بيع سابق له، ولا صنف قريب منه", text: "ابدأ بكمية صغيرة" };
  };
  return { list: lines.map(line => Object.assign({ qty: line.q }, say(line))) };
}
function stockOf(model, sku) { let on = 0; for (const c of model.tables.stock) for (let i = 0; i < c.n; i++) if (c.sku[i] === sku) on += Math.max(0, c.on[i]); return on }

/* ───────────── مراجعة طلب مورد واحد ───────────── */

const newDraft = vendor => ({ vendor, more: false, amounts: {}, open: {} });
/** كمية كل مقاس: ما كتبه المستخدم، وإلا المقترح */
const amounts = (draft, item) => draft.amounts[item.code] || item.sizes.map(size => size.qty);
const totalOf = (draft, item) => amounts(draft, item).reduce((a, b) => a + b, 0);

/** الكمية المكتوبة للصنف كله تُوزَّع على مقاساته بنسب المقترح، أو بنسب البيع لو لا مقترح */
function spread(item, wanted) {
  const some = item.sizes.some(size => size.qty > 0), share = item.sizes.map(size => some ? size.qty : size.rate), whole = share.reduce((a, b) => a + b, 0) || 1, exact = share.map(x => x / whole * wanted), out = exact.map(Math.floor);
  let rest = wanted - out.reduce((a, b) => a + b, 0);
  exact.map((x, i) => [x - out[i], i]).filter(([, i]) => share[i] > 0).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (rest > 0) { out[i]++; rest-- } });
  return out;
}

function draftOf(app, plan) {
  const { draft } = app.state.buying, found = vendorsOf(app, plan).all.find(v => v.vendor === draft.vendor);
  if (!found) return null;
  const more = draft.more || !found.main.length;
  return { found, items: found.main.concat(more ? found.gaps : []), left: more ? [] : found.gaps };
}

function linesOf(app, items) {
  const { model } = app, { draft } = app.state.buying, lines = [];
  items.forEach(item => {
    const own = amounts(draft, item);
    item.sizes.map((size, i) => ({ sku: size.sku, on: size.on, qty: own[i] })).filter(x => x.qty > 0)
      .sort((a, b) => model.sku.color[a.sku] - model.sku.color[b.sku] || sizeOrder(model.skuText[a.sku][2]) - sizeOrder(model.skuText[b.sku][2])).forEach(x => lines.push(Object.assign(x, { code: item.code })));
  });
  return lines;
}

function sizesRow(app, draft, item) {
  const { model } = app, own = amounts(draft, item), byColor = new Map();
  item.sizes.map((size, i) => ({ size, i })).sort((a, b) => sizeOrder(model.skuText[a.size.sku][2]) - sizeOrder(model.skuText[b.size.sku][2])).forEach(x => { const color = model.sku.color[x.size.sku]; if (!byColor.has(color)) byColor.set(color, []); byColor.get(color).push(x) });
  return html`<tr class="iv-more" data-key="${"m" + item.code}"><td colspan="6">${Array.from(byColor, ([color, list]) => html`
    <div class="iv-buy-color"><b data-notr>${model.colors.list[color] || "—"}</b>
      <div class="iv-sizes"><div class="iv-size names">${["", "عندنا", ...(item.coming ? ["في الطريق"] : []), "نطلب"].map(text => html`<span>${text}</span>`)}</div>
        ${list.map(({ size, i }) => html`<div class="iv-size" data-key="${size.sku}"><b data-notr>${model.skuText[size.sku][2] || "—"}</b><span class="${size.on > 0 ? "" : "iv-bad"}">${comma(size.on)}</span>${item.coming > 0 && html`<span>${size.coming ? comma(size.coming) : html`<span class="iv-nil">—</span>`}</span>`}<input type="text" inputmode="numeric" maxlength="5" value="${own[i]}" data-in="buying.size" data-arg="${item.code + "|" + i}" aria-label="${"كمية مقاس " + model.skuText[size.sku][2]}"></div>`)}</div>
    </div>`)}<button class="iv-link" data-do="app.item" data-arg="${model.codes.list[item.code]}">افتح صفحة الصنف</button></td></tr>`;
}

export function orderView(app) {
  const plan = buyingNow(app), { model, state } = app, { draft } = state.buying, now = plan && draftOf(app, plan);
  if (!plan) return loading();
  if (!now) return html`<section class="iv-card iv-empty"><h2>لا شيء يُطلب من هذا المورد الآن</h2><button class="iv-btn quiet" data-do="app.page" data-arg="buying">كل الموردين</button></section>`;
  const { found, items, left } = now, all = items.reduce((n, item) => n + totalOf(draft, item), 0), lines = linesOf(app, items).length, arrive = plan.today + found.lead.days;
  const ending = items.reduce((n, item) => n + item.sizes.filter(size => size.out !== null && size.rate * 30 >= 1).length, 0);
  const line = ending ? countWord(ending, "مقاس واحد ينفد", "مقاسان ينفدان", "مقاسات تنفد", "مقاساً تنفد") + " قبل أن تصل البضاعة ولو طُلبت اليوم، فكل يوم تأخير يزيد أيام النفاد." : "لو طُلبت اليوم تصل البضاعة قبل أن ينفد أي مقاس منها.";
  return html`
    ${says(line, ending ? "09-point" : "05-found")}
    <section class="iv-card flush">
      <header class="iv-bar-head ivo-head"><div><h2>${who(found)}</h2><small>لو طُلب اليوم يصل حوالي ${dayLabel(arrive)}، ويكفي ${daysText(plan.stock)} بعدها</small></div>
        <button class="iv-icon wide" data-do="buying.excel"${!all && html` disabled`}>${icon("excel")}<span>إكسل</span></button></header>
      <table class="iv-table iv-stack iv-buying ivo-draft">
        <thead><tr><th>الصنف</th><th class="n">عندنا</th><th class="n">في الطريق</th><th class="n">يباع يومياً</th><th>نطلب</th><th>رأي ذيب</th></tr></thead>
        <tbody>${items.map(item => { const open = !!draft.open[item.code], qty = totalOf(draft, item), say = qty > 0 && opinionText(plan, item.code, qty); return html`
          <tr data-key="${"d" + item.code}" aria-expanded="${open}">
            <td><button class="iv-name" data-do="buying.open" data-arg="${item.code}">${photo(app, item.code)}<span>${itemTitle(app, item.code)}<small>${open ? "إخفاء المقاسات" : sizesText(amounts(draft, item).filter(q => q > 0).length)}</small></span></button></td>
            <td class="n" data-label="عندنا">${comma(item.on)}</td>
            <td class="n" data-label="في الطريق">${item.coming ? comma(item.coming) : html`<span class="iv-nil">—</span>`}</td>
            <td class="n" data-label="يباع يومياً">${cellText(item.rate, "dec")}</td>
            <td class="ivo-qty" data-label="نطلب"><input type="text" inputmode="numeric" maxlength="6" value="${qty}" data-in="buying.qty" data-arg="${item.code}" aria-label="${"كمية " + model.codes.list[item.code]}"></td>
            <td class="ivo-say">${say ? html`<b class="ivo-mark ${say.tone}">${say.head}</b><small>${say.text}</small>` : html`<span class="iv-nil">لن يُطلب</span>`}</td>
          </tr>${open && sizesRow(app, draft, item)}` })}</tbody>
      </table>
      ${left.length > 0 && html`<p class="iv-note iv-foot"><button class="iv-link" data-do="buying.more">${icon("plus")}${countWord(left.length, "أضف صنفاً آخر من نفس المورد تنقصه مقاسات", "أضف صنفين آخرين من نفس المورد تنقصهما مقاسات", "أصناف أخرى من نفس المورد تنقصها مقاسات، أضفها", "صنفاً آخر من نفس المورد تنقصها مقاسات، أضفها")} (${pieces(sum(left, "qty"))})</button></p>`}
      <footer class="ivo-foot"><div><b>${comma(all)}</b> قطعة<small>${itemsText(items.filter(item => totalOf(draft, item) > 0).length)}، ${countWord(lines, "سطر واحد", "سطران", "أسطر", "سطراً")}</small></div>
        ${plan.create && html`<button class="iv-btn" data-do="buying.create"${!all && html` disabled`}>${icon("check")}أنشئ أمر الشراء</button>`}</footer>
    </section>`;
}

/* ───────────── الأفعال ───────────── */

function saveExcel(app, plan, { found, items }) {
  const { model } = app, lines = linesOf(app, items);
  const blob = app.ctx.xlsx([
    { name: "Items", rows: [["UPC", "DESCRIPTION2", "ATTRIBUTE", "ITEM_SIZE", "QTY", "Description1", "VENDOR", "ON_HAND"]].concat(lines.map(x => { const [code, color, size] = model.skuText[x.sku]; return [model.barcodes.get(x.sku) || "", code, color, size, x.qty, model.nameOf(x.code), found.name, x.on] })), w: [17, 16, 14, 11, 9, 30, 24, 11] },
    { name: "عن الملف", rtl: true, w: [26, 60], rows: [["المورد", found.name], ["تصل البضاعة بعد (يوم)", found.lead.days], ["وتكفي (يوم)", plan.stock], ["عدد القطع", sum(lines, "qty")]] }
  ]);
  saveFile(blob, "buying-" + new Date().toISOString().slice(0, 10) + ".xlsx");
}

const whole = value => Math.max(0, Math.round(Number(String(value).replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[^\d]/g, "")) || 0));

export const actions = {
  review(app, vendor) { app.open("order", { buying: Object.assign({}, app.state.buying, { draft: newDraft(Number(vendor)) }) }) },
  after(app) { app.state.buying.after = !app.state.buying.after; app.redraw() },
  sizes(app) { app.state.buying.sizes = !app.state.buying.sizes; app.redraw() },
  open(app, code) { const { open } = app.state.buying.draft; open[code] = !open[code]; app.redraw() },
  more(app) { app.state.buying.draft.more = true; app.redraw() },
  excel(app) { const plan = buyingNow(app), now = plan && draftOf(app, plan); if (now) saveExcel(app, plan, now) },
  create(app) {
    const plan = buyingNow(app), now = plan && draftOf(app, plan);
    if (!now) return;
    const { model } = app, lines = linesOf(app, now.items), link = plan.links.get(now.found.vendor);
    if (lines.length > MOST_LINES) { app.toast("الطلب " + lines.length + " سطراً، وأمر الشراء الواحد يقبل " + MOST_LINES + ". اكتب صفراً أمام صنف واطلبه في أمر آخر"); return }
    app.ctx.purchase.create({ supplier: link ? link.id : "", vendor: now.found.name, lines: lines.map(x => { const [c, cl, z] = model.skuText[x.sku]; return { c, cl, z, q: x.qty } }), desc: Array.from(new Set(lines.map(x => x.code))).slice(0, 3).map(code => [model.codes.list[code], model.nameOf(code)].filter(Boolean).join(" ")).join("، "),
      saved: () => { if (app.state.page === "order") app.back() } });
  }
};
export const inputs = {
  days(app, value) { app.state.buying.stock = Number(value); app.redraw() },
  qty(app, value, el) { const code = Number(el.getAttribute("data-arg")), plan = buyingNow(app), item = plan && plan.all.get(code); if (item) { const qty = whole(value); el.value = qty; app.state.buying.draft.amounts[code] = spread(item, qty); app.redraw() } },
  size(app, value, el) { const [code, i] = el.getAttribute("data-arg").split("|").map(Number), plan = buyingNow(app), item = plan && plan.all.get(code); if (item) { const { draft } = app.state.buying, own = amounts(draft, item).slice(); own[i] = whole(value); el.value = own[i]; draft.amounts[code] = own; app.redraw() } }
};
export const start = () => ({ stock: 0, after: false, sizes: false, draft: newDraft(-1) });
