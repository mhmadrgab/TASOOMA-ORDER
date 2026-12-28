/*
  inv-move.js — حركة الأصناف: أين الصنف، ومن استلمه بالتحويل، ومن باعه، وكم بقي عنده، وكم في المستودع، ومن ليس عنده.

  بلا صنف مختار: الفروع، و＋ بجانب الفرع يفتح أصنافه (استلم · باع · عنده الآن · مستودعي). بالبحث: الأصناف المطابقة بنقطة لكل فرع. بصنف مختار: شريط أرقام واحد ثم قائمتان (ليس عنده · عنده) بأعمدة استلم وباع وعنده الآن،
  و＋ بجانب كل فرع يفتح تحته جدول ألوانه ومقاساته وتحت كل رقم رصيد المستودع. كل قائمة بعرض الصفحة وفروعها على عمودين.
  «استلم» و«باع» للفترة المختارة من محرك التقارير (التحويلات والمبيعات يوماً بيوم)، و«عنده» من لقطة الرصيد. الحال من inv-desk.js.
*/

import { comma, countWord } from "./inv-report.js";
import { codeRows, deskIndex, movementOf } from "./inv-desk.js";
import { arrow, html, icon, loadingLine, name } from "./inv-ui.js";
import { codeButton, photo, segment } from "./inv-parts.js";

const PAGE = 40, PERIODS = [["30", "30 يوماً"], ["90", "90 يوماً"], ["y", "هذه السنة"]], ITEMS = 20;
const ORDER = { out: 0, none: 1, low: 2, idle: 3, ok: 4 };
const branchesText = n => countWord(n, "فرع واحد", "فرعين", "فروع", "فرعاً");
const itemsText = n => countWord(n, "صنف واحد", "صنفان", "أصناف", "صنفاً");
const fold = text => String(text || "").toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
const periodOf = id => id === "y" ? { unit: "year", back: 0 } : { days: +id }, periodName = id => PERIODS.find(p => p[0] === id)[1];
const viewOf = id => ({ period: periodOf(id), compare: "", filters: {} });
const vendorName = (model, id) => model.vendors.list[id] || "بلا مورد";

const HEADS = html`<span>الفرع</span><span>استلم</span><span>باع</span><span>عنده الآن</span>`, ITEM_HEADS = html`<span>الصنف</span><span>استلم</span><span>باع</span><span>عنده الآن</span><span>مستودعي</span>`;
const vendorsOf = (model, rows) => Array.from(new Set(rows.map(row => vendorName(model, row.vendor)))).sort((a, b) => a.localeCompare(b, "ar"));

/** البحث والمورد والفترة: مشتركة بين الفروع ونتيجة البحث */
const tools = (s, vendors) => html`
  <div class="ivd-tools">
    <label class="ivd-search big">${icon("search")}<input type="search" data-in="move.q" value="${s.q}" placeholder="ابحث بكود أو اسم الصنف" aria-label="ابحث عن صنف" maxlength="60" enterkeyhint="search"></label>
    ${vendors.length > 1 && html`<select data-in="move.vendor" aria-label="المورد"><option value="">كل الموردين</option>${vendors.map(v => html`<option value="${v}"${v === s.vendor && html` selected`} data-notr>${v}</option>`)}</select>`}
    ${segment("move.days", PERIODS, s.days, "الفترة")}
  </div>`;

/* ───────────── الفروع وأصنافها ───────────── */

/** لكل فرع عامل: ما استلمه وباعه في الفترة وما عنده الآن، ومن أي صنف. [{ place, got, sold, on, items: [{ code, wh, got, sold, on }] }] الأكثر بيعاً أولاً */
export function branchMoves(model, desk, flow, codes) {
  const index = deskIndex(model, desk), moved = new Map(flow ? flow.rows.map(row => [row.ids[0] + "|" + row.ids[1], row.v]) : []);
  const top = (a, b) => b.sold - a.sold || b.got - a.got || b.on - a.on;
  return index.live.map(place => {
    const branch = { place, got: 0, sold: 0, on: 0, items: [] };
    for (const row of codes) {
      const v = moved.get(place + "|" + row.code) || [0, 0], item = { code: row.code, wh: row.wh, got: v[0] || 0, sold: v[1] || 0, on: index.cOn[row.code * index.width + place] };
      if (!item.on && !item.got && !item.sold) continue;
      branch.got += item.got; branch.sold += item.sold; branch.on += item.on; branch.items.push(item);
    }
    branch.items.sort(top);
    return branch;
  }).sort(top);
}

function branchesView(app) {
  const { model, desk, state } = app, s = state.move, all = codeRows(model, desk).filter(row => !row.hidden), vendors = vendorsOf(model, all);
  const flow = app.report({ rows: ["place", "item"], values: ["got", "sold"], branches: true }, viewOf(s.days)), rows = branchMoves(model, desk, flow, s.vendor ? all.filter(row => vendorName(model, row.vendor) === s.vendor) : all);
  const number = value => flow ? comma(value) : loadingLine("34px", "14px");
  const items = (b, raw) => { const shown = b.items.slice(0, s.items[raw] || ITEMS), heads = side => html`<div class="ivd-bhead ivd-bitem${side ? " side" : ""}" aria-hidden="true">${ITEM_HEADS}</div>`; return html`
    <h4>${name(model.places[b.place].name)} <small>${itemsText(b.items.length)}، الأكثر بيعاً أولاً</small></h4>
    ${shown.length > 0 && html`<div class="ivd-bitems"><div class="ivd-brows${shown.length === 1 ? " one" : ""}">${heads(false)}${shown.length > 1 && heads(true)}${shown.map(x => html`
      <button class="ivd-brow ivd-bitem ${x.on <= 0 ? "bad" : ""}" data-do="move.item" data-arg="${model.codes.list[x.code] + "|" + raw}" data-key="${x.code}">
        <span class="ivd-bwhat">${photo(app, x.code)}<b data-notr>${model.codes.list[x.code]}</b><em data-notr>${model.nameOf(x.code)}</em></span>
        <span>${number(x.got)}</span><span>${number(x.sold)}</span><strong>${comma(x.on)}</strong><span>${comma(x.wh)}</span>
      </button>`)}</div></div>`}
    ${b.items.length > shown.length && html`<button class="iv-link ivd-more" data-do="move.items" data-arg="${raw}">عرض ${comma(Math.min(ITEMS, b.items.length - shown.length))} أخرى (بقي ${comma(b.items.length - shown.length)})</button>`}` };
  return html`
    <section class="ivd-title">
      <h1>حركة الفروع: ${branchesText(rows.length)}</h1>
      <p>اضغط ＋ بجانب الفرع لترى أصنافه: ما استلمه وما باعه وما عنده. أو ابحث بكود لترى الصنف عند كل الفروع.</p>
    </section>
    ${tools(s, vendors)}
    <div class="iv-card ivd-blist ivd-bmoves">
      <div class="ivd-brows"><div class="ivd-bhead" aria-hidden="true">${HEADS}</div><div class="ivd-bhead side" aria-hidden="true">${HEADS}</div>${rows.map((b, i) => { const raw = model.places[b.place].raw, open = s.open.indexOf(raw) >= 0; return html`
        <button class="ivd-brow" data-do="move.place" data-arg="${raw}" aria-expanded="${open}" data-key="${b.place}">
          <span class="ivd-bname"><i class="ivd-plus">${icon(open ? "minus" : "plus")}</i><b>${name(model.places[b.place].name)}</b></span>
          <span>${number(b.got)}</span><span>${number(b.sold)}</span><strong>${comma(b.on)}</strong>
        </button>
        ${open && html`<div class="ivd-bopen${i % 2 ? " second" : ""}" data-key="${"t" + b.place}">${items(b, raw)}</div>`}` })}</div>
    </div>`;
}

/* ───────────── نتيجة البحث ───────────── */

function listView(app) {
  const { model, desk, state } = app, s = state.move, index = deskIndex(model, desk), live = index.live.slice().sort((a, b) => model.places[a].raw < model.places[b].raw ? -1 : 1), words = fold(s.q).split(/\s+/).filter(Boolean);
  const flow = app.report({ rows: ["item"], values: ["got", "sold"], branches: true }, viewOf(s.days)), moved = new Map(flow ? flow.rows.map(row => [row.ids[0], row.v]) : []);
  const all = codeRows(model, desk).filter(row => !row.hidden);
  const rows = all.filter(row => {
    if (s.vendor && vendorName(model, row.vendor) !== s.vendor) return false;
    const text = fold(model.codes.list[row.code] + " " + model.nameOf(row.code));
    return words.every(word => text.indexOf(word) >= 0);
  }).sort((a, b) => ((moved.get(b.code) || [0, 0])[1] || 0) - ((moved.get(a.code) || [0, 0])[1] || 0) || b.sold30 - a.sold30 || b.wh - a.wh), shown = rows.slice(0, s.shown);
  const number = (row, i) => !flow ? loadingLine("40px", "16px") : comma((moved.get(row.code) || [0, 0])[i] || 0);
  return html`
    <section class="ivd-title">
      <h1>نتيجة البحث: ${itemsText(rows.length)}</h1>
      <p>اضغط على الصنف لترى من استلمه ومن باعه ومن ليس عنده. امسح البحث لترجع إلى الفروع.</p>
    </section>
    ${tools(s, vendorsOf(model, all))}
    ${shown.length > 0 && html`
      <section class="iv-card ivd-pile-list">
        <div class="ivd-mv names"><span>الصنف</span><span>مستودعي</span><span>استلمته الفروع</span><span>باعته</span><span>عندها الآن</span><span>الفروع (${comma(live.length)})</span></div>
        ${shown.map(row => { const base = row.code * index.width; return html`
          <div class="ivd-mv" data-key="${row.code}">
            <span class="ivd-pile-what">${photo(app, row.code)}${codeButton(app, row.code)}</span>
            <span data-label="مستودعي" class="${row.wh > 0 ? "ivd-strong" : "iv-bad"}">${row.wh > 0 ? comma(row.wh) : "نفد"}</span>
            <span data-label="استلمته الفروع">${number(row, 0)}</span>
            <span data-label="باعته">${number(row, 1)}</span>
            <span data-label="عندها الآن">${comma(row.br)}</span>
            <span class="ivd-where"><span class="ivd-dots" role="img" aria-label="${"موجود في " + row.has + " من " + live.length}">${live.map(place => { const on = index.cOn[base + place], had = index.cRcv[base + place] > 0 || index.cYtd[base + place] > 0; return html`<i class="${on > 0 ? "has" : had ? "no" : "none"}" data-tip="${model.places[place].name + "\n" + (on > 0 ? comma(on) + " قطعة" : had ? "نفد" : "لم يصله")}"></i>` })}</span>
            <small>${row.missing.length ? html`<b class="iv-bad">ليس عند ${branchesText(row.missing.length)}</b>` : html`<b class="iv-good">عند كل الفروع</b>`}</small></span>
          </div>` })}
        ${rows.length > shown.length && html`<button class="iv-link ivd-more" data-do="move.more">عرض ${comma(Math.min(PAGE, rows.length - shown.length))} أخرى (بقي ${comma(rows.length - shown.length)})</button>`}
      </section>`}
    ${!shown.length && html`<section class="iv-card iv-empty"><h2>لا صنف يطابق</h2><p>غيّر البحث أو المورد.</p></section>`}`;
}

/* ───────────── صنف واحد ───────────── */

function flowOf(app, codeText) {
  const s = app.state.move, only = { item: [codeText] };
  if (s.color) only.color = [s.color];
  if (s.size) only.size = [s.size];
  const result = app.report({ rows: ["place"], values: ["sold", "got"], only }, viewOf(s.days));
  return result ? new Map(result.rows.map(row => [row.ids[0], { sold: row.v[0] || 0, got: row.v[1] || 0 }])) : null;
}

const pick = (action, label, all, values, chosen) => values.length > 1 && html`
  <label class="ivd-pick"><small>${label}</small><select data-in="${action}" aria-label="${label}"><option value="">${all}</option>${values.map(value => html`<option value="${value}"${value === chosen && html` selected`} data-notr>${value || "—"}</option>`)}</select></label>`;

/** سطر فرع: الاسم ثم استلم وباع وعنده الآن. الضغط يفتح تحته جدول ألوانه ومقاساته، وضغطة ثانية تطويه */
function branchRow(app, p, move, loading, second) {
  const { model, desk } = app, raw = model.places[p.place].raw, tone = p.on <= 0 ? "bad" : p.on < desk.lim ? "warn" : "", open = app.state.move.open.indexOf(raw) >= 0;
  return html`
    <button class="ivd-brow ${tone}" data-do="move.place" data-arg="${raw}" aria-expanded="${open}" data-key="${p.place}">
      <span class="ivd-bname"><i class="ivd-plus">${icon(open ? "minus" : "plus")}</i><b>${name(model.places[p.place].name)}</b>${p.state === "none" ? html`<em>لم يصله</em>` : p.state === "idle" ? html`<em>لم يبع</em>` : ""}${p.coming > 0 && html`<em class="way">${icon("truck")}${comma(p.coming)} في الطريق</em>`}</span>
      <span>${loading ? loadingLine("34px", "14px") : comma(p.got)}</span>
      <span>${loading ? loadingLine("34px", "14px") : comma(p.sold)}</span>
      <strong>${comma(p.on)}</strong>
    </button>
    ${open && html`<div class="ivd-bopen${second ? " second" : ""}" data-key="${"t" + p.place}"><h4>${name(model.places[p.place].name)} <small>ألوانه ومقاساته</small></h4><div class="ivd-matrix">${cross(app, move, p.place)}</div></div>`}`;
}

/** قائمة فروع بعرض الصفحة: الأول يميناً ثم الذي يليه يساراً. tone: bad لمن ليس عنده، good لمن عنده */
const branchList = (app, tone, title, rows, move, loading) => rows.length > 0 && html`
  <div class="iv-card ivd-blist ${tone}">
    <h3><i></i>${title}<small>${branchesText(rows.length)}</small></h3>
    <div class="ivd-brows${rows.length === 1 ? " one" : ""}"><div class="ivd-bhead" aria-hidden="true">${HEADS}</div>${rows.length > 1 && html`<div class="ivd-bhead side" aria-hidden="true">${HEADS}</div>`}${rows.map((p, i) => branchRow(app, p, move, loading, i % 2 === 1))}</div>
  </div>`;

/** جدول الألوان × المقاسات لفرع: لكل لون سطر الفرع، وتحته سطر المستودع */
function cross(app, move, place) {
  const { desk } = app, sizes = move.allSizes.filter(size => move.colors.some(c => c.sizes.some(x => x.size === size)));
  return html`<table>
    <thead><tr><th colspan="2">اللون</th>${sizes.map(size => html`<th data-notr>${size || "—"}</th>`)}<th>المجموع</th></tr></thead>
    <tbody>${move.colors.map(color => { const by = new Map(color.sizes.map(x => [x.size, x])); let sum = 0, whSum = 0; return html`
      <tr data-key="${color.color}"><th data-notr>${color.color || "بلا لون"}</th><td class="ivd-who"><b>الفرع</b><small>المستودع</small></td>
      ${sizes.map(size => { const x = by.get(size); if (!x) return html`<td class="void"></td>`;
        const on = x.cells.get(place) || 0; sum += on; whSum += x.wh;
        return html`<td class="${on <= 0 ? "bad" : on < desk.lim ? "warn" : ""}"><b>${comma(on)}</b><small class="${x.wh > 0 ? "iv-good" : ""}">${comma(x.wh)}</small></td>` })}
      <td class="sum"><b>${comma(sum)}</b><small>${comma(whSum)}</small></td></tr>` })}</tbody>
  </table>`;
}

function itemView(app, code) {
  const { model, desk, state } = app, s = state.move, codeText = model.codes.list[code], flow = flowOf(app, codeText), move = movementOf(model, desk, code, { color: s.color, size: s.size }, flow || new Map());
  const whId = model.warehouseId, branches = move.places.filter(p => p.place !== whId), bySold = (a, b) => b.sold - a.sold || b.got - a.got || b.on - a.on;
  const no = branches.filter(p => p.on <= 0).sort((a, b) => ORDER[a.state] - ORDER[b.state] || bySold(a, b)), has = branches.filter(p => p.on > 0).sort(bySold);
  const period = periodName(s.days);
  const number = value => flow ? comma(value) : loadingLine("60px", "24px");
  return html`
    <button class="iv-link ivd-back" data-do="move.all">${arrow("back")} رجوع</button>
    <section class="ivd-item">
      ${photo(app, code)}
      <div><small data-notr>${vendorName(model, model.vendorOf(code))}${(s.color || s.size) && html` · ${[s.color, s.size].filter(Boolean).join(" · ")}`}</small>
        <h1><bdi data-notr>${codeText}</bdi> ${name(model.nameOf(code))}</h1>
        <p>${move.wh > 0 ? html`في مستودعك <b>${comma(move.wh)}</b> قطعة` : html`<b class="iv-bad">نفد من مستودعك</b>`}، وموجود في <b>${comma(move.holding)}</b> من ${branchesText(move.total)}${no.length ? html`، و<b class="iv-bad">ليس عند ${branchesText(no.length)}</b>` : "، ولا فرع ينقصه"}.</p>
      </div>
    </section>
    <div class="ivd-tools">
      ${pick("move.color", "اللون", "كل الألوان", move.allColors, s.color)}
      ${pick("move.size", "المقاس", "كل المقاسات", move.allSizes, s.size)}
      ${segment("move.days", PERIODS, s.days, "الفترة")}
    </div>
    <div class="iv-card ivd-sum">
      <div class="main"><small>مستودعي الآن</small><strong>${comma(move.wh)}</strong></div>
      <div><small>استلمته الفروع</small><strong>${number(move.got)}</strong></div>
      <div><small>باعته الفروع</small><strong>${number(move.sold)}</strong></div>
      <div><small>عند الفروع الآن</small><strong>${comma(move.br)}</strong>${move.coming > 0 && html`<em>${comma(move.coming)} في الطريق</em>`}</div>
    </div>
    <section class="ivd-block">
      <p class="ivd-bnote">استلم وباع في ${period} · اضغط ＋ بجانب الفرع لترى ألوانه ومقاساته تحته.</p>
      <div class="ivd-bcols">
        ${branchList(app, "bad", "ليس عنده", no, move, !flow)}
        ${branchList(app, "good", "عنده", has, move, !flow)}
      </div>
    </section>`;
}

export function view(app) {
  const { model, state } = app, code = state.move.code ? model.codes.find(state.move.code) : -1;
  if (state.move.code && !(code >= 0)) return html`<button class="iv-link ivd-back" data-do="move.all">${arrow("back")} رجوع</button><section class="iv-card iv-empty"><h2>لا صنف بهذا الكود</h2><p><bdi data-notr>${state.move.code}</bdi> ليس في بيانات المخزون.</p></section>`;
  return code >= 0 ? itemView(app, code) : fold(state.move.q).trim() ? listView(app) : branchesView(app);
}

export const actions = {
  all(app) { app.back() },
  /** صنف من قائمة فرع: صفحته، وهذا الفرع مفتوح فيها، وبنفس الفترة */
  item(app, arg) { const cut = arg.indexOf("|"), code = arg.slice(0, cut); app.openItem(code, { move: Object.assign(start(code), { open: [arg.slice(cut + 1)], days: app.state.move.days }) }) },
  items(app, raw) { const { items } = app.state.move; items[raw] = (items[raw] || ITEMS) + ITEMS; app.redraw() },
  days(app, id) { app.state.move.days = id; app.redraw() },
  more(app) { app.state.move.shown += PAGE; app.redraw() },
  color(app, value) { app.state.move.color = value; app.redraw() },
  size(app, value) { app.state.move.size = value; app.redraw() },
  place(app, raw) { const s = app.state.move; s.open = s.open.indexOf(raw) >= 0 ? s.open.filter(x => x !== raw) : s.open.concat(raw); app.redraw() }
};

export const inputs = {
  color(app, value) { app.state.move.color = value; app.redraw() },
  size(app, value) { app.state.move.size = value; app.redraw() },
  q(app, value) { Object.assign(app.state.move, { q: value, shown: PAGE }); app.redraw() },
  vendor(app, value) { Object.assign(app.state.move, { vendor: value, shown: PAGE }); app.redraw() }
};

export const start = code => ({ code: code || "", color: "", size: "", open: [], show: "", days: "90", q: "", vendor: "", items: {}, shown: PAGE });
