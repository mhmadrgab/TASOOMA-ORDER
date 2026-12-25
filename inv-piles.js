/*
  inv-piles.js — تكدّس المستودع: كميات كل مورد في المستودع، وأصنافه من الأكبر كمية، وأمام كل صنف أي الفروع عنده وأيها لا.

  بدل البحث فرعاً فرعاً: نقطة لكل فرع (خضراء عنده، حمراء ليس عنده)، وجملة تقول كم فرعاً ينقصه. الضغط على الصنف يفتح حركته كاملة.
  الأرقام من inv-desk.js (codeRows وvendorPiles) على رصيد اللقطة الحالية.
*/

import { comma, countWord } from "./inv-report.js";
import { codeRows, deskIndex, vendorPiles } from "./inv-desk.js";
import { html, icon, name } from "./inv-ui.js";
import { codeButton, meter, photo, segment, stat } from "./inv-parts.js";

const PAGE = 40, ONLY = [["", "كل الأصناف"], ["idle", "لم يصل كل الفروع"], ["still", "بلا بيع في 30 يوماً"]];
const itemsText = n => countWord(n, "صنف واحد", "صنفان", "أصناف", "صنفاً");
const branchesText = n => countWord(n, "فرع واحد", "فرعين", "فروع", "فرعاً");
const fold = text => String(text || "").toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
const vendorName = (model, id) => model.vendors.list[id] || "بلا مورد";

/** أصناف المستودع بعد المورد والفلتر والبحث، الأكبر كمية أولاً */
function rowsOf(app) {
  const { model, desk, state } = app, s = state.piles, words = fold(s.q).split(/\s+/).filter(Boolean);
  return codeRows(model, desk).filter(row => {
    if (row.wh <= 0 || row.hidden) return false;
    if (s.vendor !== "" && vendorName(model, row.vendor) !== s.vendor) return false;
    if (s.only === "idle" && !row.missing.length) return false;
    if (s.only === "still" && row.sold30 > 0) return false;
    if (!words.length) return true;
    const text = fold(model.codes.list[row.code] + " " + model.nameOf(row.code));
    return words.every(word => text.indexOf(word) >= 0);
  }).sort((a, b) => b.wh - a.wh);
}

/** نقطة لكل فرع عامل بترتيب ثابت: عنده أو ليس عنده */
function dots(app, row, live, index) {
  const { model } = app, base = row.code * index.width;
  return html`<span class="ivd-dots" role="img" aria-label="${"موجود في " + row.has + " من " + live.length}">${live.map(place => { const on = index.cOn[base + place]; return html`<i class="${on > 0 ? "has" : "no"}" data-tip="${model.places[place].name + "\n" + (on > 0 ? comma(on) + " قطعة" : "ليس عنده")}"></i>` })}</span>`;
}

function vendorList(app, vendors, total) {
  const { model, state } = app, chosen = state.piles.vendor, top = vendors.length ? vendors[0].wh : 1;
  return html`
    <aside class="ivd-side" aria-label="الموردون">
      <select class="ivd-side-pick" data-in="piles.vendor" aria-label="المورد"><option value="">كل الموردين (${comma(total)})</option>${vendors.map(v => html`<option value="${vendorName(model, v.vendor)}"${vendorName(model, v.vendor) === chosen && html` selected`} data-notr>${vendorName(model, v.vendor)} (${comma(v.wh)})</option>`)}</select>
      <ul>
        <li><button data-do="piles.vendor" data-arg="" aria-current="${chosen === ""}"><span>كل الموردين</span><b>${comma(total)}</b></button></li>
        ${vendors.map(v => html`<li data-key="${v.vendor}"><button data-do="piles.vendor" data-arg="${vendorName(model, v.vendor)}" aria-current="${vendorName(model, v.vendor) === chosen}"><span>${name(vendorName(model, v.vendor))}</span><b>${comma(v.wh)}</b><i style="width:${(v.wh / top * 100).toFixed(1)}%"></i></button></li>`)}
      </ul>
    </aside>`;
}

export function view(app) {
  const { model, desk, state } = app, s = state.piles, vendors = vendorPiles(model, desk), total = vendors.reduce((n, v) => n + v.wh, 0), index = deskIndex(model, desk), live = index.live.slice().sort((a, b) => model.places[a].raw < model.places[b].raw ? -1 : 1);
  const rows = rowsOf(app), shown = rows.slice(0, s.shown), pieces = rows.reduce((n, row) => n + row.wh, 0), idle = rows.filter(row => row.missing.length * 2 >= live.length), top = rows.length ? rows[0].wh : 1;
  return html`
    <div class="ivd-split">
      ${vendorList(app, vendors, total)}
      <div class="ivd-main">
        <section class="ivd-title">
          <h1>${s.vendor ? name(s.vendor) : "المستودع"}: <b class="calm">${comma(pieces)}</b> قطعة في ${itemsText(rows.length)}</h1>
          <p>الأكبر كمية أولاً. كل نقطة فرع: الخضراء عنده من الصنف، والحمراء ليس عنده. اضغط على الصنف لترى حركته في كل فرع.</p>
        </section>
        <div class="ivd-stats">
          ${stat("في المستودع", comma(pieces), s.vendor ? (total > 0 ? (pieces / total * 100).toFixed(1) + "% من رصيد المستودع" : "") : itemsText(rows.length))}
          ${stat("نصف الفروع أو أكثر ليس عنده", comma(idle.length), idle.length ? comma(idle.reduce((n, row) => n + row.wh, 0)) + " قطعة تنتظر التوزيع" : "كل الأصناف موزّعة", idle.length ? "warn" : "good")}
          ${stat("بلا بيع في 30 يوماً", comma(rows.filter(row => row.sold30 <= 0).length), "أصناف في المستودع لم يبعها أي فرع", "")}
        </div>
        <div class="ivd-tools">
          <label class="ivd-search">${icon("search")}<input type="search" data-in="piles.q" value="${s.q}" placeholder="كود أو اسم" aria-label="ابحث في أصناف المستودع" maxlength="60"></label>
          ${segment("piles.only", ONLY, s.only, "ما يُعرض")}
        </div>
        ${shown.length > 0 && html`
          <section class="iv-card ivd-pile-list">
            <div class="ivd-pile names"><span>الصنف</span><span>في المستودع</span><span>عند الفروع</span><span>بيع 30 يوماً</span><span>الفروع (${comma(live.length)})</span></div>
            ${shown.map(row => html`
              <div class="ivd-pile" data-key="${row.code}">
                <span class="ivd-pile-what">${photo(app, row.code)}${codeButton(app, row.code, !s.vendor && vendorName(model, row.vendor))}</span>
                <span class="ivd-val">${meter(row.wh / top)}<b>${comma(row.wh)}</b></span>
                <span data-label="عند الفروع">${comma(row.br)}</span>
                <span data-label="بيع 30 يوماً" class="${row.sold30 > 0 ? "" : "iv-mut"}">${row.sold30 > 0 ? comma(row.sold30) : "لا بيع"}</span>
                <span class="ivd-where">${dots(app, row, live, index)}<small>${row.missing.length ? html`<b class="iv-bad">ليس عند ${branchesText(row.missing.length)}</b>` : html`<b class="iv-good">عند كل الفروع</b>`}</small></span>
              </div>`)}
            ${rows.length > shown.length && html`<button class="iv-link ivd-more" data-do="piles.more">عرض ${comma(Math.min(PAGE, rows.length - shown.length))} أخرى (بقي ${comma(rows.length - shown.length)})</button>`}
          </section>`}
        ${!shown.length && html`<section class="iv-card iv-empty"><h2>لا صنف يطابق</h2><p>غيّر البحث أو المورد أو ما يُعرض.</p></section>`}
      </div>
    </div>`;
}

export const actions = {
  vendor(app, value) { Object.assign(app.state.piles, { vendor: value, shown: PAGE }); app.redraw(); window.scrollTo(0, 0) },
  only(app, value) { Object.assign(app.state.piles, { only: value, shown: PAGE }); app.redraw() },
  more(app) { app.state.piles.shown += PAGE; app.redraw() }
};

export const inputs = {
  vendor(app, value) { actions.vendor(app, value) },
  q(app, value) { Object.assign(app.state.piles, { q: value, shown: PAGE }); app.redraw() }
};

export const start = () => ({ vendor: "", only: "", q: "", shown: PAGE });
