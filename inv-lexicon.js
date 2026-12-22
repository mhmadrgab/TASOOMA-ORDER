/*
  inv-lexicon.js — ما تعلّمه ذيب من الفريق، مشترك لكل من يفتح القسم (stk/lex):

    words   كلمة ← ما يفهمه القسم بدلاً منها     { w, r, l, t }
    asked   أسئلة لم تُفهم تنتظر التعليم          { w: "", q, at, k: "q" لم يُفهم | "p" جزئياً | "s" مقترح, n }
    pinned  أسئلة مثبّتة في البحث                 نص

  كل تعديل يُطبَّق على أحدث نسخة في القاعدة، فلا يمسح أحد ما علّمه غيره.
*/

import { plainArabic } from "./sheets.js";

const LIMITS = { words: 300, asked: 60, all: 100, pinned: 60 };
const cut = (value, length) => String(value == null ? "" : value).trim().slice(0, length);
const listOf = (value, ok) => (Array.isArray(value) ? value : []).filter(ok);
const same = (a, b) => plainArabic(a) === plainArabic(b);

/** مستند القاعدة ← قوائم بحدودها. الكلمات المفردة القديمة التي لم تُفهم تبقى كما هي في others */
function parse(doc) {
  const d = doc || {}, asked = listOf(d.u, e => e && typeof e.w === "string");
  return {
    words: listOf(d.d, e => e && typeof e.w === "string" && e.w.trim()).slice(0, LIMITS.words).map(e => ({ w: cut(e.w, 40), r: cut(e.r, 80), l: cut(e.l, 90), t: cut(e.t, 8) })),
    asked: asked.filter(e => !e.w && typeof e.q === "string" && e.q.trim()).slice(0, LIMITS.asked).map(e => ({ w: "", q: cut(e.q, 200), at: Number(e.at) || 0, k: e.k === "s" || e.k === "p" ? e.k : "q", n: cut(e.n, 40) })),
    others: asked.filter(e => e.w).map(e => ({ w: cut(e.w, 40), q: cut(e.q, 120), at: Number(e.at) || 0 })),
    pinned: listOf(d.p, q => typeof q === "string" && q.trim()).slice(0, LIMITS.pinned).map(q => cut(q, 200))
  };
}

export class Lexicon {
  constructor(source) { this.source = source; this.saving = Promise.resolve(); Object.assign(this, parse(null)) }

  async load() { Object.assign(this, parse(await this.source.read("stk", "lex"))) }

  /** edit(القوائم) يعدّلها في مكانها. يُطبَّق هنا فوراً ثم على ما في القاعدة */
  change(edit) {
    edit(this);
    this.saving = this.saving.catch(() => {}).then(async () => {
      const { ctx, author } = this.source, latest = parse(await this.source.read("stk", "lex"));
      edit(latest);
      const asked = latest.asked.slice(0, LIMITS.asked);
      await ctx.fb.setDoc(this.source.ref("stk", "lex"), { d: latest.words.slice(0, LIMITS.words), u: asked.concat(latest.others.slice(0, LIMITS.all - asked.length)), p: latest.pinned.slice(0, LIMITS.pinned), at: Date.now(), by: author.e });
      Object.assign(this, latest);
    });
    return this.saving;
  }

  /** «طلعت» تعني «مبيعات». معنى فارغ = تُتجاهل */
  teach(word, meaning) {
    const entry = { w: cut(word, 40), r: cut(meaning, 80), l: cut(meaning, 90), t: "" };
    return this.change(x => { x.words = [entry].concat(x.words.filter(e => !same(e.w, word))) });
  }
  forget(word) { return this.change(x => { x.words = x.words.filter(e => !same(e.w, word)) }) }

  isPinned(question) { return this.pinned.some(q => same(q, question)) }
  pin(question, on) { return this.change(x => { x.pinned = (on ? [cut(question, 200)] : []).concat(x.pinned.filter(q => !same(q, question))) }) }

  /** سؤال لم يُفهم: مرة واحدة مهما تكرر */
  log(question, kind) {
    const text = cut(question, 200), name = cut(this.source.author.n, 40);
    if (text.length < 2 || this.asked.some(e => same(e.q, text))) return this.saving;
    return this.change(x => { if (!x.asked.some(e => same(e.q, text))) x.asked.unshift({ w: "", q: text, at: Date.now(), k: kind, n: name }) });
  }
  drop(question) { return this.change(x => { x.asked = x.asked.filter(e => !same(e.q, question)) }) }
}
