/*
  inv-slips.js — الاستلامات: سندات التحويل بين المستودع والفروع، سطر لكل سند وتحته أصنافه.

  قائمتان: لم تُستلم بعد · استُلمت. وثالثة «استُلمت ناقصة» تظهر فقط لو سجّل النظام استلاماً أقل من المرسل (لم يحدث في بيانات سبتمبر–ديسمبر 2026).
    لم تُستلم بعد   من جدول السندات في الطريق (way): معها رقم السند، وتاريخها يوم الإرسال، والأقدم أولاً. تصل كل دقيقة تقريباً.
    استُلمت         من جدول الواصل (ins): تاريخها يوم الاستلام، والأحدث أولاً. تصل كل ليلة، والنظام لا يرسل معها رقم السند،
                    فما أُرسل واستُلم في اليومين نفسيهما بين الطرفين نفسيهما سطر واحد.
  الفلاتر: التاريخ · الفرع (مُرسِلاً أو مستلماً) · من ← إلى · الصنف ولونه ومقاسه. مع فلتر الصنف تُعدّ قطعه وحدها من كل سند.
*/

import { toIso } from "./inv-model.js";
import { dayLabel, dayLong, lastFullDay, sizeOrder } from "./inv-query.js";
import { comma, countWord, filterIds, withUnit } from "./inv-report.js";
import { OLD_SLIP } from "./inv-rules.js";
import { html, icon, loadingLine, name, saveFile } from "./inv-ui.js";
import { filterBar, itemsText, onlyOf } from "./inv-bar.js";

const PAGE = 30, LATE = 3;                          // سندات تُعرض أولاً، وأيام يُعدّ بعدها السند متأخراً
const TABS = [["wait", "لم تُستلم بعد"], ["done", "استُلمت"], ["less", "استُلمت ناقصة"]];
const slipsText = n => countWord(n, "سند واحد", "سندان", "سندات", "سنداً"), daysText = n => countWord(n, "يوم واحد", "يومان", "أيام", "يوماً");
const piecesText = n => withUnit(n, "pcs");

export const start = change => Object.assign({ tab: "wait", places: [], from: [], to: [], items: [], color: [], size: [], period: { days: 30 }, shown: PAGE, open: [] }, change);
/** كل ما في الطريق الآن: السندات الأقدم من هذا معلّقة في النظام لا في الطريق */
export const waiting = change => start(Object.assign({ period: { days: OLD_SLIP } }, change));

/* ───────────── السندات ───────────── */

/** السندات المعلّقة تصل حتى اللحظة، فالفترة التي تنتهي بآخر يوم مكتمل تشمل اليوم أيضاً */
function spanOf(app) { const { from, to } = bar.rangeOf(app); return { from, to: from < to && to >= lastFullDay(app.model) ? Math.max(to, app.model.today) : to } }

/** هل المقاس داخل فلاتر الصنف واللون والمقاس؟ */
function skuTest(model, s) {
  const ids = filterIds(model, { item: s.items, color: s.color, size: s.size }), { code, color, size } = model.sku, has = field => ids[field] && new Set(ids[field]), items = has("item"), colors = has("color"), sizes = has("size");
  return sku => (!items || items.has(code[sku])) && (!colors || colors.has(color[sku])) && (!sizes || sizes.has(size[sku]));
}

/** سطور جدول ← سندات: { key, slip, from, to, sent, came, days, ship, got, codes, lines: [{ sku, ship, got }] } */
function gather(model, table, s, keep) {
  const by = new Map(), wanted = skuTest(model, s), set = list => list.length ? new Set(list.map(raw => model.placeIds.get(raw))) : null, places = set(s.places), from = set(s.from), to = set(s.to), waits = table === "way";
  for (const c of model.tables[table]) for (let i = 0; i < c.n; i++) {
    const a = c.from[i], b = c.place[i], sku = c.sku[i];
    if ((places && !places.has(a) && !places.has(b)) || (from && !from.has(a)) || (to && !to.has(b)) || !keep(c.day[i]) || !wanted(sku)) continue;
    const sent = waits ? c.day[i] : c.sent[i], came = waits ? -1 : c.day[i], slip = waits ? model.slips.list[c.slip[i]] : "", key = [slip, a, b, sent, came].join("|");
    let one = by.get(key);
    if (!one) by.set(key, one = { key, slip, from: a, to: b, sent, came, days: waits ? model.today - sent : sent < 0 ? null : came - sent, ship: 0, got: 0, less: 0, codes: new Set(), items: new Map() });
    const ship = waits ? c.qty[i] : c.ship[i], got = waits ? 0 : c.qty[i], line = one.items.get(sku) || { sku, ship: 0, got: 0 };
    line.ship += ship; line.got += got; one.items.set(sku, line); one.ship += ship; one.got += got; one.codes.add(model.sku.code[sku]);
  }
  const list = Array.from(by.values());
  /* النقص يُجمع من الأصناف الناقصة وحدها: زيادة في صنف لا تخفي نقصاً في آخر */
  list.forEach(x => { x.lines = Array.from(x.items.values()); x.less = waits ? 0 : x.lines.reduce((n, l) => n + Math.max(0, l.ship - l.got), 0) });
  return list;
}

/**
 * استلام عُكس في النظام: يبقى مسجّلاً، ومعه نسخة ثانية بنفس الأصناف والكميات بلا يوم استلام، في يوم الاستلام نفسه.
 * الرصيد لا يتغيّر بهما (قورن برصيد Prism: 230 مقاساً من 259 مطابقة تماماً بلا الاثنين، وصفر بأحدهما)، فيصيران سطراً واحداً off لا يدخل في العدد.
 */
function pairReversed(list, codeOf) {
  const take = (x, sku, n) => { const l = x.items.get(sku); if (l.got > n) { l.got -= n; l.ship = Math.max(0, l.ship - n) } else x.items.delete(sku) };
  const out = [];
  list.filter(x => x.sent < 0).forEach(copy => {
    const own = Array.from(copy.items.values()), first = list.find(x => x.sent >= 0 && x.came === copy.came && x.from === copy.from && x.to === copy.to && own.every(l => { const there = x.items.get(l.sku); return there && there.got >= l.got }));
    if (!first) return;
    own.forEach(l => take(first, l.sku, l.got));
    copy.off = true; copy.key += "|off"; copy.sent = first.sent; copy.days = first.days; out.push(first);
  });
  out.forEach(x => { x.got = 0; x.ship = 0; x.less = 0; x.codes = new Set(); x.items.forEach(l => { x.got += l.got; x.ship += l.ship; x.less += Math.max(0, l.ship - l.got) }); x.lines = Array.from(x.items.values()); x.lines.forEach(l => x.codes.add(codeOf(l.sku))) });
  return list.filter(x => x.items.size);
}

/** { wait, done, less, older }. done و less = null وبياناتها تُحمَّل. older = معلّقة قبل بداية الفترة */
export function slipLists(app) {
  const { model, state } = app, s = state.slips, { from, to } = spanOf(app), key = JSON.stringify([s.places, s.from, s.to, s.items, s.color, s.size]);
  const wait = model.memo("slips:way:" + key, () => gather(model, "way", s, () => true).sort((a, b) => a.sent - b.sent || b.ship - a.ship));
  /* التقرير لا يُستعمل رقمه: به تُطلب شهور التحويلات التي تلزم الفترة */
  const ready = app.report({ rows: ["place"], values: ["got"], only: onlyOf(Object.assign({}, s, { places: [] })) }, { period: s.period, compare: "", filters: {} });
  const done = !ready ? null : model.memo("slips:in:" + key + from + "-" + to, () => pairReversed(gather(model, "ins", s, day => day >= from && day <= to), sku => model.sku.code[sku]).sort((a, b) => b.came - a.came || b.got - a.got));
  return { wait: wait.filter(x => x.sent >= from && x.sent <= to), older: wait.filter(x => x.sent < from), done, less: done && done.filter(x => x.less > 0) };
}

/* ───────────── الصفحة ───────────── */

const real = list => list.filter(x => !x.off), sum = (list, field) => list.reduce((n, x) => n + x[field], 0);
const placeOf = (app, id) => name(app.model.places[id] ? app.model.places[id].name : "غير محدد");
const ago = n => n <= 0 ? "اليوم" : n === 1 ? "أمس" : "منذ " + countWord(n, "يوم", "يومين", "أيام", "يوماً");
const dayText = (model, day) => day < 0 ? "—" : toIso(day).slice(0, 4) === toIso(model.today).slice(0, 4) ? dayLabel(day) : dayLong(day);

function headline(app, tab, lists) {
  const list = lists[tab] && real(lists[tab]);
  if (!list) return html`<h1>${loadingLine("260px", "34px")}</h1>`;
  if (!list.length) return html`<h1>${tab === "wait" ? "لا سندات تنتظر الاستلام بهذه الفلاتر" : tab === "done" ? "لا استلامات بهذه الفلاتر في هذه الفترة" : "كل ما استُلم في هذه الفترة وصل كاملاً"}</h1>`;
  if (tab === "wait") { const late = list.filter(x => x.days >= LATE).length; return html`<h1><b>${comma(sum(list, "ship"))}</b> قطعة في ${slipsText(list.length)} لم تُستلم بعد${late > 0 && html`<em class="iv-bad">${late === list.length ? "كلها متأخرة" : slipsText(late) + " متأخر"}: مضى ${daysText(LATE)} أو أكثر</em>`}</h1>` }
  if (tab === "less") return html`<h1><b>${comma(sum(list, "less"))}</b> قطعة أُرسلت ولم تُسجَّل في الاستلام<em>في ${countWord(list.length, "استلام واحد", "استلامين", "استلامات", "استلاماً")}</em></h1>`;
  const known = list.filter(x => x.days !== null), mean = known.length ? sum(known, "days") / known.length : 0;
  return html`<h1><b>${comma(sum(list, "got"))}</b> قطعة استُلمت في ${countWord(list.length, "استلام واحد", "استلامين", "استلامات", "استلاماً")}${known.length > 0 && html`<em>${mean < 0.5 ? "تصل في اليوم نفسه غالباً" : "تصل بعد " + (Math.round(mean) === 1 ? "يوم" : countWord(Math.round(mean), "يوم", "يومين", "أيام", "يوماً")) + " في المتوسط"}</em>`}</h1>`;
}

const HEADS = { wait: ["رقم السند", "يوم الإرسال", "من", "إلى", "الأصناف", "القطع", "مضى عليه"], done: ["يوم الاستلام", "يوم الإرسال", "من", "إلى", "الأصناف", "القطع", "وصل بعد"] };

/** أصناف السند: سطر لكل لون ومقاس */
function linesView(app, x, tab) {
  const { model } = app, waits = tab === "wait", short = x.less > 0, text = sku => model.skuText[sku], nameOf = sku => model.nameOf(model.sku.code[sku]);
  const lines = (tab === "less" ? x.lines.filter(l => l.ship > l.got) : x.lines).slice().sort((a, b) => text(a.sku)[0].localeCompare(text(b.sku)[0], "en", { numeric: true }) || text(a.sku)[1].localeCompare(text(b.sku)[1]) || sizeOrder(text(a.sku)[2]) - sizeOrder(text(b.sku)[2]));
  return html`<div class="ivs-lines" data-key="${"t" + x.key}"><table class="iv-table">
    <thead><tr><th>الكود</th><th>الوصف</th><th>اللون</th><th>المقاس</th><th class="n">${short ? "أُرسل" : "القطع"}</th>${short && html`<th class="n">المستلم فعلاً</th>`}</tr></thead>
    <tbody>${lines.map(l => { const [code, color, size] = text(l.sku); return html`<tr data-key="${l.sku}"><td><button class="ivs-code" data-do="app.item" data-arg="${code}" data-notr>${code}</button></td><td data-notr>${nameOf(l.sku) || "—"}</td><td data-notr>${color || "—"}</td><td data-notr>${size || "—"}</td><td class="n"><b>${comma(waits || short ? l.ship : l.got)}</b></td>${short && html`<td class="n${l.got < l.ship ? " iv-bad" : ""}"><b>${comma(l.got)}</b></td>`}</tr>` })}</tbody>
  </table></div>`;
}

function row(app, x, tab) {
  const { model, state } = app, open = state.slips.open.indexOf(x.key) >= 0, waits = tab === "wait";
  return html`
    <button class="ivs-r${x.off ? " off" : ""}" data-do="slips.open" data-arg="${x.key}" aria-expanded="${open}" data-key="${x.key}">
      <i class="ivd-plus">${icon(open ? "minus" : "plus")}</i>
      <b class="id">${waits ? name(x.slip) : dayText(model, x.came)}</b>
      <span class="day">${dayText(model, x.sent)}</span>
      <span class="from">${placeOf(app, x.from)}</span><span class="to">${placeOf(app, x.to)}</span>
      <span class="n codes">${comma(x.codes.size)}</span><strong class="n">${comma(waits ? x.ship : x.got)}</strong>
      ${waits ? html`<span class="st${x.days >= LATE ? " bad" : ""}">${ago(x.days)}</span>` : x.off ? html`<span class="st">أُلغي</span>` : html`<span class="st${x.less ? " bad" : ""}">${x.less ? "ناقص " + comma(x.less) : x.days === null ? "—" : x.days <= 0 ? "نفس اليوم" : countWord(x.days, "يوم", "يومين", "أيام", "يوماً")}</span>`}
    </button>
    ${open && linesView(app, x, tab)}`;
}

function table(app, lists) {
  const s = app.state.slips, { tab } = s, list = lists[tab], heads = HEADS[tab === "wait" ? "wait" : "done"], shown = list ? list.slice(0, s.shown) : [];
  return html`
    <section class="iv-card ivd-st ivs">
      <header>
        <div class="ivd-seg" role="group" aria-label="حالة السند">${TABS.filter(([id]) => id !== "less" || tab === "less" || (lists.less && lists.less.length)).map(([id, text]) => html`<button data-do="slips.tab" data-arg="${id}" aria-pressed="${id === tab}">${text}${lists[id] && html` <b>${comma(real(lists[id]).length)}</b>`}</button>`)}</div>
        ${list && list.length > 0 && html`<button class="iv-icon wide ivs-xl" data-do="slips.excel">${icon("excel")}<span>إكسل</span></button>`}
      </header>
      ${!list ? Array.from({ length: 6 }, () => html`<div class="ivd-sr wait">${loadingLine("100%", "22px")}</div>`)
        : !list.length ? html`<p class="iv-none">${tab === "wait" ? "لا شيء في الطريق الآن بهذه الفلاتر." : "غيّر التاريخ أو امسح الفلاتر."}</p>`
          : html`<div class="ivs-r head" aria-hidden="true"><span></span>${heads.map((text, i) => html`<span class="${["id", "day", "from", "to", "n codes", "n", "st"][i]}">${text}</span>`)}</div>
            ${shown.map(x => row(app, x, tab))}
            ${list.length > shown.length && html`<button class="iv-link ivd-smore" data-do="slips.more">اعرض ${comma(Math.min(PAGE, list.length - shown.length))} أخرى (من ${comma(list.length)})</button>`}`}
      ${tab === "wait" && lists.older.length > 0 && html`<p class="ivd-snote">ومعلّق في النظام قبل هذه الفترة: ${slipsText(lists.older.length)}. <button class="ivd-inline" data-do="slips.older">اعرضها</button></p>`}
      ${shown.some(x => x.off) && html`<p class="ivd-snote">«أُلغي»: سند سُجّل استلامه ثم أُلغي في النظام، فلم يتغيّر به الرصيد ولا يدخل في العدد.</p>`}
      ${tab !== "wait" && html`<p class="ivd-snote">ما يُستلم اليوم يظهر هنا غداً، والنظام لا يرسل رقم السند بعد استلامه.</p>`}
    </section>`;
}

export function view(app) {
  const lists = slipLists(app), { tab } = app.state.slips;
  return html`${bar.view(app)}<section class="ivs-top">${headline(app, tab, lists)}</section>${table(app, lists)}`;
}

/* ───────────── إكسل ───────────── */

function saveExcel(app) {
  const { model } = app, { tab } = app.state.slips, all = slipLists(app)[tab], list = all && real(all), waits = tab === "wait", short = tab === "less", place = id => model.places[id] ? model.places[id].name : "", iso = day => day < 0 ? "" : toIso(day);
  if (!list) return;
  const head = (waits ? ["رقم السند", "يوم الإرسال", "من", "إلى", "مضى عليه (يوماً)"] : ["يوم الاستلام", "يوم الإرسال", "من", "إلى"]).concat("الكود", "الوصف", "اللون", "المقاس", short ? ["أُرسل (قطعة)", "المستلم فعلاً", "النقص (قطعة)"] : "القطع");
  const rows = [head];
  list.forEach(x => (tab === "less" ? x.lines.filter(l => l.ship > l.got) : x.lines).forEach(l => {
    const item = model.skuText[l.sku], label = [item[0], model.nameOf(model.sku.code[l.sku]), item[1], item[2]];
    rows.push(waits ? [x.slip, iso(x.sent), place(x.from), place(x.to), x.days].concat(label, l.ship) : [iso(x.came), iso(x.sent), place(x.from), place(x.to)].concat(label, short ? [l.ship, l.got, l.ship - l.got] : l.got));
  }));
  const title = TABS.find(t => t[0] === tab)[1];
  saveFile(app.ctx.xlsx([{ name: title, rtl: true, rows, w: head.map(text => text === "الوصف" ? 30 : 15) }]), "سندات-" + title.replace(/ /g, "-") + "-" + toIso(model.today) + ".xlsx");
}

/* ───────────── الأفعال ───────────── */

const set = (app, change) => { app.state.slips = Object.assign({}, app.state.slips, { shown: PAGE, open: [] }, change); app.redraw() };
const bar = filterBar("slips", set, app => { const { tab, period } = app.state.slips; app.state.slips = start({ tab, period }); app.redraw() }, { order: ["period", "places", ["from", "to"], "items", "color", "size"], tight: true });

export const actions = Object.assign({}, bar.actions, {
  tab(app, id) { set(app, { tab: id }) },
  open(app, key) { const { open } = app.state.slips; app.state.slips = Object.assign({}, app.state.slips, { open: open.indexOf(key) >= 0 ? open.filter(x => x !== key) : open.concat(key) }); app.redraw() },
  more(app) { app.state.slips = Object.assign({}, app.state.slips, { shown: app.state.slips.shown + PAGE }); app.redraw() },
  older(app) { const { older } = slipLists(app); if (older.length) set(app, { period: { from: toIso(older[0].sent), to: toIso(app.model.today) } }) },
  excel(app) { saveExcel(app) }
});
export const inputs = bar.inputs;
