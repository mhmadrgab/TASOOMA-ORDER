/*
  inv-move.js — حركة الأصناف: أين الصنف، ومن استلمه بالتحويل، ومن باعه، وكم بقي عنده، وكم في المستودع، ومن ليس عنده.

  بلا صنف مختار: كل الأصناف في جدول واحد بنقطة لكل فرع. بصنف مختار: شريط أرقام واحد ثم قائمتان (ليس عنده · عنده) بأعمدة استلم وباع وعنده الآن،
  وتحتها الألوان والمقاسات في المستودع (أو في فرع يُختار) مقابل المستودع.
  «استلم» و«باع» للفترة المختارة من محرك التقارير (التحويلات والمبيعات يوماً بيوم)، و«عنده» من لقطة الرصيد. الحال من inv-desk.js.
*/

import { comma, countWord } from "./inv-report.js";
import { codeRows, deskIndex, movementOf } from "./inv-desk.js";
import { arrow, html, icon, loadingLine, name } from "./inv-ui.js";
import { codeButton, heading, photo, segment } from "./inv-parts.js";

const PAGE = 40, PERIODS = [["30", "30 يوماً"], ["90", "90 يوماً"], ["y", "هذه السنة"]], ONLY = [["", "كل الأصناف"], ["gap", "ليس عند كل الفروع"], ["out", "نفد من المستودع"]];
const ORDER = { out: 0, none: 1, low: 2, idle: 3, ok: 4 };
const branchesText = n => countWord(n, "فرع واحد", "فرعين", "فروع", "فرعاً");
const itemsText = n => countWord(n, "صنف واحد", "صنفان", "أصناف", "صنفاً");
const fold = text => String(text || "").toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
const periodOf = id => id === "y" ? { unit: "year", back: 0 } : { days: +id }, periodName = id => PERIODS.find(p => p[0] === id)[1];
const viewOf = id => ({ period: periodOf(id), compare: "", filters: {} });
const vendorName = (model, id) => model.vendors.list[id] || "بلا مورد";

/* ───────────── كل الأصناف ───────────── */

function listView(app) {
  const { model, desk, state } = app, s = state.move, index = deskIndex(model, desk), live = index.live.slice().sort((a, b) => model.places[a].raw < model.places[b].raw ? -1 : 1), words = fold(s.q).split(/\s+/).filter(Boolean);
  const flow = app.report({ rows: ["item"], values: ["got", "sold"], branches: true }, viewOf(s.days)), moved = new Map(flow ? flow.rows.map(row => [row.ids[0], row.v]) : []);
  const all = codeRows(model, desk).filter(row => !row.hidden), vendors = Array.from(new Set(all.map(row => vendorName(model, row.vendor)))).sort((a, b) => a.localeCompare(b, "ar"));
  const rows = all.filter(row => {
    if (s.vendor && vendorName(model, row.vendor) !== s.vendor) return false;
    if (s.only === "gap" && !row.missing.length) return false;
    if (s.only === "out" && row.wh > 0) return false;
    if (!words.length) return true;
    const text = fold(model.codes.list[row.code] + " " + model.nameOf(row.code));
    return words.every(word => text.indexOf(word) >= 0);
  }).sort((a, b) => ((moved.get(b.code) || [0, 0])[1] || 0) - ((moved.get(a.code) || [0, 0])[1] || 0) || b.sold30 - a.sold30 || b.wh - a.wh), shown = rows.slice(0, s.shown);
  const number = (row, i) => !flow ? loadingLine("40px", "16px") : comma((moved.get(row.code) || [0, 0])[i] || 0);
  return html`
    <section class="ivd-title">
      <h1>حركة الأصناف: ${itemsText(rows.length)}</h1>
      <p>اكتب كوداً أو اسماً، أو اضغط على أي صنف، لترى من استلمه ومن باعه ومن ليس عنده. الأكثر بيعاً أولاً.</p>
    </section>
    <div class="ivd-tools">
      <label class="ivd-search big">${icon("search")}<input type="search" data-in="move.q" value="${s.q}" placeholder="ابحث بكود أو اسم الصنف" aria-label="ابحث عن صنف" maxlength="60" enterkeyhint="search"></label>
      ${vendors.length > 1 && html`<select data-in="move.vendor" aria-label="المورد"><option value="">كل الموردين</option>${vendors.map(v => html`<option value="${v}"${v === s.vendor && html` selected`} data-notr>${v}</option>`)}</select>`}
      ${segment("move.only", ONLY, s.only, "ما يُعرض")}
      ${segment("move.days", PERIODS, s.days, "الفترة")}
    </div>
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
    ${!shown.length && html`<section class="iv-card iv-empty"><h2>لا صنف يطابق</h2><p>غيّر البحث أو المورد أو ما يُعرض.</p></section>`}`;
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

/** سطر فرع: الاسم ثم استلم وباع وعنده الآن. الضغط يقارن ألوانه ومقاساته بالمستودع */
function branchRow(app, p, picked, loading) {
  const { model, desk } = app, raw = model.places[p.place].raw, tone = p.on <= 0 ? "bad" : p.on < desk.lim ? "warn" : "";
  return html`
    <button class="ivd-brow ${tone}" data-do="move.place" data-arg="${raw}" aria-pressed="${raw === picked}" data-key="${p.place}">
      <span class="ivd-bname"><b>${name(model.places[p.place].name)}</b>${p.state === "none" ? html`<em>لم يصله</em>` : p.state === "idle" ? html`<em>لم يبع</em>` : ""}${p.coming > 0 && html`<em class="way">${icon("truck")}${comma(p.coming)} في الطريق</em>`}</span>
      <span>${loading ? loadingLine("34px", "14px") : comma(p.got)}</span>
      <span>${loading ? loadingLine("34px", "14px") : comma(p.sold)}</span>
      <strong>${comma(p.on)}</strong>
    </button>`;
}

/** قائمة فروع بعنوانها ورؤوس أعمدتها. tone: bad لمن ليس عنده، good لمن عنده */
function branchList(app, tone, title, rows, empty, picked, loading) {
  return html`
    <div class="iv-card ivd-blist ${tone}">
      <h3><i></i>${title}<small>${branchesText(rows.length)}</small></h3>
      ${rows.length ? html`<div class="ivd-bhead" aria-hidden="true"><span>الفرع</span><span>استلم</span><span>باع</span><span>عنده الآن</span></div>${rows.map(p => branchRow(app, p, picked, loading))}` : html`<p class="iv-none">${empty}</p>`}
    </div>`;
}

/** الألوان × المقاسات: المستودع، أو فرع مختار مقابل المستودع */
function matrix(app, move, place) {
  const { model, desk } = app, sizes = move.allSizes.filter(size => move.colors.some(c => c.sizes.some(x => x.size === size))), whId = model.warehouseId;
  if (!move.colors.length) return "";
  return html`
    <section class="ivd-block">
      ${heading(place < 0 ? "الألوان والمقاسات في المستودع" : html`الألوان والمقاسات: ${name(model.places[place].name)} مقابل المستودع`, place < 0 ? "الرقم = رصيد المستودع، وتحته عدد الفروع التي عندها المقاس. اضغط على فرع أعلاه لتقارنه بالمستودع." : "الرقم الكبير = عند الفرع، والصغير = في المستودع.", place >= 0 && html`<button class="iv-link" data-do="move.place" data-arg="">المستودع وحده</button>`)}
      <div class="iv-card ivd-matrix"><table>
        <thead><tr><th>اللون</th>${sizes.map(size => html`<th data-notr>${size || "—"}</th>`)}<th>المجموع</th></tr></thead>
        <tbody>${move.colors.map(color => { const by = new Map(color.sizes.map(x => [x.size, x])); let sum = 0, whSum = 0; return html`
          <tr data-key="${color.color}"><th data-notr>${color.color || "بلا لون"}</th>
          ${sizes.map(size => { const x = by.get(size); if (!x) return html`<td class="void"></td>`;
            const on = place < 0 ? x.wh : x.cells.get(place) || 0, has = Array.from(x.cells).filter(([id, n]) => id !== whId && n > 0).length; sum += on; whSum += x.wh;
            return place < 0 ? html`<td class="${x.wh > 0 ? "" : "zero"}"><b>${comma(x.wh)}</b><small>${has ? branchesText(has) : "لا فرع"}</small></td>`
              : html`<td class="${on <= 0 ? "bad" : on < desk.lim ? "warn" : ""}"><b>${comma(on)}</b><small class="${x.wh > 0 ? "iv-good" : ""}">${comma(x.wh)}</small></td>` })}
          <td class="sum"><b>${comma(sum)}</b>${place >= 0 && html`<small>${comma(whSum)}</small>`}</td></tr>` })}</tbody>
      </table></div>
    </section>`;
}

function itemView(app, code) {
  const { model, desk, state } = app, s = state.move, codeText = model.codes.list[code], flow = flowOf(app, codeText), move = movementOf(model, desk, code, { color: s.color, size: s.size }, flow || new Map());
  const whId = model.warehouseId, branches = move.places.filter(p => p.place !== whId), bySold = (a, b) => b.sold - a.sold || b.got - a.got || b.on - a.on;
  const no = branches.filter(p => p.on <= 0).sort((a, b) => ORDER[a.state] - ORDER[b.state] || bySold(a, b)), has = branches.filter(p => p.on > 0).sort(bySold);
  const picked = branches.find(p => model.places[p.place].raw === s.place), period = periodName(s.days);
  const number = value => flow ? comma(value) : loadingLine("60px", "24px");
  return html`
    <button class="iv-link ivd-back" data-do="move.all">${arrow("back")} كل الأصناف</button>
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
      <p class="ivd-bnote">استلم وباع في ${period} · اضغط على فرع لتقارن ألوانه ومقاساته بالمستودع.</p>
      <div class="ivd-bcols">
        ${branchList(app, "bad", "ليس عنده", no, "كل الفروع عندها الصنف.", s.place, !flow)}
        ${branchList(app, "good", "عنده", has, "لا فرع عنده الصنف الآن.", s.place, !flow)}
      </div>
    </section>
    ${matrix(app, move, picked ? picked.place : -1)}`;
}

export function view(app) {
  const { model, state } = app, code = state.move.code ? model.codes.find(state.move.code) : -1;
  if (state.move.code && !(code >= 0)) return html`<button class="iv-link ivd-back" data-do="move.all">${arrow("back")} كل الأصناف</button><section class="iv-card iv-empty"><h2>لا صنف بهذا الكود</h2><p><bdi data-notr>${state.move.code}</bdi> ليس في بيانات المخزون.</p></section>`;
  return code >= 0 ? itemView(app, code) : listView(app);
}

export const actions = {
  all(app) { Object.assign(app.state.move, { code: "", color: "", size: "", place: "", show: "" }); app.trail = []; app.redraw(); window.scrollTo(0, 0) },
  days(app, id) { app.state.move.days = id; app.redraw() },
  only(app, id) { Object.assign(app.state.move, { only: id, shown: PAGE }); app.redraw() },
  more(app) { app.state.move.shown += PAGE; app.redraw() },
  color(app, value) { app.state.move.color = value; app.redraw() },
  size(app, value) { app.state.move.size = value; app.redraw() },
  place(app, raw) { app.state.move.place = app.state.move.place === raw ? "" : raw; app.redraw() }
};

export const inputs = {
  color(app, value) { app.state.move.color = value; app.redraw() },
  size(app, value) { app.state.move.size = value; app.redraw() },
  q(app, value) { Object.assign(app.state.move, { q: value, shown: PAGE }); app.redraw() },
  vendor(app, value) { Object.assign(app.state.move, { vendor: value, shown: PAGE }); app.redraw() }
};

export const start = code => ({ code: code || "", color: "", size: "", place: "", show: "", days: "90", q: "", vendor: "", only: "", shown: PAGE });
