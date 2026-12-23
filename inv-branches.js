/*
  inv-branches.js — الفروع: كل فرع في سطر بأرقام تُقارن بعدل، وصفحة لكل فرع تقول ما يحتاجه الآن.

  المبيعات تتبع الفترة في الشريط. التوفّر والرصيد والنواقص = الآن.
*/

import { barCell } from "./inv-chart.js";
import { absentHere, agedSlips, branchCards, branchIssues, branchSentence, companyAvailability, ONLINE, peersOf } from "./inv-branch-card.js";
import { itemLives } from "./inv-life.js";
import { bigText, cellText, change, changeText, comma, compareShort, countWord, READY, UNIT_WORDS } from "./inv-report.js";
import { arrow, html, icon, loadingLine, name, rich, roomInCard } from "./inv-ui.js";
import { itemTitle, photo, says } from "./inv-parts.js";
import { salesTrend } from "./inv-summary.js";
import { isNewPlace } from "./inv-why.js";

const pct = value => value === null || value === undefined ? "—" : cellText(value, "pct");
const NEAR = 0.05;                                      // فرق أقل من هذا عن الفرع الأوسط لا يُلوَّن

/** كل فرع: بطاقته وأرقام مبيعاته في الفترة ومشكلاته. null وهي تُحمَّل */
export function branchFacts(app) {
  const { model, rules } = app, money = app.source.canMoney, id = money ? "amt" : "sold", view = { period: app.view.period, compare: app.view.compare || "year", filters: {} };
  const sales = app.report({ rows: ["place"], values: money ? [id, "retRate"] : [id] }, view), bills = app.report({ rows: ["place"], values: ["perBill"], compare: "" }, view);
  if (!sales) return null;
  return model.memo("branchFacts:" + JSON.stringify([view, money, !!bills]), () => {
    const perBill = new Map(bills ? bills.rows.map(row => [row.ids[0], row.v[0]]) : []), extra = new Map();
    sales.rows.forEach(row => { const fresh = sales.past && isNewPlace(model, sales.past, row.ids[0]); extra.set(row.ids[0], { sales: row.v[0] || 0, fresh: !!fresh, growth: row.was && !fresh ? change(row.v[0], row.was[0]) : null, retRate: money ? row.v[1] : null, perBill: perBill.get(row.ids[0]) || null }) });
    const cards = branchCards(model, rules).map(card => agedSlips(card, model.today)), peers = peersOf(cards, extra), none = { sales: 0, fresh: false, growth: null, retRate: null, perBill: null };
    const list = cards.map(card => { const x = extra.get(card.place) || none; return Object.assign({ card, name: model.places[card.place].name, raw: model.places[card.place].raw, availability: card.availability, ready: card.ready, idle: card.on ? card.idle / card.on : 0, issues: branchIssues(card, x, peers, compareShort(view.compare)) }, x) });
    return { list, peers, unit: money ? "sar" : "pcs", compare: view.compare };
  });
}

/* ───────────── كل الفروع ───────────── */

const COLUMNS = [["sales", "المبيعات"], ["growth", "التغيّر"], ["availability", "يتوفر من الطلب"], ["idle", "الراكد"], ["ready", "جاهز للإرسال"]];

/** ما يميّز هذا الفرع: أهم مشكلة غير الإرسال، فالإرسال له عموده */
const special = b => b.issues.find(issue => issue.id !== "send" && issue.id !== "buy");
const tone = (value, middle, up) => value === null || middle === null || Math.abs(value - middle) < NEAR ? "" : (value > middle) === up ? "iv-good" : "iv-bad";

function sorted(app, list) {
  const { by, down } = app.state.branches, sign = down ? -1 : 1, value = b => b[by];
  return list.slice().sort((a, b) => (value(a) === null) - (value(b) === null) || sign * (value(a) - value(b)) || b.sales - a.sales);
}

export function view(app) {
  const facts = branchFacts(app);
  if (!facts) return waitingRows();
  const { peers, unit } = facts, rows = sorted(app, facts.list), { by, down } = app.state.branches, whole = companyAvailability(app.model, app.rules), weak = facts.list.filter(b => b.availability !== null).sort((a, b) => a.availability - b.availability)[0];
  return html`
    ${says(whole === null ? "لا بيانات كافية عن الفروع بعد." : "يجد الزبائن في الفروع " + pct(whole) + " مما يطلبونه. " + (weak ? "الأقل " + isolateName(weak.name) + " (" + pct(weak.availability) + ")، والفرع الأوسط " + pct(peers.availability) + "." : ""), "", app.state.asked)}
    <section class="iv-card flush">
      <table class="iv-table iv-stack iv-branches">
        <thead><tr><th>الفرع</th>${COLUMNS.map(([id, title]) => html`<th class="n" aria-sort="${by === id ? down ? "descending" : "ascending" : "none"}"${TIPS[id] && html` data-tip="${TIPS[id]}"`}><button data-do="branches.sort" data-arg="${id}">${title}${by === id && icon(down ? "down" : "up")}</button></th>`)}<th>انتبه إلى</th></tr></thead>
        <tbody>${rows.map(b => { const issue = special(b); return html`
          <tr data-key="${b.card.place}" data-do="branches.open" data-arg="${b.raw}">
            <td><button class="iv-name"><b>${name(b.name)}</b></button></td>
            <td class="n strong" data-label="المبيعات">${short(b.sales, unit)}</td>
            <td class="n" data-label="التغيّر">${b.growth === null ? html`<span class="iv-nil">${b.fresh ? "فرع جديد" : "—"}</span>` : html`<span class="iv-delta ${b.growth < 0 ? "less" : "more"}">${changeText(b.growth)}</span>`}</td>
            <td class="n iv-meter" data-label="يتوفر">${b.availability !== null && html`${barCell(b.availability)}<span class="${tone(b.availability, peers.availability, true)}">${pct(b.availability)}</span>`}</td>
            <td class="n" data-label="الراكد"><span class="${tone(b.idle, peers.idle, false)}">${pct(b.idle)}</span></td>
            <td class="n" data-label="جاهز للإرسال">${b.ready ? comma(b.ready) : html`<span class="iv-nil">0</span>`}</td>
            <td>${issue ? rich(issue.text) : html`<span class="iv-nil">—</span>`}</td>
          </tr>` })}</tbody>
      </table>
    </section>`;
}

const TIPS = {
  availability: "من كل 100 قطعة نتوقع أن تُطلب من الفرع\nكم قطعة مقاسها موجود عنده الآن",
  idle: "نسبة رصيد الفرع التي لم تُبع عنده منذ 60 يوماً",
  ready: "قطع ينقصها الفرع ولها مصدر الآن: المستودع أو فرع عنده فائض"
};
const isolateName = text => "\u2068" + text + "\u2069";
const short = (value, unit) => { const text = bigText(value, unit); return html`${text.number}${text.word && html` <small>${text.word}</small>`}` };
const waitingRows = () => html`<section class="iv-card">${Array.from({ length: 10 }, () => html`<div class="iv-line">${loadingLine("100%", "30px")}</div>`)}</section>`;

/* ───────────── صفحة الفرع ───────────── */

const tile = (title, value, note) => html`<div class="iv-num"><span>${title}</span><strong><b>${value}</b></strong><em>${note}</em></div>`;

const ISSUE_ICON = { weak: "search", send: "truck", late: "calendar", fall: "line", idle: "store", returns: "refresh", bill: "bars", buy: "plus" };

function itemRows(app, rows, text) {
  return rows.map(row => html`<button class="iv-line" data-key="${row.code}" data-do="app.item" data-arg="${app.model.codes.list[row.code]}">${photo(app, row.code)}<span class="iv-name">${itemTitle(app, row.code)}</span><small>${text(row)}</small></button>`);
}

export function branchView(app) {
  const facts = branchFacts(app);
  if (!facts) return waitingRows();
  const { model, rules } = app, { peers, unit } = facts, b = facts.list.find(x => x.raw === app.state.branch) || facts.list.find(x => x.card.code === ONLINE) || facts.list[0];
  if (!b) return html`<section class="iv-card"><p class="iv-none">لا توجد فروع في البيانات.</p></section>`;
  const { card } = b, issues = b.issues.some(x => x.id === "send") ? b.issues.filter(x => x.id !== "weak") : b.issues, view = Object.assign({}, app.view, { filters: { place: [b.raw] } }), best = app.report({ rows: ["item"], values: ["sold", "on"], limit: 8, compare: "" }, view), absent = absentHere(model, rules, itemLives(model, rules), card.place), middle = value => value === null || value === undefined ? "" : "الفرع الأوسط " + value;
  const total = short(b.sales, unit), last = b.perBill !== null ? tile("القطع في الفاتورة", cellText(b.perBill, "dec"), middle(peers.perBill === null ? null : cellText(peers.perBill, "dec"))) : b.retRate !== null ? tile("المرتجع", pct(b.retRate), middle(pct(peers.retRate))) : tile("الراكد", pct(b.idle), middle(pct(peers.idle)));
  return html`
    <div class="iv-title"><h1 class="iv-choose"><select data-in="branches.pick" aria-label="اختر الفرع">${facts.list.slice().sort((x, y) => y.sales - x.sales).map(x => html`<option value="${x.raw}"${x === b && html` selected`} data-notr>${x.name}</option>`)}</select></h1></div>
    ${says(branchSentence(model, card, b, peers, issues, compareShort(facts.compare)), issues.length ? "09-point" : "05-found", app.state.asked)}
    <section class="iv-card">
      <div class="iv-nums still four">
        ${tile("المبيعات", html`${total} <small>${UNIT_WORDS[unit]}</small>`, b.growth === null ? b.fresh ? "فرع جديد، لا سنة سابقة كاملة" : "" : html`<span class="iv-delta ${b.growth < 0 ? "less" : "more"}">${changeText(b.growth)}</span> ${compareShort(facts.compare)}`)}
        ${tile("يتوفر من الطلب", pct(b.availability), middle(pct(peers.availability)))}
        ${tile("الرصيد يكفي", card.days === null ? "—" : html`${cellText(card.days, "days")} <small>يوماً</small>`, middle(peers.days === null ? null : cellText(peers.days, "days")))}
        ${last}
      </div>
      ${salesTrend(app, unit === "sar" ? "amt" : "sold", Object.assign({}, view, { compare: facts.compare }), roomInCard())}
    </section>
    <section class="iv-card" data-key="issues"><h2>ما يحتاجه الآن</h2>
      <div class="iv-todo plain">${issues.map(x => html`<button data-key="${x.id}" data-do="branches.fix" data-arg="${x.go}">${icon(ISSUE_ICON[x.id])}<span>${rich(x.text)}<small>${rich(x.note)}</small></span>${arrow("next")}</button>`)}${!issues.length && html`<p class="iv-none">لا يحتاج شيئاً الآن.</p>`}</div>
    </section>
    <div class="iv-cols">
      <section class="iv-card"><h2>الأكثر مبيعاً عنده</h2><div class="iv-lines">${best ? best.rows.length ? itemRows(app, best.rows.map(row => ({ code: row.ids[0], sold: row.v[0], on: row.v[1] })), row => html`باع ${comma(row.sold)}، ${row.on > 0 ? "وعنده " + comma(row.on) : html`<b class="iv-bad">ولا رصيد عنده</b>`}`) : html`<p class="iv-none">لا بيع في هذه الفترة.</p>` : loadingLine("100%", "200px")}</div>
        <button class="iv-link" data-do="branches.all">كل أصناف الفرع</button></section>
      <section class="iv-card"><h2>يُباع في الفروع ولا يوجد عنده<small>أصناف لم يبعها ولا رصيد له منها</small></h2><div class="iv-lines">${absent.length ? itemRows(app, absent.slice(0, 8), row => html`${countWord(Math.round(row.now / row.sells), "قطعة واحدة", "قطعتان", "قطع", "قطعة")} لكل فرع في 4 أسابيع${row.onWh > 0 && html`، والمستودع عنده ${comma(row.onWh)}`}`) : html`<p class="iv-none">عنده كل ما يُباع في أغلب الفروع.</p>`}</div></section>
    </div>`;
}

/* ───────────── الأفعال ───────────── */

export const actions = {
  sort(app, id) { const s = app.state.branches; app.state.branches = { by: id, down: s.by === id ? !s.down : id !== "growth" && id !== "availability" }; app.redraw() },
  open(app, raw) { app.open("branch", { branch: raw }) },
  all(app) { app.go("items", { place: [app.state.branch] }) },
  /** كل مشكلة تفتح مكان حلها، محصوراً في هذا الفرع */
  fix(app, id) {
    const filters = { place: [app.state.branch] }, open = report => app.openReport(READY.find(r => r.id === report), { filters });
    if (id === "needs") app.open("needs", { view: Object.assign({}, app.state.view, { filters }), needs: Object.assign({}, app.state.needs, { place: app.state.branch, open: {} }) });
    else if (id === "why") app.open("why", { view: Object.assign({}, app.state.view, { filters }) });
    else open({ slips: "m-slip", idle: "b-dead", returns: "s-ret", bills: "f-hour" }[id]);
  }
};
export const inputs = { pick(app, raw) { app.state.branch = raw; app.redraw() } };
export const start = () => ({ by: "sales", down: true });
