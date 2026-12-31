/*
  inv-pivot-grid.js — جدول التقرير: يرسم السطور الظاهرة فقط مهما كان عددها. ＋ يفتح السطر، ورأس العمود يرتّب، والرقم يفتح تفاصيله.

    gridView(app, table, pivot, lay)     الجدول كله
    afterDraw(app)                       بعد رسم الصفحة: مكان التمرير يعود كما كان
    attach(app)                          مستمع التمرير، وترجع دالة تلغيه
    plainTable(app, pivot, lay, most)    الجدول نفسه للطباعة
*/

import { canSplit, FIELDS, labelOf, MEASURES } from "./inv-query.js";
import { cellText, changeText, compareShort, countWord } from "./inv-report.js";
import { baseOf, MODES, modeOf, unitOf } from "./inv-pivot.js";
import { arrow, draw, html, icon } from "./inv-ui.js";
import { itemTitle, photo } from "./inv-parts.js";

const ROW = 46, SPARE = 8, SAMPLE = 400;             // SPARE: سطور تُرسم فوق ما يظهر وتحته
const small = () => window.innerWidth <= 640;

/* ───────────── النصوص ───────────── */

/** اسم الرقم كاملاً: «المباع»، «المباع، التغيّر» */
export const tokenName = token => MODES[modeOf(token)].short ? MEASURES[baseOf(token)].short + "، " + MODES[modeOf(token)].short : MEASURES[baseOf(token)].short;
/** الريال والأيام تُكتب مرة في رأس العمود، لا بجانب كل رقم */
const unitNote = token => { const m = MEASURES[baseOf(token)], unit = unitOf(token); return unit === "days" ? "يوماً" : unit === "sar" && !/ريال/.test(m.short) ? "ريال" : "" };

/** رأس العمود: النسبة من الإجمالي «الحصة»، والتغيّر تحته ما يُقارن به */
function headText(pivot, token) {
  const mode = modeOf(token), first = baseOf(pivot.spec.values[0]) === baseOf(token);
  if (mode === "all" && first) return { label: "الحصة", note: "" };
  if (MODES[mode].compared && mode !== "was" && first) return { label: mode === "diff" ? "الفرق" : "التغيّر", note: pivot.past ? compareShort(pivot.query.compare) : "" };
  return { label: tokenName(token), note: unitNote(token) };
}

export function valueText(token, value) {
  if (value === undefined) return "";
  const { signed } = MODES[modeOf(token)], unit = unitOf(token);
  if (signed && value !== null && isFinite(value)) return unit === "pct" ? changeText(value) : (value > 0 ? "\u200e+" : "") + cellText(value, unit);
  return cellText(value, unit);
}

const isWord = field => FIELDS[field].time || FIELDS[field].said || field === "cover";      // كلمات تُترجم، لا أسماء من البيانات
export const fieldValue = (app, field, id) => isWord(field) ? labelOf(app.model, field, id) : html`<span data-notr>${labelOf(app.model, field, id)}</span>`;
/** اسم السطر الكامل نصاً: «الملقا · 41007 فروة» */
export const lineText = (app, pivot, line) => line.kind === "total" ? "الإجمالي" : line.kind === "rest" ? restText(line) : line.ids.map((id, i) => labelOf(app.model, pivot.spec.rows[i], id) + (pivot.spec.rows[i] === "item" ? " " + app.model.nameOf(id) : "")).join(" · ");
export const colText = (app, pivot, col) => col.c ? col.ids.map((id, i) => labelOf(app.model, pivot.spec.cols[i], id)).join(" · ") : "";
export const restText = line => "الباقي (" + countWord(line.n, "سطر واحد", "سطران", "سطور", "سطراً") + ")";

/** للرقم سجلات وراءه تُعرض؟ */
export const canDetail = (pivot, line, column, value) => !!value && value !== Infinity && line.kind !== "rest" && !(line.kind === "total" && pivot.kept && pivot.spec.flat) && ["place", "item", "day", "slip"].some(f => canSplit(baseOf(column.token), f));

/* ───────────── المقاسات ───────────── */

const NAMES = { item: 260, slip: 130, place: 150, vendor: 170 };
function widthsOf(app, pivot, lay) {
  const { spec } = pivot, tiny = small(), names = spec.flat ? spec.rows.map(f => tiny ? (f === "item" ? 160 : 108) : NAMES[f] || 130) : [tiny ? 158 : spec.rows.indexOf("item") >= 0 ? 340 : 240];
  const sample = lay.lines.slice(0, 30).concat(lay.total);
  const columns = lay.columns.map((column, j) => {
    const longest = Math.max(...sample.map(line => valueText(column.token, pivot.value(line, column)).length));
    return !tiny && !spec.cols.length && !j ? 230 : Math.round(Math.min(170, Math.max(tiny ? 76 : spec.cols.length ? 84 : 112, longest * 8.4 + 30)));
  });
  return { names, columns, sum: names.concat(columns).reduce((a, b) => a + b, 0) };
}

/** أكبر رقم في كل عمود لكل مستوى، لطول الشريط ودرجة اللون. أول 400 سطر من كل مستوى تكفي: الأكبر أولها غالباً */
function scaleOf(pivot, lay) {
  const across = pivot.spec.cols.length > 0, most = new Map(), seen = {};
  for (const line of lay.lines) {
    if (line.kind !== "row") continue;
    seen[line.d] = (seen[line.d] || 0) + 1;
    if (seen[line.d] > SAMPLE) continue;
    lay.columns.forEach((column, j) => {
      if (across ? !column.col.c : j) return;
      const key = line.d + column.token, value = pivot.value(line, column);
      if (value > (most.get(key) || 0) && value !== Infinity) most.set(key, value);
    });
  }
  return { most, across };
}

/* ───────────── الرأس ───────────── */

const sortOf = (spec, column) => { const { sort } = spec, path = column.col.path || ""; return sort ? sort.by === column.i && (sort.col || "") === path ? (sort.down ? "descending" : "ascending") : "none" : !column.i && !path && !!spec.rows.length && !FIELDS[spec.rows[0]].time ? "descending" : "none" };

function headRows(app, pivot, lay, plain) {
  const { spec } = pivot, many = spec.values.length > 1, across = spec.cols.length > 0, names = spec.flat ? spec.rows.map(f => FIELDS[f].name) : [spec.rows.map(f => FIELDS[f].name).join(" ثم ")];
  const corner = names.map((text, i) => html`<th class="${i ? "ivp-field" : "ivp-name"}"${across && many && html` rowspan="2"`}>${text}</th>`);
  const value = (column, j, label, note) => { const how = sortOf(spec, column), body = html`<span>${label}${note && html`<small>${note}</small>`}</span>`; return plain ? html`<th class="n">${body}</th>` : html`<th class="n" aria-sort="${how}"><button data-do="pivot.sort" data-arg="${j}">${body}${how !== "none" && icon(how === "descending" ? "down" : "up")}</button></th>` };
  const own = (column, j) => { const { label, note } = headText(pivot, column.token); return value(column, j, label, note) };
  if (!across) return html`<tr>${corner}${lay.columns.map(own)}</tr>`;
  const title = col => col.c ? fieldValue(app, spec.cols[col.c - 1], col.ids[col.c - 1]) : "الإجمالي";
  if (!many) return html`<tr>${corner}${lay.columns.map((column, j) => value(column, j, title(column.col), ""))}</tr>`;
  const groups = [];
  lay.columns.forEach(column => { const last = groups[groups.length - 1]; if (last && last.col === column.col) last.n++; else groups.push({ col: column.col, n: 1 }) });
  return html`<tr>${corner}${groups.map(g => html`<th class="ivp-group" colspan="${g.n}">${title(g.col)}</th>`)}</tr><tr class="second">${lay.columns.map(own)}</tr>`;
}

/* ───────────── السطور ───────────── */

function nameCells(app, pivot, line, i, plain) {
  const { spec } = pivot, { model } = app;
  if (line.kind !== "row") return html`<th class="ivp-name" scope="row" colspan="${spec.flat ? spec.rows.length : 1}"><span class="ivp-line">${line.kind === "rest" ? restText(line) : "الإجمالي"}</span></th>`;
  const text = (field, id) => field === "item" ? plain ? html`<span data-notr>${model.codes.list[id]} ${model.nameOf(id)}</span>` : html`${photo(app, id)}${itemTitle(app, id)}` : field === "size" && !spec.flat && !/^مقاس/.test(labelOf(model, field, id)) ? html`<span>مقاس ${fieldValue(app, field, id)}</span>` : fieldValue(app, field, id);
  const opens = (field, id, body, extra) => field === "item" && !plain ? html`<button class="ivp-line" data-do="pivot.openItem" data-arg="${id}">${extra}<span class="ivp-label">${body}</span>${arrow("next")}</button>` : html`<span class="ivp-line">${extra}<span class="ivp-label">${body}</span></span>`;
  if (spec.flat) return line.ids.map((id, k) => html`<${k ? "td" : "th"} class="${k ? "ivp-text" : "ivp-name"}">${opens(spec.rows[k], id, text(spec.rows[k], id), "")}</${k ? "td" : "th"}>`);
  const field = spec.rows[line.d - 1], id = line.ids[line.d - 1], can = pivot.canOpen(line), body = text(field, id);
  return html`<th class="ivp-name" scope="row" style="--d:${line.d - 1}">${can && !plain ? html`<button class="ivp-line" data-do="pivot.toggle" data-arg="${i}" aria-expanded="${!!line.open}"><i class="ivd-plus">${icon(line.open ? "minus" : "plus")}</i><span class="ivp-label">${body}</span></button>` : opens(field, id, body, pivot.depth > 1 && !can && html`<i class="ivp-dot"></i>`)}</th>`;
}

function numbers(pivot, lay, line, r, scale, plain) {
  return lay.columns.map((column, c) => {
    const value = pivot.value(line, column), text = valueText(column.token, value), signed = MODES[modeOf(column.token)].signed && value, most = scale && line.kind === "row" && value > 0 && value !== Infinity ? scale.most.get(line.d + column.token) : 0, share = most ? Math.min(1, value / most) : 0;
    const cls = ["n", value === null || value === 0 || value === undefined ? "nil" : signed ? value < 0 ? "less" : "gain" : "", !c || (pivot.spec.cols.length && !column.col.c) ? "main" : ""].filter(Boolean).join(" ");
    if (plain) return html`<td class="${cls}">${text}</td>`;
    const bar = !pivot.spec.cols.length && !c && line.kind === "row" && !small() && html`<i class="ivp-bar"><i style="width:${(share * 100).toFixed(1)}%"></i></i>`, heat = scale && scale.across && column.col.c > 0 && share > 0 && html`<i class="ivp-heat" style="opacity:${(Math.sqrt(share) * 0.3).toFixed(3)}"></i>`;
    return html`<td class="${cls}" data-c="${c}">${heat}${canDetail(pivot, line, column, value) ? html`<button data-do="pivot.detail" data-arg="${r}|${c}">${text}</button>` : html`<span>${text}</span>`}${bar}</td>`;
  });
}

const rowOf = (app, pivot, lay, i, scale, plain) => { const line = lay.lines[i]; return html`<tr class="d${line.d}${line.kind === "rest" ? " rest" : ""}${line.open ? " open" : ""}"${!plain && html` data-key="${line.kind === "rest" ? "rest" : pivot.path(line)}" data-r="${i}"`}>${nameCells(app, pivot, line, i, plain)}${numbers(pivot, lay, line, i, scale, plain)}</tr>` };

/** أعلى ارتفاع للجدول: يملأ الشاشة حين تُمرَّر الصفحة إليه، والقصير بطوله */
const heightNow = () => Math.max(420, window.innerHeight - 130);

/** ما يُرسم من السطور لمكان التمرير الحالي */
function span(table, count) {
  const rows = Math.ceil(heightNow() / ROW), from = Math.max(0, Math.min(Math.floor((table.top || 0) / ROW) - SPARE, count - rows - SPARE));
  return [from, Math.min(count, from + rows + SPARE * 2)];
}

function bodyView(app, table, pivot, lay) {
  const [from, to] = span(table, lay.lines.length), wide = lay.columns.length + (pivot.spec.flat ? pivot.spec.rows.length : 1), gap = (key, n) => n > 0 && html`<tr class="ivp-gap" data-key="${key}" style="height:${n * ROW}px"><td colspan="${wide}"></td></tr>`;
  table.drawn = [from, to];
  return html`${gap("above", from)}${lay.lines.slice(from, to).map((line, i) => rowOf(app, pivot, lay, from + i, table.scale))}${gap("below", lay.lines.length - to)}`;
}

export function gridView(app, table, pivot, lay) {
  const { spec } = pivot, wide = widthsOf(app, pivot, lay);
  table.scale = scaleOf(pivot, lay);
  return html`
    <div class="ivp-grid" style="max-height:${heightNow()}px">
      <table class="${spec.flat ? "flat" : "tree"}" style="min-width:${wide.sum}px">
        <colgroup>${wide.names.concat(wide.columns).map(w => html`<col style="width:${w}px">`)}</colgroup>
        <thead>${headRows(app, pivot, lay)}</thead>
        <tbody>${bodyView(app, table, pivot, lay)}</tbody>
        <tfoot><tr data-r="${lay.lines.length}">${nameCells(app, pivot, lay.total)}${numbers(pivot, lay, lay.total, lay.lines.length)}</tr></tfoot>
      </table>
    </div>`;
}

/** نفس الجدول للطباعة: بلا أزرار ولا ألوان */
export function plainTable(app, pivot, lay, most) {
  const cut = Object.assign({}, lay, { columns: lay.columns.slice(0, most.columns) });
  return html`<table class="iv-table ivp-paper"><thead>${headRows(app, pivot, cut, true)}</thead><tbody>${lay.lines.slice(0, most.rows).map((line, i) => rowOf(app, pivot, cut, i, null, true))}</tbody><tfoot><tr>${nameCells(app, pivot, lay.total, 0, true)}${numbers(pivot, cut, lay.total, 0, null, true)}</tr></tfoot></table>`;
}

/* ───────────── التمرير ───────────── */

export function afterDraw(app) {
  const grid = app.root && app.root.querySelector(".ivp-grid"), { table } = app;
  if (grid && Math.abs(grid.scrollTop - table.top) > 1) grid.scrollTop = table.top;
}

function onScroll(app, grid) {
  const { table } = app, now = table && app.pivot();
  if (!now) return;
  table.top = grid.scrollTop;
  const first = Math.floor(table.top / ROW), last = first + Math.ceil(grid.clientHeight / ROW), [from, to] = table.drawn || [0, 0];
  if ((first < from + 2 && from > 0) || (last > to - 2 && to < now.lay.lines.length)) draw(grid.querySelector("tbody"), bodyView(app, table, now.pivot, now.lay));
}

export function attach(app) {
  const listen = e => { if (e.target && e.target.classList && e.target.classList.contains("ivp-grid")) onScroll(app, e.target) }, options = { capture: true, passive: true };
  document.addEventListener("scroll", listen, options);
  return () => document.removeEventListener("scroll", listen, options);
}
