/*
  inv-sales.js — المبيعات: رسم واحد لمبيعات الشركة (ساعات اليوم، أسبوع، شهر، سنة)، وتحته حصة كل فرع، وجدول يوماً بيوم.

  الفلتر واحد لكل الصفحة: فرع، وصنف (كود أو اسم)، ولون ومقاس للكود المختار. الضغط على فرع في القائمة يجعله الفلتر.
  الأرقام من محرك التقارير نفسه (المبيعات بالقطع بعد المرتجع). الريال لمن له صلاحيته فقط، ولا ريال مع فلتر المقاس (المبالغ تصل للون لا للمقاس).
*/

import { toDate, toIso } from "./inv-model.js";
import { dayLabel, dayLong, hourLabel, lastFullDay, monthLabel } from "./inv-query.js";
import { change, changeText, comma, periodRange } from "./inv-report.js";
import { columnChart, legend, lineChart, tipText } from "./inv-chart.js";
import { html, icon, loadingLine, name, roomInCard } from "./inv-ui.js";
import { meter, segment } from "./inv-parts.js";

const SPANS = [["day", "اليوم"], ["week", "الأسبوع"], ["month", "الشهر"], ["year", "السنة"]], UNITS = [["pcs", "بالقطع"], ["sar", "بالريال"]];
const TEXT = { day: "آخر يوم مكتمل", week: "آخر 7 أيام", month: "آخر 30 يوماً", year: "هذه السنة" }, AGAINST = { week: "الأسبوع السابق", month: "الـ 30 يوماً السابقة", year: "السنة الماضية", day: "اليوم نفسه من الأسبوع الماضي" };
const VERSUS = { week: "عن الأسبوع السابق", month: "عن الـ 30 يوماً السابقة", year: "عن السنة الماضية", day: "عن اليوم نفسه من الأسبوع الماضي" };
const WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const monthOf = day => { const d = toDate(day); return (d.getUTCFullYear() - 2020) * 12 + d.getUTCMonth() };

/* ───────────── ما يُسأل عنه ───────────── */

/** فلتر الصفحة بصيغة التقارير. بلا الفرع لقائمة الفروع */
function onlyOf(app, withPlace) {
  const { model, state } = app, s = state.sales, only = {}, text = s.code.trim();
  if (withPlace && s.place) only.place = [s.place];
  if (text) { if (model.codes.find(text) >= 0) only.item = [text]; else only.name = [text] }
  if (only.item && s.color) only.color = [s.color];
  if (only.item && s.size) only.size = [s.size];
  return only;
}

const exactCode = app => { const id = app.model.codes.find(app.state.sales.code.trim()); return app.state.sales.code.trim() && id >= 0 ? id : -1 };
const moneyOn = app => app.source.canMoney && app.state.sales.unit === "sar" && !app.state.sales.size;

function periodOf(app) {
  const { model, state } = app, last = lastFullDay(model), span = state.sales.span;
  if (span === "day") return { period: { from: toIso(last), to: toIso(last) }, compare: { from: toIso(last - 7), to: toIso(last - 7) } };
  if (span === "week") return { period: { days: 7 }, compare: "prev" };
  if (span === "year") return { period: { unit: "year", back: 0 }, compare: "year" };
  return { period: { days: 30 }, compare: "prev" };
}

const viewOf = app => Object.assign({ filters: {} }, periodOf(app));

/** نقاط الرسم: [{ id, label, long, now, was }]، أو null وهي تُحمَّل. hours = ساعات اليوم من جدول الفواتير (لا تعرف الصنف) */
function series(app) {
  const { model, state } = app, s = state.sales, view = viewOf(app), value = moneyOn(app) ? "amt" : "sold", last = lastFullDay(model), range = periodRange(view.period, model.today, last);
  if (s.span === "day") {
    const total = app.report({ rows: ["day"], values: [value], branches: true, only: onlyOf(app, true) }, view);
    const hours = onlyOf(app, false).item || onlyOf(app, false).name || value === "amt" ? { rows: [] } : app.report({ rows: ["hour"], values: ["pieces"], branches: true, only: onlyOf(app, true) }, Object.assign({}, view, { compare: "" }));
    if (!total || !hours) return null;
    const by = new Map(hours.rows.filter(row => row.ids[0] < 24).map(row => [row.ids[0], row.v[0] || 0])), ids = Array.from(by.keys()).sort((a, b) => a - b), points = [];
    if (ids.length) for (let h = ids[0]; h <= ids[ids.length - 1]; h++) points.push({ id: h, label: hourLabel(h), long: hourLabel(h), now: by.get(h) || 0, was: null });
    if (!points.length) {                                                         // لا فواتير بالساعة لهذا اليوم (أو فلتر صنف): نعرض آخر 14 يوماً فلا تبقى الصفحة فارغة
      const recent = app.report({ rows: ["day"], values: [value], branches: true, only: onlyOf(app, true) }, { period: { days: 14 }, compare: "", filters: {} });
      if (!recent) return null;
      const byDay = new Map(recent.rows.map(row => [row.ids[0], row.v[0] || 0]));
      for (let id = last - 13; id <= last; id++) points.push({ id, label: dayLabel(id), long: WEEKDAYS[(id + 3) % 7] + " " + dayLong(id), now: byDay.get(id) || 0, was: null });
      return { points, total: total.total.v[0] || 0, was: total.total.was ? total.total.was[0] : null, range, recent: true };
    }
    return { points, total: total.total.v[0] || 0, was: total.total.was ? total.total.was[0] : null, range, hourly: true };
  }
  const field = s.span === "year" ? "month" : "day", result = app.report({ rows: [field], values: [value], branches: true, only: onlyOf(app, true) }, view);
  if (!result) return null;
  const by = new Map(result.rows.map(row => [row.ids[0], row])), compared = !!result.past, first = field === "month" ? monthOf(range.from) : range.from, end = field === "month" ? monthOf(range.to) : range.to, points = [];
  for (let id = first; id <= end; id++) {
    const row = by.get(id);
    points.push({ id, label: field === "month" ? monthLabel(id).split(" ")[0] : dayLabel(id), long: field === "month" ? monthLabel(id) : WEEKDAYS[(id + 3) % 7] + " " + dayLong(id), now: row ? row.v[0] || 0 : 0, was: compared ? (row && row.was ? row.was[0] || 0 : 0) : null });
  }
  return { points, total: result.total.v[0] || 0, was: compared && result.total.was ? result.total.was[0] : null, range };
}

/* ───────────── العرض ───────────── */

function filters(app) {
  const { model, state } = app, s = state.sales, code = exactCode(app), colors = new Set(), sizes = new Set();
  if (code >= 0) for (const sku of model.skusOf(code)) { const [, color, size] = model.skuText[sku]; colors.add(color); if (!s.color || color === s.color) sizes.add(size) }
  const branches = model.branchIds.map(id => model.places[id]).sort((a, b) => a.raw < b.raw ? -1 : 1), any = s.place || s.code || s.color || s.size;
  return html`
    <div class="ivd-tools">
      <select data-in="sales.place" aria-label="الفرع"><option value="">كل الفروع</option>${branches.map(p => html`<option value="${p.raw}"${p.raw === s.place && html` selected`} data-notr>${p.name}</option>`)}</select>
      <label class="ivd-search">${icon("search")}<input type="search" data-in="sales.code" value="${s.code}" placeholder="كود صنف أو اسمه" aria-label="صنف" maxlength="60"></label>
      ${colors.size > 1 && html`<select data-in="sales.color" aria-label="اللون"><option value="">كل الألوان</option>${Array.from(colors).sort().map(c => html`<option value="${c}"${c === s.color && html` selected`} data-notr>${c || "بلا لون"}</option>`)}</select>`}
      ${sizes.size > 1 && html`<select data-in="sales.size" aria-label="المقاس"><option value="">كل المقاسات</option>${Array.from(sizes).map(z => html`<option value="${z}"${z === s.size && html` selected`} data-notr>${z || "—"}</option>`)}</select>`}
      ${any && html`<button class="iv-btn quiet small" data-do="sales.clear">${icon("close")}أزل الفلتر</button>`}
    </div>`;
}

/** ما الذي تُعرض مبيعاته: «مبيعات الشركة» أو «41007 فروة · الملقا · BLACK · L» */
function subject(app) {
  const { model, state } = app, s = state.sales, code = exactCode(app), parts = [];
  if (code >= 0) parts.push(model.codes.list[code] + " " + model.nameOf(code)); else if (s.code.trim()) parts.push("«" + s.code.trim() + "»");
  if (code >= 0 && s.color) parts.push(s.color);
  if (code >= 0 && s.size) parts.push(s.size);
  if (s.place) { const id = model.placeIds.get(s.place); if (id >= 0) parts.push(model.places[id].name) }
  return parts.length ? parts.join(" · ") : "كل الشركة";
}

function chartCard(app, data) {
  const { state } = app, s = state.sales, money = moneyOn(app), unit = money ? "sar" : "pcs", word = money ? "ريال" : "قطعة";
  const body = () => {
    if (!data) return html`<div class="iv-chart wait">${loadingLine("100%", "100%")}</div>`;
    if (!data.points.length) return html`<p class="iv-none ivd-nochart">${data.hourly ? "مبيعات الساعات تصل مع الفواتير من النظام، ولم تصل لهذا اليوم (أو لا تُعرف لصنف بعينه). إجمالي اليوم في الأرقام أعلاه، والأسبوع والشهر والسنة في الأزرار." : "لا مبيعات في هذه الفترة."}</p>`;
    const points = data.points.map(p => ({ label: p.label, now: p.now, was: p.was, tip: tipText(p.long, [["", p.now, unit], [p.was === null ? "" : AGAINST[s.span], p.was, unit]]) }));
    return html`${data.recent && html`<p class="ivd-chartnote">مبيعات الساعات لم تصل من النظام لهذا اليوم، فهذه آخر 14 يوماً.</p>`}${data.points.some(p => p.was) && legend(TEXT[s.span], AGAINST[s.span])}${s.span === "week" || s.span === "month" ? lineChart(points, unit, roomInCard()) : columnChart(points, unit, roomInCard())}`;
  };
  const rate = data && data.was !== null ? change(data.total, data.was) : null, days = data ? data.range.to - data.range.from + 1 : 0, best = data && data.points.length ? data.points.reduce((a, b) => b.now > a.now ? b : a) : null;
  return html`
    <section class="iv-card ivd-chartcard">
      <header>
        <div><small>${name(subject(app))} · ${TEXT[s.span]}</small>
          <h1>${data ? html`<b>${comma(Math.round(data.total))}</b> ${word}${rate !== null && html` <em class="ivd-delta ${rate >= 0 ? "up" : "down"}"><bdi dir="ltr">${changeText(rate)}</bdi> ${VERSUS[s.span]}</em>`}` : loadingLine("220px", "36px")}</h1></div>
        <div class="ivd-chartside">${segment("sales.span", SPANS, s.span, "الفترة")}${app.source.canMoney && !s.size && segment("sales.unit", UNITS, s.unit, "الوحدة")}</div>
      </header>
      ${body()}
      ${data && data.points.length > 1 && html`<footer>${(s.span !== "day" || data.recent) && html`<span>المتوسط اليومي <b>${comma(Math.round(data.recent ? data.points.reduce((sum, p) => sum + p.now, 0) / data.points.length : data.total / Math.max(1, days)))}</b></span>`}${best && html`<span>الأعلى: <b>${best.long}</b> (${comma(Math.round(best.now))})</span>`}</footer>`}
    </section>`;
}

function shares(app) {
  const { model, state } = app, s = state.sales, value = moneyOn(app) ? "amt" : "sold", result = app.report({ rows: ["place"], values: [value], branches: true, only: onlyOf(app, false) }, viewOf(app));
  const rows = result ? result.rows.filter(row => row.v[0] > 0).sort((a, b) => b.v[0] - a.v[0]) : [], total = rows.reduce((n, row) => n + row.v[0], 0), top = rows.length ? rows[0].v[0] : 1;
  return html`
    <div class="iv-card ivd-list ivd-shares"><h3>${icon("store")}حصة كل فرع<small>${TEXT[s.span]} · اضغط على فرع ليصير هو الفلتر</small></h3>
      ${!result ? Array.from({ length: 6 }, () => html`<div class="ivd-share">${loadingLine("100%", "22px")}</div>`) : rows.map((row, i) => { const place = model.places[row.ids[0]], rate = row.was ? change(row.v[0], row.was[0]) : null; return html`
        <button class="ivd-share" data-do="sales.place" data-arg="${place.raw}" aria-pressed="${place.raw === s.place}" data-key="${place.raw}">
          <span class="ivd-n">${i + 1}</span><b>${name(place.name)}</b>
          <span class="ivd-val">${meter(row.v[0] / top)}<b>${comma(Math.round(row.v[0]))}</b></span>
          <em>${total > 0 ? (row.v[0] / total * 100).toFixed(1) + "%" : ""}</em>
          <i class="ivd-delta ${rate === null ? "" : rate >= 0 ? "up" : "down"}">${rate !== null && html`<bdi dir="ltr">${changeText(rate)}</bdi>`}</i>
        </button>` })}
      ${result && !rows.length && html`<p class="iv-none">لا مبيعات تطابق الفلتر في هذه الفترة.</p>`}
    </div>`;
}

function dayTable(app, data) {
  const s = app.state.sales, rows = data ? data.points.slice().reverse() : [], top = Math.max(1, ...rows.map(p => p.now));
  return html`
    <div class="iv-card ivd-list ivd-days"><h3>${icon("calendar")}${s.span === "year" ? "شهراً بشهر" : s.span === "day" && !(data && data.recent) ? "ساعة بساعة" : "يوماً بيوم"}<small>${name(subject(app))}</small></h3>
      ${!data ? Array.from({ length: 6 }, () => html`<div class="ivd-day">${loadingLine("100%", "20px")}</div>`) : rows.map(p => { const rate = p.was === null ? null : change(p.now, p.was); return html`
        <div class="ivd-day" data-key="${p.id}"><span>${p.long}</span><span class="ivd-val">${meter(p.now / top)}<b>${comma(Math.round(p.now))}</b></span><i class="ivd-delta ${rate === null ? "" : rate >= 0 ? "up" : "down"}">${rate !== null && html`<bdi dir="ltr">${changeText(rate)}</bdi>`}</i></div>` })}
      ${data && !rows.length && html`<p class="iv-none">لا أرقام بالساعة لهذا اليوم.</p>`}
    </div>`;
}

export function view(app) {
  const data = series(app);
  return html`
    ${filters(app)}
    ${chartCard(app, data)}
    <div class="ivd-two">${shares(app)}${dayTable(app, data)}</div>`;
}

export const actions = {
  span(app, id) { app.state.sales.span = id; app.redraw() },
  unit(app, id) { app.state.sales.unit = id; app.redraw() },
  place(app, raw) { app.state.sales.place = app.state.sales.place === raw ? "" : raw; app.redraw() },
  clear(app) { Object.assign(app.state.sales, { place: "", code: "", color: "", size: "" }); app.redraw() }
};

export const inputs = {
  place(app, raw) { app.state.sales.place = raw; app.redraw() },
  code(app, value) { Object.assign(app.state.sales, { code: value, color: "", size: "" }); app.redraw() },
  color(app, value) { Object.assign(app.state.sales, { color: value, size: "" }); app.redraw() },
  size(app, value) { app.state.sales.size = value; app.redraw() }
};

export const start = () => ({ span: "month", unit: "pcs", place: "", code: "", color: "", size: "" });
