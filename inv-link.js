/*
  inv-link.js — الربط مع نظام الشركة: هل يعمل؟ ماذا وصل ومتى؟ ومواعيد السحب، وجودة البيانات، والرفع اليدوي عند الحاجة.
*/

import { SCHEDULE } from "./inv-data.js";
import { FILE_NAMES, readReport, rejectReason } from "./inv-files.js";
import { toDay } from "./inv-model.js";
import { comma, countWord, monthsText } from "./inv-report.js";
import { html, icon, loadingLine, saveFile } from "./inv-ui.js";
import { says } from "./inv-parts.js";

const number = value => { const n = +value; return isFinite(n) ? n : 0 }, HOUR = 36e5;

/* ───────────── الكلام عن الوقت ───────────── */

export function agoText(at) {
  const minutes = Math.max(0, Math.round((Date.now() - at) / 6e4));
  if (minutes < 1) return "الآن";
  if (minutes < 60) return "منذ " + countWord(minutes, "دقيقة", "دقيقتين", "دقائق", "دقيقة");
  if (minutes < 1440) return "منذ " + countWord(Math.round(minutes / 60), "ساعة", "ساعتين", "ساعات", "ساعة");
  return "منذ " + countWord(Math.round(minutes / 1440), "يوم", "يومين", "أيام", "يوماً");
}
export const hourText = h => h % 24 === 0 ? "منتصف الليل" : h < 12 ? h + " ص" : h === 12 ? "12 م" : (h - 12) + " م";

/* ───────────── ما وصل ───────────── */

/** مستندات لا يحتاجها القسم إلا هنا */
export async function load(app) {
  const link = app.state.settings.link, read = (collection, id) => app.source.read(collection, id).catch(() => null);
  if (link.loading) return;
  link.loading = true;
  [link.catalog, link.published] = await Promise.all([read("cat", "meta"), read("stkpub", "meta")]);
  link.ready = true;
  app.redraw();
}

const latest = list => list.reduce((most, at) => Math.max(most, number(at)), 0);
/** أول شهر وآخر شهر. الناقص بينهما يُذكر وحده فوق الجدول */
const span = months => !months.length ? "" : months.length === 1 ? monthsText(months) : "من " + monthsText(months.slice(0, 1)) + " إلى " + monthsText(months.slice(-1));

/** كل نوع: [الاسم، ما يغطيه، الكمية، آخر وصول، متأخر بعد كم ساعة] */
function streams(app) {
  const { source } = app, { link } = app.state.settings, meta = source.meta || {}, q = meta.q || {}, days = meta.d || {}, months = Object.keys(days).sort(), sold = months.filter(ym => number(days[ym].sold)), bought = months.filter(ym => Array.isArray(days[ym].rv) && days[ym].rv.length);
  const dated = (store, prefix) => Object.keys(store).filter(id => id.indexOf(prefix) === 0).map(id => ({ ym: id.slice(prefix.length), at: store[id].at })).sort((a, b) => a.ym < b.ym ? -1 : 1);
  const moves = dated(source.extra, "trf"), money = dated(source.moneyMeta, "sales"), total = (list, key) => list.reduce((sum, ym) => sum + number(days[ym][key]), 0), pieces = n => comma(n) + " قطعة";
  return [
    ["الرصيد", q.skus ? comma(q.skus) + " مقاساً في " + comma(app.model ? app.model.places.length : 0) + " مخزناً" : "", q.on ? pieces(q.on) : "", source.stockAt, 0],
    ["المبيعات اليومية", span(sold), pieces(total(sold, "sold")), latest(sold.map(ym => days[ym].at)), 27],
    source.canMoney && ["المبيعات بالريال", span(money.map(m => m.ym)), "", latest(money.map(m => m.at)), 27],
    ["المشتريات", span(bought), pieces(total(bought, "rq")), latest(bought.map(ym => days[ym].at)), 27],
    ["التحويلات", span(moves.map(m => m.ym)), "", latest(moves.map(m => m.at)), 27],
    ["السندات في الطريق", "", "", number((source.extra.transit || {}).at), 0],
    ["كتالوج الأصناف", "", link.catalog ? comma(link.catalog.n) + " كوداً" : "", number((link.catalog || {}).at), 0],
    ["ما تراه الفروع في ورقة الطلب", "", "", number((link.published || {}).at), 0]
  ].filter(Boolean);
}

/** شهور ناقصة وسط المبيعات اليومية */
function gaps(source) {
  const months = Object.keys((source.meta && source.meta.d) || {}).sort(), day = ym => toDay(ym + "-01");
  return months.length ? source.missingMonths(day(months[0]), day(months[months.length - 1])) : [];
}

/** حالة الربط بجملة */
function status(app) {
  const { source } = app, q = (source.meta || {}).q || {}, at = source.stockAt;
  if (!at) return { ok: false, text: "لم يصل شيء من نظام الشركة بعد." };
  if (!q.auto) return { ok: false, text: "آخر رصيد رُفع يدوياً " + agoText(at) + "، وبرنامج الربط لا يرسل." };
  if (source.stockLate) return { ok: false, text: "الربط متأخر: آخر رصيد وصل " + agoText(at) + ". تأكد أن جهاز المدير يعمل ومتصل بالشبكة." };
  return { ok: true, text: "الربط يعمل. آخر رصيد وصل " + agoText(at) + "." };
}

/* ───────────── العرض ───────────── */

const choice = (field, value, items, label) => html`<select data-in="link.time" data-id="${field}" aria-label="${label}">${items.map(([id, text]) => html`<option value="${id}"${id === value && html` selected`}>${text}</option>`)}</select>`;
const everyText = minutes => minutes === 0 ? "متوقف" : minutes === 1 ? "كل دقيقة" : minutes === 30 ? "كل نصف ساعة" : minutes === 60 ? "كل ساعة" : minutes === 120 ? "كل ساعتين" : "كل " + countWord(minutes, "", "", "دقائق", "دقيقة");

function scheduleCard(app) {
  const { source } = app, now = source.scheduleNow, draft = app.state.settings.link.times, times = Object.assign({}, now, draft), changed = !!draft && Object.keys(now).some(k => now[k] !== times[k]), hours = Array.from({ length: 25 }, (x, h) => [h, hourText(h)]);
  const row = (title, note, control) => html`<div class="iv-set"><div><b>${title}</b>${note && html`<small>${note}</small>`}</div>${control}</div>`;
  if (!source.canSend) return html`<section class="iv-card"><h2>مواعيد السحب</h2>${row("الرصيد كله", "", everyText(now.full))}${row("ما تحرّك فقط", "", everyText(now.live))}${row("ساعات العمل", "", "من " + hourText(now.from) + " إلى " + hourText(now.to))}</section>`;
  return html`
    <section class="iv-card"><h2>مواعيد السحب</h2>
      ${row("الرصيد كله", "", choice("full", times.full, SCHEDULE.full.slice().sort((a, b) => a - b).map(m => [m, everyText(m)]), "الرصيد كله"))}
      ${row("ما تحرّك فقط", "الأصناف التي بيعت أو حُوّلت منذ آخر رصيد", choice("live", times.live, SCHEDULE.live.map(m => [m, everyText(m)]), "ما تحرّك فقط"))}
      ${row("ساعات العمل", "المبيعات والمشتريات تصل كل ليلة الساعة 2 ص", html`<span class="iv-row">${choice("from", times.from, hours.slice(0, 24), "من ساعة")}${choice("to", times.to, hours.slice(1), "إلى ساعة")}</span>`)}
      ${changed && html`<footer><button class="iv-btn" data-do="link.saveTimes">احفظ المواعيد</button><button class="iv-btn quiet" data-do="link.undoTimes">تراجع</button></footer>`}
    </section>`;
}

/** أرقام في النظام نفسه تحتاج مراجعة: تدخل الحساب كما هي، ورصيد سالب يُحسب صفراً */
function qualityOf(app) {
  return app.model.memo("quality", () => {
    const negative = [], returned = [];
    for (const c of app.model.tables.stock) for (let i = 0; i < c.n; i++) {
      if (c.on[i] < 0) negative.push([c.sku[i], c.place[i], c.on[i]]);
      if (c.ytd[i] < 0) returned.push([c.sku[i], c.place[i], c.ytd[i]]);
    }
    const up = (a, b) => a[2] - b[2];
    return { negative: negative.sort(up), returned: returned.sort(up) };
  });
}

function qualityCard(app) {
  const quality = qualityOf(app), row = (title, id) => html`<div class="iv-set"><div><b>${title}</b></div><span class="iv-row"><b>${comma(quality[id].length)}</b>${quality[id].length > 0 && html`<button class="iv-link" data-do="link.excel" data-arg="${id}">إكسل</button>`}</span></div>`;
  return html`<section class="iv-card"><h2>للمراجعة في نظام الشركة</h2>${row("رصيده سالب", "negative")}${row("مرتجعه أكثر من بيعه هذه السنة", "returned")}</section>`;
}

export function view(app) {
  const { source } = app, { link } = app.state.settings, now = status(app), missing = gaps(source);
  if (!link.ready) load(app);
  return html`
    ${says(now.text, now.ok ? "05-found" : "06-confused")}
    ${missing.length > 0 && html`<p class="iv-note iv-bad">شهور لم تصل مبيعاتها اليومية: ${monthsText(missing)}. أي تقرير يمر عليها يكون ناقصاً.</p>`}
    <section class="iv-card flush">
      <table class="iv-table iv-stack">
        <thead><tr><th>ما يصل</th><th>يغطي</th><th class="n">الكمية</th><th class="n">آخر وصول</th></tr></thead>
        <tbody>${streams(app).map(([title, covers, amount, at, late]) => html`<tr data-key="${title}"><td><b>${title}</b></td><td data-label="يغطي">${covers}</td><td class="n" data-label="الكمية">${amount}</td><td class="n${at && late && Date.now() - at > late * HOUR ? " iv-bad" : ""}" data-label="آخر وصول">${at ? agoText(at) : link.ready ? "لم يصل" : loadingLine("70px")}</td></tr>`)}</tbody>
      </table>
    </section>
    ${scheduleCard(app)}
    ${app.model && qualityCard(app)}`;
}

/* ───────────── الرفع اليدوي ───────────── */

export function uploadView(app) {
  const { busy, reports } = app.state.settings.link;
  if (!app.source.canSend) return html`<section class="iv-card"><p class="iv-none">الرفع اليدوي للأدمن ومالك النظام.</p></section>`;
  return html`
    ${says("الرفع اليدوي احتياط لو توقف الربط. ارفع ملف Power BI كما هو، والمنصة تتعرّف عليه من أعمدته.")}
    <section class="iv-card">
      <label class="iv-upload${busy ? " busy" : ""}">${icon("excel")}<b>${busy || "اختر الملفات"}</b><small>الكميات، أو المبيعات بالتاريخ، أو المشتريات، أو المبيعات بالريال</small><input type="file" accept=".xlsx,.csv" multiple data-in="link.files"${busy && html` disabled`}></label>
      ${reports.map(r => html`<p class="iv-result ${r.ok ? "ok" : "bad"}">${icon(r.ok ? "check" : "close")}<span><b data-notr>${r.file}</b> ${r.text}</span></p>`)}
    </section>`;
}

/** ملف بعد ملف: قراءة، ثم مراجعة، ثم حفظ. ملف مرفوض لا يمس شيئاً */
async function upload(app, files) {
  const { link } = app.state.settings, step = text => { link.busy = text; app.redraw() };
  link.reports = [];
  for (const file of files) {
    const say = (ok, text) => link.reports.push({ file: file.name, ok, text });
    try {
      step("جارٍ قراءة " + file.name);
      const report = await readReport(file), reason = rejectReason(report);
      if (reason) { say(false, reason); continue }
      step("جارٍ حفظ " + FILE_NAMES[report.kind]);
      await app.source.saveReport(report, file.name);
      say(true, FILE_NAMES[report.kind] + ": " + comma(report.rows) + " سطراً" + (report.from ? "، من " + report.from + " إلى " + report.to : "") + ".");
    } catch (error) { say(false, error && error.message === "big" ? "الملف أكبر مما يُحفظ دفعة واحدة. نزّله على فترات أقصر." : error && error.code === "permission-denied" ? "ليس لك صلاحية حفظ هذا الملف." : "تعذّرت قراءة الملف أو حفظه. تحقق من الاتصال ثم أعد المحاولة.") }
  }
  link.busy = ""; link.ready = link.loading = false;
  if (app.model) await app.source.tick(); else await app.source.start();
  app.redraw();
}

/* ───────────── الأفعال ───────────── */

export const actions = {
  async saveTimes(app) {
    const { link } = app.state.settings, times = Object.assign({}, app.source.scheduleNow, link.times);
    if (times.from >= times.to) { app.toast("ساعة البداية يجب أن تكون قبل ساعة النهاية"); return }
    try { await app.source.saveSchedule(times); link.times = null; app.toast("حُفظت المواعيد، ويعمل بها برنامج الربط خلال دقيقة") } catch (error) { app.toast("تعذّر حفظ المواعيد، حاول مرة أخرى") }
    app.redraw();
  },
  undoTimes(app) { app.state.settings.link.times = null; app.redraw() },
  excel(app, id) {
    const { model } = app, rows = qualityOf(app)[id].map(([sku, place, value]) => [model.places[place].raw].concat(model.skuText[sku], [model.nameOf(model.sku.code[sku]), value])), title = id === "negative" ? "أصناف رصيدها سالب" : "أصناف مرتجعها أكثر من بيعها";
    saveFile(app.ctx.xlsx([{ name: title, rtl: true, rows: [["المخزن", "الكود", "اللون", "المقاس", "الاسم", id === "negative" ? "الرصيد" : "صافي البيع"]].concat(rows), w: [22, 12, 16, 10, 34, 12] }]), title.replace(/ /g, "-") + ".xlsx");
  }
};

export const inputs = {
  time(app, value, el) { const { link } = app.state.settings; link.times = Object.assign({}, link.times, { [el.getAttribute("data-id")]: Number(value) }); app.redraw() },
  files(app, value, el) { const files = Array.from(el.files || []); el.value = ""; if (files.length) upload(app, files) }
};

export const start = () => ({ ready: false, loading: false, catalog: null, published: null, times: null, busy: "", reports: [] });
