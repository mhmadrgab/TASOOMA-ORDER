/*
  inv-picker.js — قائمة اختيار متعدد ببحث، تستعملها الفلاتر ونموذج التنبيه.

    openPicker(anchor, { values, chosen, change, hint })
      values()        [{ text, label, sub, sold }] بترتيب العرض
      chosen()        النصوص المختارة الآن
      change(list)    يُنادى مع كل ضغطة
      hint            ما يُكتب داخل خانة البحث
*/

import { comma } from "./inv-report.js";
import { html, icon, openMenu, redrawMenu } from "./inv-ui.js";
import { plainArabic } from "./sheets.js";

const SHOWN = 80, SEARCH_FROM = 9;
const picker = { options: null, search: "", first: [] };

/** المختار وقت الفتح يبقى أول القائمة، فلا تقفز السطور مع كل ضغطة */
export function showPicker(options) { Object.assign(picker, { options, search: "", first: options.chosen().slice() }) }

export function openPicker(anchor, options) { showPicker(options); openMenu(anchor, pickerView) }

function matching(list, search) {
  const words = plainArabic(search).trim().split(/\s+/).filter(Boolean);
  return words.length ? list.filter(x => { const text = plainArabic([x.label, x.sub, x.text].join(" ")); return words.every(word => text.indexOf(word) >= 0) }) : list;
}

export function pickerView() {
  const { options, search, first } = picker, chosen = options.chosen(), all = options.values(), found = matching(all, search);
  const list = first.map(text => found.find(x => x.text === text)).filter(Boolean).concat(found.filter(x => first.indexOf(x.text) < 0)), shown = list.slice(0, SHOWN);
  return html`
    ${all.length > SEARCH_FROM && html`<label class="iv-search">${icon("search")}<input type="search" data-focus data-in="picker.search" value="${search}" placeholder="${options.hint || "بحث"}" aria-label="بحث في القائمة"></label>`}
    <div class="iv-list" role="listbox" aria-multiselectable="true">
      ${shown.map(x => html`<button role="option" aria-selected="${chosen.indexOf(x.text) >= 0}" data-key="${x.text}" data-do="picker.toggle" data-arg="${x.text}"><i class="iv-box">${icon("check")}</i><span data-notr>${x.label}${x.sub && html` <small>${x.sub}</small>`}</span>${x.sold > 0 && html`<em>${comma(x.sold)}</em>`}</button>`)}
      ${!shown.length && html`<p class="iv-none">لا يوجد ما يطابق البحث.</p>`}
      ${list.length > SHOWN && html`<p class="iv-none">اكتب في البحث لترى الباقي (${comma(list.length - SHOWN)}).</p>`}
    </div>
    <footer>${chosen.length > 0 && html`<button class="iv-link" data-do="picker.clear">مسح الاختيار</button>`}<button class="iv-btn small" data-do="app.close">تم</button></footer>`;
}

export const actions = {
  toggle(app, text) {
    const now = picker.options.chosen();
    picker.options.change(now.indexOf(text) >= 0 ? now.filter(x => x !== text) : now.concat([text]));
    redrawMenu();
  },
  clear() { picker.options.change([]); redrawMenu() }
};

export const inputs = { search(app, value) { picker.search = value; redrawMenu() } };
