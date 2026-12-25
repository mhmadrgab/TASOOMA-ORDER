/*
  inv-desk-settings.js — إعدادات صفحات القرار: قواعد النواقص، وقائمة «أصناف غير موجودة في المستودع»، وصور المنتجات.

  القواعد تُحفظ في إعدادات القسم (عنصر sx) وتسري فوراً على اللوحة والنواقص والتكدّس. القائمة تُحفظ مضغوطة (عنصر gone).
  يراها كل من يفتح القسم، ويعدّلها الأدمن ومالك النظام (القاعدة في قاعدة البيانات).
*/

import { comma, countWord } from "./inv-report.js";
import { DESK_LIMITS, deskRules, goneKey, goneParts, shortSummary } from "./inv-desk.js";
import { closeSheet, html, icon, openSheet } from "./inv-ui.js";
import { saveError, says } from "./inv-parts.js";

const RULES = [
  ["lim", "الصنف ناقص إذا كان رصيد الفرع أقل من", "قطعة", "مقاس رصيده في الفرع أقل من هذا الرقم، والمستودع عنده منه، يظهر في النواقص."],
  ["hot", "«الأكثر مبيعاً» هي أعلى", "صنفاً", "تُبنى عليها بطاقات الفروع في اللوحة."],
  ["pile", "الصنف متكدّس إذا كان في المستودع", "قطعة أو أكثر", "تُبنى عليها بطاقة «متكدّس ولم يصل الفروع» في اللوحة."]
];
const PAGE = 50, LEVELS = ["", "الكود كله", "اللون كله", "مقاس واحد"];
const sizesText = n => countWord(n, "مقاس واحد", "مقاسان", "مقاسات", "مقاساً");
const fold = text => String(text || "").toLowerCase();

/* ───────────── قواعد النواقص ───────────── */

const draftOf = app => app.state.settings.desk || (app.state.settings.desk = {});
const valuesNow = app => Object.assign({}, app.desk, draftOf(app));
const linesOf = (app, rules) => shortSummary(app.model, rules).reduce((n, s) => n + s.lines, 0);

export function rulesCard(app) {
  const values = valuesNow(app), can = app.source.canSend, draft = deskRules({ ov: [Object.assign({ t: "sx" }, values)] }, app.desk.stale), changed = RULES.some(([id]) => draft[id] !== app.desk[id]);
  return html`
    ${says("النقص بسيط: مقاس رصيده في الفرع أقل من الحد، والمستودع عنده منه. غيّر الأرقام في أي وقت، فتتغيّر النواقص واللوحة فوراً عند الجميع.")}
    <section class="iv-card">
      ${RULES.map(([id, title, unit, note]) => html`<label class="iv-set"><div><b>${title}</b><small>${note} (من ${DESK_LIMITS[id][1]} إلى ${comma(DESK_LIMITS[id][2])})</small></div><span class="iv-row"><input type="text" inputmode="numeric" maxlength="5" data-in="desk.rule" data-id="${id}" value="${values[id]}"${!can && html` disabled`}><span class="iv-unit">${unit}</span></span></label>`)}
      ${changed && html`<p class="iv-lead">بهذه القواعد: ${sizesText(linesOf(app, draft))} ناقصة في الفروع يغطيها المستودع (الآن ${comma(linesOf(app, app.desk))}).</p>`}
      ${can && html`<footer>${changed && html`<button class="iv-btn" data-do="desk.saveRules">احفظ القواعد</button><button class="iv-btn quiet" data-do="desk.undoRules">تراجع</button>`}<button class="iv-link" data-do="desk.resetRules">القواعد الأصلية</button></footer>`}
    </section>`;
}

/* ───────────── أصناف غير موجودة ───────────── */

const goneState = app => app.state.settings.gone || (app.state.settings.gone = { q: "", add: "", shown: PAGE });

/** نص المستخدم أو ملفه ← مفاتيح: سطر لكل صنف «كود» أو «كود، لون» أو «كود، لون، مقاس» */
export function parseGone(text) {
  const keys = [];
  String(text || "").split(/\r?\n/).forEach(line => {
    const parts = line.split(/\t|\||،|,|;/).map(part => part.trim().replace(/^"|"$/g, ""));
    while (parts.length && !parts[parts.length - 1]) parts.pop();
    if (!parts.length || !parts[0] || parts.length > 3 || /^(الكود|code)$/i.test(parts[0])) return;
    keys.push(goneKey(...parts));
  });
  return keys;
}

export function goneView(app) {
  const { model, source } = app, s = goneState(app), can = source.canSend, q = fold(s.q).trim(), all = Array.from(source.gone).map(key => ({ key, parts: goneParts(key) })).sort((a, b) => a.key < b.key ? -1 : 1);
  const rows = q ? all.filter(x => fold(x.parts.join(" ")).indexOf(q) >= 0) : all, shown = rows.slice(0, s.shown), count = level => all.filter(x => x.parts.length === level).length;
  const nameOf = code => { const id = model.codes.find(code); return id >= 0 ? model.nameOf(id) : "" };
  return html`
    ${says("ما تعلّمه هنا «غير موجود على رف المستودع» لا يظهر في نواقص أي فرع ولا في بطاقات اللوحة، حتى لو كان له رصيد في النظام. أعده متى وُجد.")}
    <section class="iv-card">
      <h2>القائمة الآن: ${comma(all.length)}</h2>
      <p class="iv-cap">${all.length ? html`${comma(count(1))} كود كامل · ${comma(count(2))} لون · ${comma(count(3))} مقاس` : "القائمة فارغة: كل ما في رصيد المستودع يُعتبر موجوداً."}</p>
      ${can && html`
        <label class="iv-set"><div><b>أضف صنفاً</b><small>سطر لكل صنف: الكود، أو الكود واللون، أو الكود واللون والمقاس (بينها فاصلة)</small></div></label>
        <textarea class="ivd-area" data-in="desk.goneAdd" rows="3" placeholder="41007، BLACK-G، XL" aria-label="أصناف غير موجودة" data-notr>${s.add}</textarea>
        <footer><button class="iv-btn" data-do="desk.goneAddSave"${!s.add.trim() && html` disabled`}>أضف إلى القائمة</button><label class="iv-btn quiet ivd-file">${icon("excel")}استيراد من ملف نصي<input type="file" accept=".txt,.csv,.tsv,text/plain" data-in="desk.goneFile"></label>${all.length > 0 && html`<button class="iv-link" data-do="desk.goneClearAsk">أفرغ القائمة</button>`}</footer>`}
    </section>
    ${all.length > 0 && html`
      <section class="iv-card">
        <label class="ivd-search">${icon("search")}<input type="search" data-in="desk.goneQ" value="${s.q}" placeholder="ابحث بكود أو لون أو مقاس" aria-label="ابحث في القائمة" maxlength="40"></label>
        <div class="ivd-gone">${shown.map(x => html`
          <div data-key="${x.key}"><span data-notr><b>${x.parts[0]}</b> ${nameOf(x.parts[0])}${x.parts[1] !== undefined && html` · ${x.parts[1] || "بلا لون"}`}${x.parts[2] !== undefined && html` · ${x.parts[2] || "—"}`}</span><small>${LEVELS[x.parts.length]}</small>${can && html`<button class="iv-link" data-do="desk.goneBack" data-arg="${x.key}">${icon("undo")}موجود</button>`}</div>`)}</div>
        ${rows.length > shown.length && html`<button class="iv-link ivd-more" data-do="desk.goneMore">عرض ${comma(Math.min(PAGE, rows.length - shown.length))} أخرى (بقي ${comma(rows.length - shown.length)})</button>`}
        ${!rows.length && html`<p class="iv-none">لا شيء يطابق البحث.</p>`}
      </section>`}`;
}

/* ───────────── صور المنتجات ───────────── */

export function photosView(app) {
  const library = window.__tzPimg, total = app.model.codes.size, have = library && library.n ? library.n() : 0, open = app.ctx && app.ctx.photos;
  return html`
    ${says("صورة لكل كود تظهر بجانب اسمه في النواقص والتكدّس وحركة الأصناف واللوحة، وعند الفروع في ورقة الطلب.")}
    <section class="iv-card ivd-photos">
      <span class="ivd-mark">${icon("image")}</span>
      <div><h2>${have ? html`${comma(have)} كود له صورة` : "لم تُرفع صور بعد"}</h2><p class="iv-cap">من ${comma(total)} كوداً في المخزون. اسم ملف الصورة = كود الصنف (مثل 41007.jpg)، وتُرفع صورة أو مجلداً كاملاً مرة واحدة.</p></div>
      ${open ? html`<button class="iv-btn" data-do="desk.photos">${icon("image")}ارفع صور المنتجات</button>` : html`<small>الرفع من ⚙ إعدادات اللوحة ← صور الأصناف (للأدمن ومالك النظام).</small>`}
    </section>`;
}

/* ───────────── الأفعال ───────────── */

async function save(app, job, text) {
  try { await job(); app.toast(text); return true }
  catch (error) { app.toast(saveError(error, "التعديل للأدمن ومالك النظام")); return false }
  finally { app.redraw() }
}

function addKeys(app, keys) {
  const fresh = keys.filter(key => !app.source.gone.has(key));
  if (!keys.length) { app.toast("لم أجد صنفاً في النص: سطر لكل صنف، وبين الكود واللون والمقاس فاصلة"); return Promise.resolve(false) }
  if (!fresh.length) { app.toast("كلها موجودة في القائمة"); return Promise.resolve(false) }
  return save(app, () => app.source.saveGone(set => fresh.forEach(key => set.add(key))), "أُضيف " + comma(fresh.length) + " إلى القائمة، واختفت من النواقص");
}

export const actions = {
  async saveRules(app) { if (await save(app, () => app.source.saveDesk(deskRules({ ov: [Object.assign({ t: "sx" }, valuesNow(app))] }, app.desk.stale)), "حُفظت القواعد، وتغيّرت النواقص على أساسها")) { app.state.settings.desk = {}; app.redraw() } },
  undoRules(app) { app.state.settings.desk = {}; app.redraw() },
  resetRules(app) { const base = {}; Object.keys(DESK_LIMITS).forEach(id => { base[id] = DESK_LIMITS[id][0] }); app.state.settings.desk = base; app.redraw() },
  async goneAddSave(app) { const s = goneState(app); if (await addKeys(app, parseGone(s.add))) { s.add = ""; app.redraw() } },
  goneBack(app, key) { save(app, () => app.source.saveGone(set => set.delete(key)), "عاد إلى النواقص") },
  goneMore(app) { goneState(app).shown += PAGE; app.redraw() },
  goneClearAsk(app) {
    openSheet(() => html`<header><h2>إفراغ القائمة؟</h2></header><p class="iv-lead">كل الأصناف المعلَّمة «غير موجود» (${comma(app.source.gone.size)}) ترجع وتظهر في نواقص الفروع.</p><footer><button class="iv-btn danger" data-focus data-do="desk.goneClear">أفرغ القائمة</button><button class="iv-btn quiet" data-do="desk.closeSheet">إلغاء</button></footer>`);
  },
  closeSheet() { closeSheet() },
  goneClear(app) { closeSheet(); save(app, () => app.source.saveGone(set => set.clear()), "أُفرغت القائمة") },
  photos(app) { app.ctx.photos() }
};

export const inputs = {
  rule(app, value, el) { draftOf(app)[el.getAttribute("data-id")] = value; app.redraw() },
  goneAdd(app, value) { goneState(app).add = value; app.redraw() },
  goneQ(app, value) { Object.assign(goneState(app), { q: value, shown: PAGE }); app.redraw() },
  goneFile(app, value, el) {
    const file = el.files && el.files[0];
    if (!file) return;
    if (file.size > 2e6) { app.toast("الملف أكبر من المتوقع (2 ميجا)"); el.value = ""; return }
    const reader = new FileReader();
    reader.onload = () => { addKeys(app, parseGone(String(reader.result || ""))); el.value = "" };
    reader.onerror = () => app.toast("تعذّرت قراءة الملف");
    reader.readAsText(file);
  }
};
