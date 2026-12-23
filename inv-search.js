/*
  inv-search.js — خانة البحث: كود أو فرع أو مورد يُفتح مباشرة، وأي سؤال يذهب إلى ذيب.

  السؤال المفهوم يفتح صفحة بفلاترها. وكلمة لا يعرفها تُعرض هنا مع أقرب الأسماء إليها قبل أي جواب.
*/

import { suggest, understand } from "./inv-ask.js";
import { valuesOf } from "./inv-filters.js";
import { toIso } from "./inv-model.js";
import { comma, countWord, READY } from "./inv-report.js";
import { html, icon, name } from "./inv-ui.js";

const KINDS = { place: "فرع", vendor: "مورد", dept: "قسم", name: "أصناف" };
const search = { text: "", open: false, index: -1, problem: null, teaching: "" };

/** وجه ذيب: من يتكلم في الصفحة */
export const face = pose => html`<span class="iv-face" aria-hidden="true"><img src="theeb/theeb-${pose || "02-idle"}.webp" alt="" draggable="false"></span>`;

/* ───────────── ما يظهر تحت الخانة ───────────── */

/** أسئلة من بيانات اليوم نفسها، تعلّم المستخدم ما يمكن أن يسأله */
export function examples(app) {
  const places = valuesOf(app, "place").filter(x => app.model.places[x.id].kind === "br").sort((a, b) => b.sold - a.sold), items = valuesOf(app, "item"), at = i => places[i] ? places[i].label : "";
  return [
    "لماذا تغيّرت المبيعات",
    items[0] && "أين يتوفر " + items[0].text,
    "ماذا نشتري",
    at(1) && "كيف حال " + at(1),
    "الأصناف التي بيعها يزيد"
  ].filter(Boolean);
}

function rowsOf(app) {
  const text = search.text.trim();
  if (!text) return app.lexicon.pinned.slice(0, 6).map(q => ({ kind: "ask", title: q, pinned: true })).concat(examples(app).slice(0, app.lexicon.pinned.length ? 2 : 5).map(q => ({ kind: "ask", title: q })));
  const sold = app.model.memo("soldByItem", () => new Map(valuesOf(app, "item").map(x => [x.id, x.sold]))), found = suggest(app.model, text, id => sold.get(id) || 0).map(x => x.kind === "item" ? Object.assign({ sold: sold.get(app.model.codes.find(x.value)) || 0 }, x) : x);
  const ask = { kind: "ask", title: text, own: true };
  return /^\S+$/.test(text) && found.length ? found.concat(ask) : [ask].concat(found);
}

function rowView(app, row, i) {
  const attrs = html`role="option" id="inv-s${i}" aria-selected="${i === search.index}" data-do="search.pick" data-arg="${i}"`;
  if (row.kind === "ask") return html`<button ${attrs}>${row.own ? face("04-search") : icon(row.pinned ? "pin" : "search")}<span>${row.own && html`<small>اسأل ذيب</small> `}<span data-notr>${row.title}</span></span></button>`;
  return html`<button ${attrs}>${row.kind === "item" ? html`<span class="pim" data-pimg="${row.value}"></span>` : ""}<span data-notr><b>${row.title}</b>${row.sub && html` <small>${row.sub}</small>`}</span><em>${row.kind === "item" ? row.sold > 0 && comma(row.sold) : row.count ? countWord(row.count, "صنف واحد", "صنفان", "أصناف", "صنفاً") : KINDS[row.kind]}</em></button>`;
}

/** كلمات لم تُفهم: أقرب الأسماء، أو تجاهلها، أو تعليم ذيب معناها */
function problemView() {
  const { words, answer } = search.problem;
  return html`
    <div class="iv-ask">
      ${face("06-confused")}
      <div>
        ${!words.length && html`<p>لم أفهم السؤال. اكتب ما تريد أن تعرفه ومعه كود أو فرع أو مورد، مثل «مبيعات الملقا الشهر الماضي».</p>`}
        ${words.map((x, i) => html`
          <p>لم أفهم ${name("«" + x.word + "»")}${x.guesses.length ? "، هل تقصد:" : "."}</p>
          <div class="iv-row">${x.guesses.map((g, j) => html`<button class="iv-chip" data-do="search.guess" data-arg="${i}|${j}" data-notr>${g.text}</button>`)}${search.teaching !== x.word && html`<button class="iv-btn small quiet" data-do="search.teach" data-arg="${x.word}">علّمني معناها</button>`}</div>
          ${search.teaching === x.word && html`<div class="iv-row"><input type="text" id="inv-teach" maxlength="80" placeholder="مثال: مبيعات" aria-label="معنى الكلمة"><button class="iv-btn small" data-do="search.learn">احفظ</button></div><small>اكتبها بكلمة أفهمها، أو اتركها فارغة لأتجاهلها دائماً. يتعلّمها كل من يستخدم القسم.</small>`}`)}
        ${words.length > 0 && answer.page && html`<button class="iv-btn small" data-do="search.anyway">تجاهلها وأجب</button>`}
      </div>
    </div>`;
}

export function searchBox(app) {
  const open = search.open && !!app.model, rows = open && !search.problem ? rowsOf(app) : [];
  return html`
    <div class="iv-find${open ? " open" : ""}">
      <label>${icon("search")}<input id="inv-find" type="search" data-in="search.type" value="${search.text}" placeholder="ابحث بكود أو فرع، أو اسأل ذيب" aria-label="ابحث أو اسأل ذيب" autocomplete="off" enterkeyhint="search" maxlength="200" role="combobox" aria-expanded="${open}" aria-controls="inv-found"></label>
      ${open && html`<div class="iv-found" id="inv-found" role="listbox">${search.problem ? problemView() : html`${!search.text.trim() && html`<p class="iv-cap">جرّب أن تسأل</p>`}${rows.map((row, i) => rowView(app, row, i))}`}</div>`}
    </div>`;
}

/* ───────────── السؤال ───────────── */

const optionsFor = app => ({ today: toIso(app.model.today), money: app.source.canMoney, taught: app.lexicon.words, aliases: app.source.settings.ov.filter(o => o && o.t === "a").map(o => ({ name: o.k, store: o.s })) });

/** نص الخانة. الرسم لا يلمس خانة يكتب فيها المستخدم، فتُكتب هنا مباشرة */
function setText(text) {
  const input = document.getElementById("inv-find");
  search.text = text;
  if (input) input.value = text;
}

/** يجيب، أو يعرض ما لم يفهمه */
export function ask(app, question) {
  const text = question.trim();
  if (!text || !app.model) return;
  const answer = understand(app.model, text, optionsFor(app));
  setText(text); search.index = -1;
  if (answer.page && !answer.unknown.length) { setText(""); close(app); app.answer(answer, text); return }
  search.problem = { words: answer.unknown, answer }; search.open = true; search.teaching = "";
  app.lexicon.log(text, answer.page ? "p" : "q").catch(() => {});
  app.redrawTop();
}

/** خانة البحث تُفتح بأسئلتها الجاهزة من غير أن يكتب المستخدم شيئاً */
export function begin(app) {
  search.open = true; app.redrawTop();
  const input = document.getElementById("inv-find");
  if (input) input.focus({ preventScroll: true });
}

function close(app) {
  search.open = false; search.problem = null; search.index = -1;
  const input = document.getElementById("inv-find");
  if (input && document.activeElement === input) input.blur();
  app.redrawTop();
}

function choose(app, row) {
  if (row.kind === "ask") return ask(app, row.title);
  setText("");
  close(app);
  if (row.kind === "item") return app.openItem(row.value);
  if (row.kind === "place" && app.model.places[app.model.placeIds.get(row.value)].kind === "br") return app.openBranch(row.value);
  if (row.kind === "place") return app.openReport(READY.find(r => r.id === "b-dept"), { filters: { place: [row.value] } });       // المستودع: ما فيه
  app.go("items", { [row.kind]: [row.value] });
}

const replaceWord = (word, by) => search.text.split(/\s+/).map(w => w.replace(/[؟?،,.!]+$/, "") === word ? by : w).join(" ");

export const actions = {
  pick(app, arg) { const row = rowsOf(app)[+arg]; if (row) choose(app, row) },
  guess(app, arg) { const [i, j] = arg.split("|").map(Number), x = search.problem.words[i]; ask(app, replaceWord(x.word, x.guesses[j].word)) },
  anyway(app) { const { answer } = search.problem, text = search.text; setText(""); close(app); app.answer(answer, text) },
  teach(app, word) { search.teaching = word; app.redrawTop(); const input = document.getElementById("inv-teach"); if (input) input.focus() },
  learn(app) {
    const word = search.teaching, meaning = document.getElementById("inv-teach").value.trim(), text = search.text;
    app.lexicon.teach(word, meaning).catch(() => app.toast("تعذّر حفظ الكلمة للجميع، تحقق من الاتصال"));
    app.lexicon.drop(text).catch(() => {});
    ask(app, text);
  }
};

export const inputs = {
  type(app, value) { search.text = value; search.open = true; search.problem = null; search.index = -1; app.redrawTop() }
};

/** الأسهم والإدخال والخروج داخل الخانة */
export function onKey(app, e) {
  if (e.target.id === "inv-teach" && e.key === "Enter") { e.preventDefault(); actions.learn(app); return }
  if (e.target.id !== "inv-find" || !app.model) return;
  if (e.key === "Escape") { close(app); return }
  if (e.key === "Enter") {
    e.preventDefault();
    const row = search.index >= 0 ? rowsOf(app)[search.index] : null, exact = app.model.codes.find(search.text.trim());
    if (row) choose(app, row); else if (exact >= 0 && app.model.skusOf(exact).length) choose(app, { kind: "item", value: app.model.codes.list[exact] }); else ask(app, search.text);
    return;
  }
  if ((e.key === "ArrowDown" || e.key === "ArrowUp") && search.open && !search.problem) {
    e.preventDefault();
    const count = rowsOf(app).length;
    search.index = (search.index + (e.key === "ArrowDown" ? 1 : count + (search.index < 0 ? 0 : -1))) % count;
    app.redrawTop();
  }
}

/** فتح القائمة عند الدخول للخانة، وقفلها عند الضغط خارجها */
export function onFocus(app, target) {
  const inside = target.closest && target.closest(".iv-find");
  if (target.id === "inv-find" && !search.open) { search.open = true; app.redrawTop() }
  else if (!inside && search.open) close(app);
}
