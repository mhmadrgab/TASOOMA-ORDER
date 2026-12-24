/*
  inv-pivot-grid.js — شبكة الجدول المحوري: ترسم السطور الظاهرة فقط مهما كان عددها، وتحديد الخانات بالماوس والمفاتيح، والنسخ.

    gridView(app, table, pivot, lay)     الشبكة كلها
    afterDraw(app)                       بعد رسم الصفحة: الارتفاع ومكان التمرير
    attach(app)                          مستمعو الشبكة، وترجع دالة تلغيهم

  الخانة = رقم السطر في lay.lines ورقم العمود في lay.columns، وسطر الإجمالي بعد آخر سطر. التحديد في table.sel.
*/

import { FIELDS, labelOf, MEASURES } from "./inv-query.js";
import { cellText, changeText, countWord } from "./inv-report.js";
import { baseOf, MODES, modeOf, unitOf } from "./inv-pivot.js";
import { draw, html, icon, menuOpen, sheetOpen } from "./inv-ui.js";
import { itemTitle, photo } from "./inv-parts.js";

const ROW = 36, HEAD = 34, SPARE = 10, SAMPLE = 400;             // SPARE: سطور تُرسم فوق ما يظهر وتحته
const small = () => window.innerWidth <= 640;

/* ───────────── النصوص ───────────── */

/** اسم الرقم في رأس عموده: «المباع»، «المباع، التغيّر» */
export const tokenName = token => MODES[modeOf(token)].short ? MEASURES[baseOf(token)].short + "، " + MODES[modeOf(token)].short : MEASURES[baseOf(token)].short;
/** الريال والأيام تُكتب مرة في رأس العمود، لا بجانب كل رقم */
export const unitNote = token => { const m = MEASURES[baseOf(token)], unit = unitOf(token); return unit === "days" ? "يوم" : unit === "sar" && !/ريال/.test(m.short) ? "ريال" : "" };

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

/* ───────────── المقاسات ───────────── */

const NAMES = { item: 250, slip: 120, place: 140, vendor: 150 };
const nameWidth = (field, tree) => small() ? (field === "item" ? 170 : 138) : tree ? 280 : NAMES[field] || 124;

function widthsOf(app, pivot, lay) {
  const { spec } = pivot, names = spec.flat ? spec.rows.map(f => nameWidth(f)) : [Math.max(nameWidth(spec.rows[0], true), spec.rows.indexOf("item") >= 0 && !small() ? 310 : 0)];
  const one = spec.values.length === 1, sample = lay.lines.slice(0, 30).concat(lay.total);
  const columns = lay.columns.map(column => {
    const head = one && column.col.c ? labelOf(app.model, spec.cols[column.col.c - 1], column.col.ids[column.col.c - 1]) : tokenName(column.token) + " " + unitNote(column.token);
    const longest = Math.max(...sample.map(line => valueText(column.token, pivot.value(line, column)).length));
    return Math.round(Math.min(190, Math.max(66, longest * 7.7 + 24, head.length * 6.7 + 34)));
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
    lay.columns.forEach(column => {
      if (across && !column.col.c) return;
      const key = line.d + column.token, value = pivot.value(line, column);
      if (value > (most.get(key) || 0) && value !== Infinity) most.set(key, value);
    });
  }
  return { most, across };
}
const paints = token => !MODES[modeOf(token)].signed && ["rank", "run", "was"].indexOf(modeOf(token)) < 0 && ["days", "sar2", "dec"].indexOf(unitOf(token)) < 0;

function shade(scale, main, line, column, value) {
  if (line.kind !== "row" || !(value > 0) || value === Infinity || !paints(column.token)) return "";
  if (scale.across ? !column.col.c : column.i !== main) return "";
  const most = scale.most.get(line.d + column.token), share = most ? Math.min(1, value / most) : 0;
  return scale.across ? html` style="--heat:${Math.round(Math.sqrt(share) * 42)}%"` : html` style="--bar:${Math.round(share * 100)}%"`;
}

/* ───────────── الرأس ───────────── */

const sortIcon = (spec, i, path) => { const { sort } = spec, on = spec.rows.length > 0 && (sort ? sort.by === i && (sort.col || "") === path : !i && !path && !FIELDS[spec.rows[0]].time); return on ? icon(!sort || sort.down ? "down" : "up") : "" };
const ariaSort = (spec, i, path) => { const { sort } = spec; return sort && sort.by === i && (sort.col || "") === path ? sort.down ? "descending" : "ascending" : "none" };

function valueHead(spec, column, j, label, attrs) {
  const path = column.col.path || "";
  return html`<th class="n" aria-sort="${ariaSort(spec, column.i, path)}"${attrs}><span class="ivp-h"><button class="ivp-sort" data-do="pivot.sort" data-arg="${j}">${label}${sortIcon(spec, column.i, path)}</button><button class="ivp-more" data-do="pivot.valueMenu" data-arg="${j}" aria-label="خيارات العمود">${icon("dots")}</button></span></th>`;
}

function headRows(app, pivot, lay, plain) {
  const { spec } = pivot, tokens = spec.values, groups = [], top = row => plain ? "" : html` style="top:${row * HEAD}px"`;
  lay.columns.forEach((column, j) => { const last = groups[groups.length - 1]; if (last && last.col === column.col) last.list.push(j); else groups.push({ col: column.col, list: [j] }) });
  const deep = groups.some(g => g.col.c === 2), many = tokens.length > 1 || !spec.cols.length, height = (spec.cols.length ? deep ? 2 : 1 : 0) + (many ? 1 : 0);
  const names = spec.flat ? spec.rows : [spec.rows.map(f => FIELDS[f].name).join(" ← ")];
  const corner = names.map((x, i) => html`<th class="${i ? "ivp-field" : "ivp-name"}" rowspan="${height}"${top(0)}>${plain || i ? (spec.flat ? FIELDS[x].name : x) : html`<button class="ivp-corner" data-do="pivot.rowsMenu">${spec.flat ? FIELDS[x].name : x}${icon("down")}</button>`}</th>`);
  const value = (j, row) => { const { token } = lay.columns[j], note = unitNote(token), label = html`${tokenName(token)}${note && html` <small>${note}</small>`}`; return plain ? html`<th class="n">${label}</th>` : valueHead(spec, lay.columns[j], j, label, top(row)) };
  if (!spec.cols.length) return html`<tr>${corner}${lay.columns.map((column, j) => value(j, 0))}</tr>`;

  const label = col => fieldValue(app, spec.cols[col.c - 1], col.ids[col.c - 1]);
  const colHead = (g, text, span, tall, row) => plain ? html`<th class="ivp-group" colspan="${span}" rowspan="${tall}">${text}</th>`
    : !many && !g.wide ? valueHead(spec, lay.columns[g.list[0]], g.list[0], html`${text}`, html` rowspan="${tall}"${top(row)}`)
      : html`<th class="ivp-group" colspan="${span}" rowspan="${tall}"${top(row)}><span class="ivp-h">${g.col.canOpen && html`<button class="ivp-fold" data-do="pivot.foldCol" data-arg="${g.list[0]}" aria-expanded="${!!g.col.isOpen}" aria-label="فتح وطي">${icon(g.col.isOpen ? "minus" : "plus")}</button>`}<button class="ivp-sort" data-do="pivot.colMenu" data-arg="${g.list[0]}">${text}</button></span></th>`;
  const first = [], second = [];
  groups.forEach((g, i) => {
    if (!g.col.c) { first.push(colHead(g, tokens.length > 1 ? "الإجمالي" : html`الإجمالي`, g.list.length, deep ? 2 : 1, 0)); return }
    if (g.col.c === 2) return;
    const leaves = []; for (let k = i + 1; k < groups.length && groups[k].col.c === 2; k++) leaves.push(groups[k]);
    const span = g.list.length + leaves.reduce((n, x) => n + x.list.length, 0);
    first.push(leaves.length ? colHead(Object.assign({ wide: true }, g), label(g.col), span, 1, 0) : colHead(g.col.canOpen ? Object.assign({ wide: true }, g) : g, label(g.col), span, deep ? 2 : 1, 0));
    if (leaves.length) { second.push(colHead(g, html`المجموع`, g.list.length, 1, 1)); leaves.forEach(x => second.push(colHead(x, label(x.col), x.list.length, 1, 1))) }
  });
  return html`<tr>${corner}${first}</tr>${deep && html`<tr>${second}</tr>`}${many && html`<tr>${lay.columns.map((column, j) => value(j, deep ? 2 : 1))}</tr>`}`;
}

/* ───────────── السطور ───────────── */

function nameCells(app, pivot, line, i, plain) {
  const { spec } = pivot, { model } = app;
  if (line.kind !== "row") return html`<th class="ivp-name" scope="row" colspan="${spec.flat ? spec.rows.length : 1}">${line.kind === "rest" ? restText(line) : "الإجمالي"}</th>`;
  const text = (field, id) => field === "item" ? plain ? html`<span data-notr>${model.codes.list[id]} ${model.nameOf(id)}</span>` : html`${photo(app, id)}${itemTitle(app, id)}` : field === "size" && !spec.flat && !/^مقاس/.test(labelOf(model, field, id)) ? html`<span>مقاس ${fieldValue(app, field, id)}</span>` : fieldValue(app, field, id);
  const more = !plain && html`<button class="ivp-more" data-do="pivot.rowMenu" data-arg="${i}" aria-label="خيارات السطر">${icon("dots")}</button>`;
  if (spec.flat) return line.ids.map((id, k) => html`<${k ? "td" : "th"} class="${k ? "ivp-text" : "ivp-name"}"><span class="ivp-line">${text(spec.rows[k], id)}${!k && more}</span></${k ? "td" : "th"}>`);
  const field = spec.rows[line.d - 1], can = pivot.canOpen(line), body = html`${can ? html`<i class="ivp-box">${icon(line.open ? "minus" : "plus")}</i>` : pivot.depth > 1 && html`<i class="ivp-box none"></i>`}<span class="ivp-label">${text(field, line.ids[line.d - 1])}</span>`;
  return html`<th class="ivp-name" scope="row" style="--d:${line.d - 1}"${can && html` aria-expanded="${!!line.open}"`}><span class="ivp-line">${plain ? body : html`<button class="ivp-open" data-do="${can ? "pivot.toggle" : "pivot.rowMenu"}" data-arg="${i}">${body}</button>`}${more}</span></th>`;
}

function numbers(pivot, lay, line, r, ui, plain) {
  const { sel } = ui, box = sel && !plain ? frame(sel) : null, total = line.kind === "total";
  return lay.columns.map((column, c) => {
    const value = pivot.value(line, column), on = box && r >= box.top && r <= box.bottom && c >= box.left && c <= box.right, signed = MODES[modeOf(column.token)].signed && value;
    const mark = ["n", column.col.c || !pivot.spec.cols.length ? "" : "sum", value === null || value === 0 || value === undefined ? "nil" : signed ? value < 0 ? "less" : "gain" : "", on ? "sel" : "", on && r === sel.r && c === sel.c ? "at" : ""].filter(Boolean).join(" ");
    return html`<td class="${mark}"${!plain && html` data-c="${c}"`}${!plain && !total && shade(ui.scale, ui.main, line, column, value)}>${valueText(column.token, value)}</td>`;
  });
}

const rowOf = (app, pivot, lay, i, ui, plain) => { const line = lay.lines[i]; return html`<tr class="d${line.d}${line.kind === "rest" ? " rest" : ""}${line.open ? " open" : ""}"${!plain && html` data-key="${line.kind === "rest" ? "rest" : pivot.path(line)}" data-r="${i}"`}>${nameCells(app, pivot, line, i, plain)}${numbers(pivot, lay, line, i, ui, plain)}</tr>` };

/** ما يُرسم من السطور لمكان التمرير الحالي */
function span(table, count) {
  const rows = Math.ceil((table.height || 600) / ROW), from = Math.max(0, Math.min(Math.floor((table.top || 0) / ROW) - SPARE, count - rows - SPARE));
  return [from, Math.min(count, from + rows + SPARE * 2)];
}

function bodyView(app, table, pivot, lay) {
  const [from, to] = span(table, lay.lines.length), wide = lay.columns.length + (pivot.spec.flat ? pivot.spec.rows.length : 1), gap = (key, n) => n > 0 && html`<tr class="ivp-gap" data-key="${key}" style="height:${n * ROW}px"><td colspan="${wide}"></td></tr>`;
  table.drawn = [from, to];
  return html`${gap("above", from)}${lay.lines.slice(from, to).map((line, i) => rowOf(app, pivot, lay, from + i, table))}${gap("below", lay.lines.length - to)}`;
}
const footView = (app, table, pivot, lay) => html`<tr data-r="${lay.lines.length}">${nameCells(app, pivot, lay.total)}${numbers(pivot, lay, lay.total, lay.lines.length, table)}</tr>`;

export function gridView(app, table, pivot, lay) {
  const { spec } = pivot, wide = widthsOf(app, pivot, lay);
  table.scale = scaleOf(pivot, lay);
  table.main = spec.sort && typeof spec.sort.by === "number" ? spec.sort.by : 0;
  return html`
    <div class="ivp-grid" tabindex="0" data-drop="grid" aria-label="الجدول المحوري" style="max-height:${table.height || 560}px">
      <table class="${spec.flat ? "flat" : "tree"}" style="width:${wide.sum}px">
        <colgroup>${wide.names.concat(wide.columns).map(w => html`<col style="width:${w}px">`)}</colgroup>
        <thead>${headRows(app, pivot, lay)}</thead>
        <tbody>${bodyView(app, table, pivot, lay)}</tbody>
        <tfoot>${footView(app, table, pivot, lay)}</tfoot>
      </table>
    </div>`;
}

/** نفس الجدول للطباعة: بلا أزرار ولا ألوان */
export function plainTable(app, pivot, lay, most) {
  const { spec } = pivot, cut = Object.assign({}, lay, { columns: lay.columns.slice(0, most.columns) });
  return html`<table class="iv-table ivp-paper"><thead>${headRows(app, pivot, cut, true)}</thead><tbody>${lay.lines.slice(0, most.rows).map((line, i) => rowOf(app, pivot, cut, i, {}, true))}</tbody><tfoot><tr>${nameCells(app, pivot, lay.total, 0, true)}${numbers(pivot, cut, lay.total, 0, {}, true)}</tr></tfoot></table>`;
}

/* ───────────── الرسم الجزئي ───────────── */

const gridOf = app => app.root && app.root.querySelector(".ivp-grid");

/** السطور والإجمالي وشريط الحالة وحدها: للتمرير والتحديد */
export function paint(app) {
  const grid = gridOf(app), { table } = app, now = grid && app.pivot();
  if (!now) return;
  draw(grid.querySelector("tbody"), bodyView(app, table, now.pivot, now.lay));
  draw(grid.querySelector("tfoot"), footView(app, table, now.pivot, now.lay));
  app.redrawStatus();
}

/** الشبكة تملأ ما بقي من الشاشة تحتها، والتمرير يبقى حيث كان */
export function afterDraw(app) {
  const grid = gridOf(app), { table } = app;
  if (!grid) return;
  const top = el => el.getBoundingClientRect().top + window.scrollY, above = top(grid), card = grid.closest(".ivp-card"), side = Math.max(420, Math.floor(window.innerHeight - top(card) - 26)), under = Math.ceil(card.getBoundingClientRect().bottom - grid.getBoundingClientRect().bottom) + 26, foot = small() ? 60 : Math.max(74, under), height = Math.max(small() ? 380 : 400, Math.floor(window.innerHeight - above - foot));
  if (Math.abs(height - (table.height || 0)) > 3 || Math.abs(side - (table.side || 0)) > 3) { table.height = height; table.side = side; app.redraw(); return }
  if (Math.abs(grid.scrollTop - table.top) > 1) { grid.scrollTop = table.top; onScroll(app, grid) }
}

function onScroll(app, grid) {
  const { table } = app;
  table.top = grid.scrollTop;
  const first = Math.floor(table.top / ROW), last = first + Math.ceil(grid.clientHeight / ROW), [from, to] = table.drawn || [0, 0], now = app.pivot();
  if (now && ((first < from + 2 && from > 0) || (last > to - 2 && to < now.lay.lines.length))) paint(app);
}

/* ───────────── التحديد ───────────── */

const frame = sel => ({ top: Math.min(sel.r, sel.r2), bottom: Math.max(sel.r, sel.r2), left: Math.min(sel.c, sel.c2), right: Math.max(sel.c, sel.c2) });
const isTyping = () => /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "");

/** ما في التحديد: خانة واحدة باسمها، أو مجموع ومتوسط */
export function selected(app) {
  const now = app.pivot(), { table } = app;
  if (!now || !table.sel) return null;
  const { pivot, lay } = now, box = frame(table.sel), lineAt = r => r === lay.lines.length ? lay.total : lay.lines[r];
  if (!lineAt(box.bottom) || !lay.columns[box.right]) return null;
  if (box.top === box.bottom && box.left === box.right) { const line = lineAt(box.top), column = lay.columns[box.left]; return { one: true, line, column, value: pivot.value(line, column) } }
  let sum = 0, count = 0, most = -Infinity; const tokens = new Set();
  for (let r = box.top; r <= box.bottom && count < 2e5; r++) for (let c = box.left; c <= box.right; c++) {
    const value = pivot.value(lineAt(r), lay.columns[c]);
    if (value === null || value === undefined || !isFinite(value)) continue;
    tokens.add(lay.columns[c].token); sum += value; count++; if (value > most) most = value;
  }
  const list = Array.from(tokens), unit = list.length ? unitOf(list[0]) : "", same = list.every(t => unitOf(t) === unit), m = list.length && MEASURES[baseOf(list[0])];
  return { count, unit: same ? unit : "", average: same && count ? sum / count : null, most: same && count ? most : null, sum: same && list.every(t => { const b = MEASURES[baseOf(t)]; return !b.needs && !b.count && ["rank", "run", "rate"].indexOf(modeOf(t)) < 0 }) ? sum : null, m };
}

function select(app, r, c, extend) {
  const { table } = app, now = app.pivot();
  if (!now) return;
  r = Math.max(0, Math.min(now.lay.lines.length, r)); c = Math.max(0, Math.min(now.lay.columns.length - 1, c));
  const { sel } = table;
  if (extend && sel) { if (sel.r2 === r && sel.c2 === c) return; table.sel = Object.assign({}, sel, { r2: r, c2: c }) }
  else table.sel = { r, c, r2: r, c2: c };
  paint(app);
}

/** الخانة المحددة تبقى داخل ما يظهر من الشبكة */
function reveal(app) {
  const grid = gridOf(app), { sel } = app.table, now = app.pivot();
  if (!grid || !sel || !now) return;
  const head = grid.querySelector("thead").offsetHeight, foot = grid.querySelector("tfoot").offsetHeight, y = sel.r2 * ROW, room = grid.clientHeight - head - foot;
  if (sel.r2 < now.lay.lines.length) { if (y < grid.scrollTop) grid.scrollTop = y; else if (y + ROW > grid.scrollTop + room) grid.scrollTop = y + ROW - room }
  const cell = grid.querySelector('tr[data-r="' + sel.r2 + '"] td[data-c="' + sel.c2 + '"]'), name = grid.querySelector("thead .ivp-name");
  if (!cell) return;
  const a = cell.getBoundingClientRect(), g = grid.getBoundingClientRect(), wide = name.offsetWidth, rtl = getComputedStyle(grid).direction === "rtl", left = g.left + (rtl ? 0 : wide), right = g.right - (rtl ? wide : 0);
  if (a.left < left) grid.scrollLeft -= left - a.left; else if (a.right > right) grid.scrollLeft += a.right - right;
}

/** نص يُلصق في إكسل: خانات بينها Tab، ومعها أسماء السطور والأعمدة لو أكثر من خانة */
export function copySelection(app) {
  const now = app.pivot(), { sel } = app.table;
  if (!now || !sel) return;
  const { pivot, lay } = now, box = frame(sel), one = box.top === box.bottom && box.left === box.right, plain = v => v === null || v === undefined ? "" : v === Infinity ? "لا يُباع" : String(Math.round(v * 1e4) / 1e4), rows = [];
  const line = r => r === lay.lines.length ? lay.total : lay.lines[r], columns = lay.columns.slice(box.left, box.right + 1);
  if (!one) rows.push([""].concat(columns.map(x => [colText(app, pivot, x.col), tokenName(x.token)].filter(Boolean).join(" "))));
  for (let r = box.top; r <= box.bottom; r++) rows.push((one ? [] : [lineText(app, pivot, line(r))]).concat(columns.map(x => plain(pivot.value(line(r), x)))));
  copyText(rows.map(row => row.join("\t")).join("\n")).then(() => app.toast(one ? "نُسخ الرقم" : "نُسخ التحديد، الصقه في إكسل"), () => app.toast("المتصفح منع النسخ"));
}

function copyText(text) {
  const old = () => new Promise((yes, no) => { const area = document.createElement("textarea"); area.value = text; area.style.position = "fixed"; area.style.opacity = "0"; document.body.appendChild(area); area.select(); const ok = document.execCommand("copy"); area.remove(); if (ok) yes(); else no() });
  return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text).catch(old) : old();
}

/* ───────────── المستمعون ───────────── */

const STEPS = { ArrowDown: [1, 0], ArrowUp: [-1, 0], PageDown: [12, 0], PageUp: [-12, 0] };

/** يرجع true لو المفتاح للشبكة */
export function gridKey(app, e, actions) {
  const { table } = app, control = e.ctrlKey || e.metaKey, { sel } = table;
  if (isTyping() || menuOpen() || sheetOpen()) return false;
  const letter = e.code || "";                                        // زر الحرف نفسه ولو كانت لوحة المفاتيح عربية
  if (control && letter === "KeyZ") { e.preventDefault(); if (e.shiftKey) actions.redo(app); else actions.undo(app); return true }
  if (control && letter === "KeyY") { e.preventDefault(); actions.redo(app); return true }
  if (!sel) return false;
  if (control && letter === "KeyC") { if (String(window.getSelection())) return false; e.preventDefault(); copySelection(app); return true }
  if (control) return false;
  if (e.key === "Escape") { table.sel = null; paint(app); e.preventDefault(); return true }
  if (e.target.closest && e.target.closest("button,a") && !e.target.closest(".ivp-grid td")) return false;
  if (e.key === "Enter") { e.preventDefault(); actions.detail(app); return true }
  const side = getComputedStyle(app.root).direction === "rtl" ? -1 : 1, step = STEPS[e.key] || (e.key === "ArrowRight" ? [0, side] : e.key === "ArrowLeft" ? [0, -side] : null);
  if (!step) return false;
  e.preventDefault();
  select(app, sel.r2 + step[0], sel.c2 + step[1], e.shiftKey);
  reveal(app);
  return true;
}

export function attach(app, actions) {
  const off = [], on = (type, fn, options) => { document.addEventListener(type, fn, options); off.push(() => document.removeEventListener(type, fn, options)) };
  const cellOf = target => { const td = target && target.closest && target.closest(".ivp-grid td[data-c]"); return td && [Number(td.parentNode.getAttribute("data-r")), Number(td.getAttribute("data-c"))] };
  let picking = false;
  on("pointerdown", e => {
    const cell = e.button === 0 && e.pointerType !== "touch" && cellOf(e.target);
    if (!cell) return;
    e.preventDefault(); gridOf(app).focus({ preventScroll: true });
    if (isTyping()) document.activeElement.blur();
    picking = true; select(app, cell[0], cell[1], e.shiftKey);
  });
  on("pointermove", e => { if (!picking) return; const cell = cellOf(document.elementFromPoint(e.clientX, e.clientY)); if (cell) select(app, cell[0], cell[1], true) });
  on("pointerup", () => { picking = false });
  on("pointercancel", () => { picking = false });
  on("click", e => { const cell = e.pointerType === "touch" && cellOf(e.target); if (cell) select(app, cell[0], cell[1]) });
  on("dblclick", e => { if (cellOf(e.target)) actions.detail(app) });
  on("contextmenu", e => {
    const row = e.target.closest && e.target.closest(".ivp-grid tbody tr[data-r]"), button = row && row.querySelector(".ivp-more");
    if (!button) return;
    e.preventDefault(); actions.rowMenu(app, row.getAttribute("data-r"), button);
  });
  on("scroll", e => { if (e.target && e.target.classList && e.target.classList.contains("ivp-grid")) onScroll(app, e.target) }, { capture: true, passive: true });
  return () => off.forEach(stop => stop());
}

