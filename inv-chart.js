/*
  inv-chart.js — الرسوم: خط، وأعمدة، وشريط داخل الجدول، وشريط توزيع الصنف على الفروع.

  كل الأبعاد نسب مئوية من الحاوية، فالرسم يتبع عرض الشاشة بلا حساب ولا إعادة رسم.
  الكتابة خارج SVG لأن الترجمة لا تدخله. القيمة تظهر عند المرور أو اللمس (data-tip في inv-ui.js).
*/

import { COVER } from "./inv-rules.js";
import { bigText, UNIT_WORDS } from "./inv-report.js";
import { html, isolate } from "./inv-ui.js";

/* ───────────── المقياس ───────────── */

/** أقرب رقم مريح فوق القيمة، وعدد خطوات المحور: 520 ← 600 في 3 خطوات */
export function niceScale(max) {
  if (!(max > 0)) return { top: 1, steps: 1 };
  const power = Math.pow(10, Math.floor(Math.log10(max))), lead = max / power;
  const [top, steps] = [[1, 4], [1.2, 4], [1.5, 3], [2, 4], [2.4, 4], [3, 3], [4, 4], [5, 5], [6, 3], [8, 4], [10, 5]].find(([limit]) => lead <= limit + 1e-9);
  return { top: top * power, steps };
}

const percent = n => Number(n.toFixed(3)) + "%";

function axisText(value, unit) {
  const big = bigText(value, unit);
  if (big.word || value < 1000) return [big.number, big.word].filter(Boolean).join(" ");
  return Number((value / 1000).toFixed(1)) + " ألف";
}

function grid(scale, unit) {
  return Array.from({ length: scale.steps + 1 }, (x, i) => {
    const share = i / scale.steps;
    return html`<i class="iv-gl" style="bottom:${percent(share * 100)}"><span>${axisText(scale.top * share, unit)}</span></i>`;
  });
}

const LABEL = 72;                                     // أوسع اسم على المحور، بالبكسل

/** أسماء على المحور الأفقي بلا تزاحم: بقدر ما تتسع له المساحة، وآخر نقطة لها اسم دائماً */
function shownLabels(points, room) {
  const count = points.length, widest = Math.max(...points.map(p => String(p.label).length)) * 6.4 + 16, step = Math.max(1, Math.ceil(count * Math.max(LABEL, widest > LABEL ? widest * 1.25 : 0) / room));      // اسم أول نقطة وآخر نقطة يمتد إلى الداخل كله
  return i => (count - 1 - i) % step === 0;
}

/* ───────────── الخط ───────────── */

/** points = [{ label, now, was, tip }]. was فارغ لو لا مقارنة. now فارغ = لا قياس في هذا اليوم. room = عرض الرسم بالبكسل */
export function lineChart(points, unit, room) {
  const values = points.reduce((list, p) => list.concat(p.now === null ? [] : [p.now], p.was === null || p.was === undefined ? [] : [p.was]), []);
  const scale = niceScale(Math.max(0, ...values)), last = Math.max(1, points.length - 1);
  const x = i => Number((i / last * 1000).toFixed(2)), y = v => Number((1000 - Math.max(0, v) / scale.top * 1000).toFixed(2));
  const path = key => { let open = false; return points.map((p, i) => { const v = p[key]; if (v === null || v === undefined) { open = false; return "" } const step = (open ? "L" : "M") + x(i) + " " + y(v); open = true; return step }).join("") };
  const now = path("now"), solid = points.every(p => p.now !== null), show = shownLabels(points, room);
  return html`
    <div class="iv-chart">
      <div class="iv-plot">
        ${grid(scale, unit)}
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
          ${solid && points.length > 1 && html`<path class="fill" d="${now}L1000 1000L0 1000Z"/>`}
          <path class="was" d="${path("was")}"/><path class="now" d="${now}"/>
        </svg>
        ${points.map((p, i) => html`<i class="iv-hit" tabindex="-1" style="left:${percent((i - 0.5) / last * 100)};width:${percent(100 / last)}" data-tip="${p.tip}">${p.now !== null && html`<b data-point style="bottom:${percent(Math.max(0, p.now) / scale.top * 100)}"></b>`}</i>`)}
      </div>
      <div class="iv-xs">${points.map((p, i) => show(i) && html`<span class="${i === 0 ? "first" : i === last ? "last" : ""}" style="left:${percent(i / last * 100)}">${p.label}</span>`)}</div>
    </div>`;
}

/* ───────────── الأعمدة ───────────── */

export function columnChart(points, unit, room) {
  const scale = niceScale(Math.max(0, ...points.map(p => Math.max(p.now || 0, p.was || 0)))), height = v => percent(Math.max(0, v || 0) / scale.top * 100), show = shownLabels(points, room);
  return html`
    <div class="iv-chart">
      <div class="iv-plot">
        ${grid(scale, unit)}
        <div class="iv-colset">${points.map(p => html`<div class="iv-col" data-tip="${p.tip}">${p.was !== null && p.was !== undefined && html`<i class="was" style="height:${height(p.was)}"></i>`}${p.now !== null && html`<i class="now" data-point style="height:${height(p.now)}"></i>`}</div>`)}</div>
      </div>
      <div class="iv-xs iv-xs-col">${points.map((p, i) => html`<span>${show(i) && p.label}</span>`)}</div>
    </div>`;
}

/** مفتاح الخطين. رسم بخط واحد لا يحتاجه */
export const legend = (now, was) => was ? html`<div class="iv-legend"><span><i class="now"></i>${now}</span><span><i class="was"></i>${was}</span></div>` : "";

/** نص التلميح: العنوان ثم الآن ثم المقارنة */
export function tipText(title, rows) {
  if (rows.every(([, value]) => value === null || value === undefined)) return title + "\nلم تصل بياناته";
  return [title].concat(rows.filter(([, value]) => value !== null && value !== undefined).map(([label, value, unit]) => { const text = bigText(value, unit); return (label ? label + ": " : "") + [text.number, text.word, UNIT_WORDS[unit]].filter(Boolean).join(" ") })).join("\n");
}

/* ───────────── داخل الجدول ───────────── */

/** شريط خلف الرقم، من 0 إلى 1 */
export const barCell = share => html`<i class="iv-bar"><i style="width:${percent(Math.max(0, Math.min(1, share || 0)) * 100)}"></i></i>`;

/**
 * توزيع صنف على الفروع: عمود صغير لكل فرع في مكانه الثابت. الارتفاع واللون يقولان الحالة معاً، فلا يُعتمد على اللون وحده.
 * places = [{ name, band, on }]
 */
export function spreadStrip(places) {
  return html`<span class="iv-strip">${places.map(p => html`<i class="b-${COVER[p.band].id}" data-tip="${isolate(p.name)}\n${COVER[p.band].text}${p.on > 0 && `\nالرصيد: ${p.on}`}"></i>`)}</span>`;
}

export const spreadKey = () => html`<div class="iv-key">${["out", "low", "good", "high", "dead", "fresh"].map(id => html`<span><i class="b-${id}"></i>${COVER.find(c => c.id === id).short}</span>`)}</div>`;
