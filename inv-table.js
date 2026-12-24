/*
  inv-table.js — ما يخرج من الجدول المحوري غير الشبكة: الرسم فوقه لو كان بالزمن، وسطور ملف الإكسل، وصفحة الطباعة.
*/

import { columnChart, legend, lineChart, tipText } from "./inv-chart.js";
import { FIELDS, hasData, labelOf, MEASURES } from "./inv-query.js";
import { comma, compareName } from "./inv-report.js";
import { baseOf, MODES, modeOf } from "./inv-pivot.js";
import { draw, html, rich } from "./inv-ui.js";
import { colText, plainTable, restText } from "./inv-pivot-grid.js";

const PRINTED = { rows: 600, columns: 14 };

/* ───────────── الرسم ───────────── */

/** جدول بحقل زمني واحد له رسم: الأيام والأسابيع خط، والباقي أعمدة */
export const chartKind = spec => spec.rows.length !== 1 || spec.cols.length || !FIELDS[spec.rows[0]].time ? "" : spec.rows[0] === "day" || spec.rows[0] === "week" ? "line" : "columns";

/** نقاط الرسم. الزمن بلا فجوات: يوم أو شهر بلا بيع يظهر صفراً، وما لم تصل بياناته يبقى فارغاً */
export function reportChart(app, spec, result, room) {
  if (result.rows.length < 2) return "";
  const field = spec.rows[0], id = spec.values[0], unit = MEASURES[id].unit, byId = new Map(result.rows.map(row => [row.ids[0], row])), known = result.rows.map(row => row.ids[0]), timed = field !== "weekday" && field !== "hour";
  const ids = timed ? Array.from({ length: Math.max(...known) - Math.min(...known) + 1 }, (x, i) => Math.min(...known) + i) : known.sort((a, b) => a - b);
  const compared = !!result.past && result.rows.some(row => row.was && row.was[0]), short = compared ? compareName(result.query.compare) : "";
  const finite = value => value === null || value === undefined || !isFinite(value) ? null : value;
  const points = ids.map(x => { const row = byId.get(x), now = row ? finite(row.v[0]) : hasData(app.model, id, field, x) ? 0 : null, was = compared ? row && row.was ? finite(row.was[0]) : 0 : null, label = labelOf(app.model, field, x); return { label, now, was, tip: tipText(label, [["", now, unit], [short, was, unit]]) } });
  return html`<div class="iv-figure">${compared && legend(MEASURES[id].short, short)}${spec.chart === "line" ? lineChart(points, unit, room) : columnChart(points, unit, room)}</div>`;
}

/* ───────────── إكسل ───────────── */

const raw = value => value === null || value === undefined ? "" : value === Infinity ? "لا يُباع" : Math.round(value * 10000) / 10000;

/** ما يظهر في الجدول الآن: عمود لكل حقل في الصفوف، ومجموع كل مستوى في سطره */
export function excelSheets(app, { pivot, lay }) {
  const { model } = app, { rows: fields, cols } = pivot.spec, wide = fields.map(f => f === "item" ? 2 : 1), blank = n => Array.from({ length: n }, () => "");
  const names = line => line.kind === "rest" ? [restText(line)].concat(blank(wide.reduce((a, b) => a + b, 0) - 1)) : fields.reduce((list, f, i) => list.concat(i >= line.ids.length ? blank(wide[i]) : f === "item" ? [model.codes.list[line.ids[i]], model.nameOf(line.ids[i])] : [labelOf(model, f, line.ids[i])]), []);
  const title = token => MEASURES[baseOf(token)].name + (modeOf(token) ? "، " + MODES[modeOf(token)].name : "");
  const head = fields.reduce((list, f) => list.concat(f === "item" ? ["الكود", "اسم الصنف"] : [FIELDS[f].name]), []).concat(lay.columns.map(c => [cols.length ? colText(app, pivot, c.col) || "الإجمالي" : "", title(c.token)].filter(Boolean).join(" · ")));
  const numbers = line => lay.columns.map(c => raw(pivot.value(line, c)));
  const total = fields.length ? [["الإجمالي"].concat(blank(wide.reduce((a, b) => a + b, 0) - 1), numbers(lay.total))] : [numbers(lay.total)];
  return { rows: [head].concat(lay.lines.map(line => names(line).concat(numbers(line))), total), widths: head.map((x, i) => x === "اسم الصنف" ? 30 : i ? 16 : 18) };
}

/* ───────────── طباعة ───────────── */

export function printPivot(app, title, { pivot, lay }, sentence, about) {
  const page = document.getElementById("pa");
  if (!page) return;
  page.className = "iv iv-print";
  const rows = lay.lines.length, columns = lay.columns.length;
  draw(page, html`
    <header><div><h1>${title}</h1><p>${rich(sentence)}</p></div>${app.ctx.logo && html`<img src="${app.ctx.logo}" alt="">`}</header>
    <p class="iv-about">${about.map(([label, value]) => html`<span><b>${label}</b> ${value}</span>`)}</p>
    ${plainTable(app, pivot, lay, PRINTED)}
    ${rows > PRINTED.rows && html`<p>طُبع أول ${comma(PRINTED.rows)} سطر من ${comma(rows)}. ملف الإكسل فيه الكل.</p>`}
    ${columns > PRINTED.columns && html`<p>طُبع أول ${PRINTED.columns} عموداً من ${columns}. ملف الإكسل فيه الكل.</p>`}`);
  const clear = () => { window.removeEventListener("afterprint", clear); page.className = ""; page.textContent = "" };
  window.addEventListener("afterprint", clear);
  setTimeout(() => window.print(), 80);
}
