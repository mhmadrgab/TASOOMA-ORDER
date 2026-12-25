/*
  inv-parts.js — قطع تتكرر في الصفحات: صورة الصنف، واسمه، وجملة ذيب.
*/

import { html, icon, name, rich } from "./inv-ui.js";
import { face } from "./inv-search.js";

const photos = () => window.__tzPimg;

/** صورة الصنف. لو لا صور في المكتبة لا يُحجز لها مكان */
export function photo(app, codeId) {
  const code = app.model.codes.list[codeId], library = photos();
  if (!library || !library.n()) return "";
  return library.has(code) ? html`<span class="iv-photo"><span class="pim" data-pimg="${code}"></span></span>` : html`<span class="iv-photo"></span>`;
}

/** في قائمة «الأكواد المهمة» من الإعدادات */
export const isImportant = (app, codeId) => app.model.important.has(String(app.model.codes.list[codeId]).toUpperCase());

/** «41007 فروة دبل فيس»: الكود أوضح من الاسم لأنه ما يُبحث به */
export const itemTitle = (app, codeId) => html`<span data-notr><b>${app.model.codes.list[codeId]}</b> ${app.model.nameOf(codeId)}${isImportant(app, codeId) && icon("star")}</span>`;

/** ما يقوله ذيب عن الصفحة: جملة واحدة، وفوقها السؤال لو جاءت من سؤال (كود وحده ليس سؤالاً) */
export function says(text, pose, question) {
  return html`<div class="iv-says">${face(pose)}<div>${/\s/.test(question || "") && html`<small>${name(question)}</small>`}<h1>${typeof text === "string" ? rich(text) : text}</h1></div></div>`;
}

/** رسالة فشل الحفظ في إعدادات القسم المشتركة */
export const saveError = (error, denied) => error && error.code === "permission-denied" ? denied : error && error.code === "full" ? "إعدادات القسم ممتلئة، أزل اسماً أو تقريراً محفوظاً أولاً" : "تعذّر الحفظ، حاول مرة أخرى";

/* ───────────── قطع صفحات القرار (ivd-) ───────────── */

/** رقم كبير بعنوانه وما يشرحه. tone: bad · warn · good */
export const stat = (label, value, note, tone) => html`<div class="ivd-stat${tone ? " " + tone : ""}"><small>${label}</small><strong>${value}</strong>${note && html`<em>${note}</em>`}</div>`;

/** اختيار واحد من عدة: [[قيمة، نص]] */
export const segment = (action, options, chosen, label) => html`<div class="ivd-seg" role="group" aria-label="${label}">${options.map(([id, text]) => html`<button data-do="${action}" data-arg="${id}" aria-pressed="${String(id) === String(chosen)}">${text}</button>`)}</div>`;

/** شريط أفقي بنسبة من 0 إلى 1 */
export const meter = (share, tone) => html`<i class="ivd-meter${tone ? " " + tone : ""}"><i style="width:${(Math.max(0, Math.min(1, share || 0)) * 100).toFixed(1)}%"></i></i>`;

/** عنوان قسم داخل الصفحة، وبجانبه ما يُفعل */
export const heading = (title, note, side) => html`<header class="ivd-head"><h2>${title}${note && html`<small>${note}</small>`}</h2>${side}</header>`;

/** كود واسمه في سطرين، يفتح حركة الصنف */
export const codeButton = (app, codeId, extra, bare) => html`<button class="ivd-code" data-do="app.item" data-arg="${app.model.codes.list[codeId]}"><b data-notr>${app.model.codes.list[codeId]}${isImportant(app, codeId) && icon("star")}</b>${!bare && html`<span data-notr>${app.model.nameOf(codeId) || "—"}${extra && html` · ${extra}`}</span>`}</button>`;
