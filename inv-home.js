/*
  inv-home.js — اللوحة: ما حدث أمس، وما يحتاج قراراً الآن، في صفحة واحدة تُقرأ في دقيقة.

  الترتيب من الأهم: جملة اليوم وأربعة أرقام ← التنبيهات العاجلة ← فروع ينقصها الأكثر مبيعاً ← الأكثر مبيعاً (أصناف وفروع) ← قرارات تنتظر.
  كل بطاقة تفتح صفحتها. الأرقام نفسها التي في الصفحات (inv-desk.js ومحرك التقارير).
*/

import { branchName } from "./branch-names.js";
import { toDate } from "./inv-model.js";
import { OLD_SLIP } from "./inv-rules.js";
import { waiting as slipsWaiting } from "./inv-slips.js";
import { dayLabel, lastFullDay } from "./inv-query.js";
import { change, changeText, comma, countWord } from "./inv-report.js";
import { codeRows, deskIndex, pendingSlips, shortBranches, shortSummary } from "./inv-desk.js";
import { arrow, html, icon, loadingLine, name } from "./inv-ui.js";
import { agoText } from "./inv-link.js";
import { hitsOf } from "./inv-alerts.js";
import { codeButton, heading, meter, photo, segment } from "./inv-parts.js";

const PERIODS = [[7, "7 أيام"], [30, "30 يوماً"], [90, "90 يوماً"]], TOP = 8, CARDS = 6, WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const plain = { compare: "", filters: {} };
const sizesText = n => countWord(n, "مقاس واحد", "مقاسان", "مقاسات", "مقاساً");
const branchesText = n => countWord(n, "فرع واحد", "فرعين", "فروع", "فرعاً");
const itemsText = n => countWord(n, "صنف واحد", "صنفان", "أصناف", "صنفاً");
const piecesText = n => countWord(n, "قطعة واحدة", "قطعتان", "قطع", "قطعة");

/* ───────────── الأرقام ───────────── */

/** مبيعات آخر 28 يوماً يوماً بيوم (بالقطع)، أو null وهي تُحمَّل */
function days(app) {
  const result = app.report({ rows: ["day"], values: ["sold"], branches: true }, Object.assign({ period: { days: 28 } }, plain));
  if (!result) return null;
  const last = lastFullDay(app.model), by = new Map(result.rows.map(row => [row.ids[0], row.v[0] || 0])), list = [];
  for (let day = last - 27; day <= last; day++) list.push({ day, sold: by.get(day) || 0 });
  return list;
}

const sum = (list, from, to) => list.slice(from, to).reduce((n, d) => n + d.sold, 0);

function delta(now, was, against) {
  const rate = change(now, was);
  return rate === null ? "" : html`<em class="ivd-delta ${rate >= 0 ? "up" : "down"}"><bdi dir="ltr">${changeText(rate)}</bdi> ${against}</em>`;
}

/** أعمدة صغيرة لآخر 14 يوماً: الشكل العام بلا محاور */
function spark(list) {
  const shown = list.slice(-14), top = Math.max(1, ...shown.map(d => d.sold));
  return html`<div class="ivd-spark" aria-hidden="true">${shown.map((d, i) => html`<i class="${i === shown.length - 1 ? "now" : ""}" style="height:${Math.max(6, d.sold / top * 100).toFixed(0)}%" data-tip="${dayLabel(d.day) + "\n" + comma(d.sold) + " قطعة"}"></i>`)}</div>`;
}

/* ───────────── الصف الأول ───────────── */

function hero(app) {
  const { model, desk, source } = app, list = days(app), summary = shortSummary(model, desk), lines = summary.reduce((n, s) => n + s.lines, 0), shortPlaces = summary.filter(s => s.lines > 0).length;
  const slips = pendingSlips(model, OLD_SLIP), onWay = slips.reduce((n, s) => n + s.qty, 0), oldest = slips.length ? model.today - slips[0].day : 0, late = slips.filter(s => model.today - s.day >= 3).length;
  const last = lastFullDay(model), date = toDate(last), worst = summary.slice().sort((a, b) => b.hotLines - a.hotLines)[0];
  const yesterday = list ? list[27].sold : null, week = list ? sum(list, 21, 28) : null;
  const tile = (key, label, value, note, extra, go) => html`
    <button class="ivd-kpi ${key}" data-do="home.go" data-arg="${go}">
      <small>${label}</small>
      <strong>${value === null ? loadingLine("90px", "34px") : comma(value)}</strong>
      ${note}${extra}
    </button>`;
  return html`
    <section class="ivd-hero">
      <div class="ivd-hello">
        <small>${WEEKDAYS[date.getUTCDay()]} ${dayLabel(last)} · الرصيد محدَّث ${agoText(source.stockAt)}</small>
        <h1>${yesterday === null ? "جارٍ حساب مبيعات أمس…" : html`أمس بِيعت <b>${comma(yesterday)}</b> قطعة${lines > 0 ? html`، وينقص الفروع <b>${comma(lines)}</b> ${sizesText(lines).replace(/^[\d,]+\s*/, "")} موجودة في المستودع.` : html`، ولا نواقص يغطيها المستودع الآن.`}`}</h1>
        ${worst && worst.hotLines > 0 && html`<p>الأشد حاجة من الأكثر مبيعاً: <button class="ivd-inline" data-do="home.branch" data-arg="${model.places[worst.place].raw}">${name(model.places[worst.place].name)} ${arrow("next")}</button></p>`}
      </div>
      <div class="ivd-kpis">
        ${tile("a", "مبيعات أمس", yesterday, list && delta(yesterday, list[20].sold, "عن اليوم نفسه من الأسبوع الماضي"), "", "sales:day")}
        ${tile("b", "آخر 7 أيام", week, list && delta(week, sum(list, 14, 21), "عن الأسبوع السابق"), list && spark(list), "sales:week")}
        ${tile("c", "مقاسات ناقصة يغطيها المستودع", lines, html`<em>في ${branchesText(shortPlaces)}</em>`, "", "short")}
        ${tile("d", "في الطريق إلى الفروع", onWay, html`<em>${slips.length ? html`${countWord(slips.length, "سند واحد", "سندان", "سندات", "سنداً")}${late > 0 && html` · <b class="iv-bad">${comma(late)} متأخر</b>`}` : "لا سندات معلّقة"}</em>`, "", "slips")}
      </div>
    </section>`;
}

/* ───────────── التنبيهات العاجلة ───────────── */

const KINDS = { lo: "نزل الرصيد إلى الحد", z: "نفد", sold: "مبيعات اليوم وصلت الحد" };

function alertCards(app) {
  if (!app.alerts.allowed) return "";
  const firing = app.alerts.list.map(alert => ({ alert, hits: hitsOf(app, alert) })).filter(x => x.hits.length);
  if (!firing.length) return "";
  return html`
    <section class="ivd-block">
      ${heading("تنبيهات عاجلة", "ما وضعتَ له حداً وانطبق الآن", html`<button class="iv-link" data-do="app.page" data-arg="alerts">كل التنبيهات ${arrow("next")}</button>`)}
      <div class="ivd-alerts">${firing.slice(0, 3).map(({ alert, hits }) => { const hit = hits[0]; return html`
        <button class="ivd-alert" data-do="home.alert" data-arg="${alert.id}" data-key="${alert.id}">
          <span class="ivd-bell">${icon("bell")}</span>
          <span><b>${alert.nm ? name(alert.nm) : KINDS[alert.k]}</b><small>${KINDS[alert.k]} · ${countWord(hits.length, "مكان واحد", "مكانان", "أماكن", "مكاناً")}</small>
          <em>${name(branchName(hit.store))} · <bdi data-notr>${hit.code}</bdi>${hit.now !== null && html` · الرصيد ${comma(hit.now)}`}</em></span>
        </button>` })}</div>
    </section>`;
}

/* ───────────── فروع ينقصها الأكثر مبيعاً ───────────── */

function shortCards(app) {
  const { model, desk } = app, summary = shortSummary(model, desk).filter(s => s.hotLines > 0).sort((a, b) => b.hotLines - a.hotLines), top = summary.length ? summary[0].hotLines : 1;
  if (!summary.length) return html`<section class="ivd-block">${heading("فروع ينقصها الأكثر مبيعاً")}<p class="iv-card iv-none">كل الفروع عندها الأكثر مبيعاً، أو المستودع لا يملكه.</p></section>`;
  return html`
    <section class="ivd-block">
      ${heading("فروع ينقصها الأكثر مبيعاً", "مقاسات من أكثر " + desk.hot + " صنفاً مبيعاً، رصيدها في الفرع أقل من " + desk.lim + " والمستودع عنده منها", html`<button class="iv-link" data-do="app.page" data-arg="short">كل النواقص ${arrow("next")}</button>`)}
      <div class="ivd-cards">${summary.slice(0, CARDS).map((s, i) => html`
        <article class="ivd-card${i === 0 ? " first" : ""}" data-key="${s.place}">
          <header><h3>${name(model.places[s.place].name)}</h3><span class="ivd-rank">${i + 1}</span></header>
          <p class="ivd-big"><strong>${comma(s.hotLines)}</strong><span>${sizesText(s.hotLines).replace(/^[\d,]+\s*/, "")} من الأكثر مبيعاً</span></p>
          ${meter(s.hotLines / top, "bad")}
          <ul>${s.hotCodes.slice(0, 3).map(code => html`<li data-notr><b>${model.codes.list[code]}</b> ${model.nameOf(code)}</li>`)}</ul>
          <footer><small>كل نواقصه: ${comma(s.lines)} ${sizesText(s.lines).replace(/^[\d,]+\s*/, "")}</small><button class="iv-btn small" data-do="home.branch" data-arg="${model.places[s.place].raw}">جهّز الطلب</button></footer>
        </article>`)}</div>
    </section>`;
}

/* ───────────── الأكثر مبيعاً ───────────── */

function topLists(app) {
  const { model, desk, state } = app, period = { days: state.home.days }, view = Object.assign({ period }, plain);
  const items = app.report({ rows: ["item"], values: ["sold"], branches: true, limit: TOP }, view), places = app.report({ rows: ["place"], values: ["sold", "share"], branches: true, limit: TOP }, view);
  const missing = shortBranches(model, desk), byPlace = new Map(shortSummary(model, desk).map(s => [s.place, s])), waiting = Array.from({ length: 6 }, () => html`<div class="ivd-row">${loadingLine("100%", "22px")}</div>`);
  const maxItem = items && items.rows.length ? items.rows[0].v[0] : 1, maxPlace = places && places.rows.length ? places.rows[0].v[0] : 1;
  return html`
    <section class="ivd-block">
      ${heading("الأكثر مبيعاً", "بالقطع بعد المرتجع، في كل الفروع", segment("home.days", PERIODS, state.home.days, "الفترة"))}
      <div class="ivd-two">
        <div class="iv-card ivd-list"><h3>${icon("star")}الأصناف</h3>
          ${!items ? waiting : items.rows.map((row, i) => { const code = row.ids[0], short = missing[code]; return html`
            <div class="ivd-row" data-key="${code}">
              <span class="ivd-n">${i + 1}</span>${photo(app, code)}
              ${codeButton(app, code)}
              <span class="ivd-val">${meter(row.v[0] / maxItem)}<b>${comma(row.v[0])}</b></span>
              ${short > 0 ? html`<button class="ivd-tag bad" data-do="app.item" data-arg="${model.codes.list[code]}" data-tip="${"فروع ينقصها مقاس منه والمستودع عنده"}">ناقص في ${comma(short)}</button>` : html`<span class="ivd-tag good">متوفر</span>`}
            </div>` })}
          ${items && !items.rows.length && html`<p class="iv-none">لا مبيعات في هذه الفترة.</p>`}
        </div>
        <div class="iv-card ivd-list"><h3>${icon("store")}الفروع</h3>
          ${!places ? waiting : places.rows.map((row, i) => { const place = row.ids[0], s = byPlace.get(place); return html`
            <div class="ivd-row" data-key="${place}">
              <span class="ivd-n">${i + 1}</span>
              <button class="ivd-code" data-do="home.sales" data-arg="${model.places[place].raw}"><b>${name(model.places[place].name)}</b><span>${row.v[1] === null ? "" : html`${(row.v[1] * 100).toFixed(1)}% من مبيعات الشركة`}</span></button>
              <span class="ivd-val">${meter(row.v[0] / maxPlace)}<b>${comma(row.v[0])}</b></span>
              ${s && s.hotLines > 0 ? html`<button class="ivd-tag bad" data-do="home.branch" data-arg="${model.places[place].raw}" data-tip="${"مقاسات ناقصة من الأكثر مبيعاً"}">ينقصه ${comma(s.hotLines)}</button>` : html`<span class="ivd-tag good">مكتمل</span>`}
            </div>` })}
        </div>
      </div>
    </section>`;
}

/* ───────────── قرارات تنتظر ───────────── */

function decisions(app) {
  const { model, desk } = app, rows = codeRows(model, desk).filter(row => !row.hidden), live = deskIndex(model, desk).live.length;
  const out = rows.filter(row => row.wh <= 0 && row.sold30 > 0).sort((a, b) => b.sold30 - a.sold30);
  const piled = rows.filter(row => row.wh >= desk.pile && row.missing.length * 2 >= live).sort((a, b) => b.wh - a.wh);
  const slips = pendingSlips(model, OLD_SLIP).filter(s => model.today - s.day >= 3);
  const card = (key, mark, tone, count, title, note, list, action, arg, button) => html`
    <article class="ivd-todo ${tone}" data-key="${key}">
      <header><span class="ivd-mark">${icon(mark)}</span><div><strong>${comma(count)}</strong><h3>${title}</h3></div></header>
      <p>${note}</p>
      <ul>${list}</ul>
      ${count > 0 && html`<button class="iv-link" data-do="${action}" data-arg="${arg}">${button} ${arrow("next")}</button>`}
    </article>`;
  const codeLine = (row, text) => html`<li data-notr><b>${model.codes.list[row.code]}</b> ${model.nameOf(row.code)}<em>${text}</em></li>`;
  return html`
    <section class="ivd-block">
      ${heading("قرارات تنتظر", "ثلاثة أشياء يضيع بسببها بيع أو يتعطّل بها رصيد")}
      <div class="ivd-three">
        ${card("out", "cart", "bad", out.length, "نفد من المستودع وما زال يُباع", "أصناف بيعت في آخر 30 يوماً ورصيد المستودع منها صفر: قرار شراء.", out.slice(0, 3).map(row => codeLine(row, "بيع " + comma(row.sold30))), "home.go", "purch", "افتح المشتريات")}
        ${card("pile", "boxes", "warn", piled.length, "متكدّس في المستودع ولم يصل الفروع", "في المستودع " + comma(desk.pile) + " قطعة أو أكثر، ونصف الفروع على الأقل ليس عنده منها.", piled.slice(0, 3).map(row => codeLine(row, comma(row.wh) + " في المستودع")), "home.go", "piles:idle", "افتح التكدّس")}
        ${card("slip", "clock", "calm", slips.length, "سندات تأخر استلامها", "أُرسلت قبل 3 أيام أو أكثر ولم يستلمها الفرع في النظام.", slips.slice(0, 3).map(s => html`<li><b>${name(model.places[s.to].name)}</b><em>${piecesText(s.qty)} · منذ ${countWord(model.today - s.day, "يوم", "يومين", "أيام", "يوماً")}</em></li>`), "home.go", "slips", "افتح السندات")}
      </div>
    </section>`;
}

/* ───────────── الصفحة ───────────── */

export function view(app) {
  return html`${hero(app)}${alertCards(app)}${shortCards(app)}${topLists(app)}${decisions(app)}`;
}

export const actions = {
  days(app, n) { app.state.home.days = +n; app.redraw() },
  branch(app, raw) { app.openBranch(raw) },
  sales(app, raw) { app.open("sales", { sales: Object.assign({}, app.state.sales, { places: [raw], by: "" }) }) },
  alert(app, id) { app.open("alerts", { alerts: Object.assign({}, app.state.alerts, { focus: id }) }) },
  go(app, where) {
    const [page, arg] = where.split(":");
    if (page === "slips") { app.open("slips", { slips: slipsWaiting() }); return }
    if (page === "sales") { app.open("sales", { sales: Object.assign({}, app.state.sales, { period: { days: arg === "day" ? 1 : arg === "week" ? 7 : 30 } }) }); return }
    if (page === "piles") { app.open("piles", { piles: Object.assign({}, app.state.piles, { only: arg || "" }) }); return }
    app.go(page);
  }
};

export const start = () => ({ days: 30 });
