/*
  inv-brief.js — «ماذا نفعل اليوم»: يقرأ كل الأرقام ويختار ما يستحق قراراً، لكل دور في الشركة. نقي.

    findings(facts, "top") ← [{ id, count, text, note, go: [صفحة، تفصيل] }]

  كل سطر: رقم، وماذا يعني، ولماذا يهم، والصفحة التي يُتخذ فيها القرار. ما لا يستحق قراراً لا يظهر.
  ترتيب السطور لكل دور ثابت (ORDER)، فيعرف كل واحد أين ينظر كل صباح.
*/

import { asName, cellText, change, changeText, comma, countWord, withUnit } from "./inv-report.js";
import { hourLabel } from "./inv-query.js";
import { LATE } from "./inv-branch-card.js";

export const HATS = [
  { id: "top", text: "الأهم" }, { id: "wh", text: "المستودع" }, { id: "buy", text: "المشتريات" }, { id: "br", text: "الفروع" }, { id: "mk", text: "التسويق" }, { id: "fi", text: "المالية", money: true }
];
const ORDER = {
  top: ["send", "now", "fall", "late", "over", "idle"],
  wh: ["send", "late", "hold", "old", "minus", "slow"],
  buy: ["now", "soon", "sizes", "over", "slow"],
  br: ["weak", "fall", "late", "idle", "returns", "bill"],
  mk: ["push", "up", "slow", "over", "hour"],
  fi: ["discount", "idle", "returned", "free", "minus", "old"]
};
const MOST = 5, LOW = 0.05, FALL = -0.1;

const pieces = n => countWord(Math.round(n), "قطعة واحدة", "قطعتان", "قطع", "قطعة");
const pct = value => cellText(value, "pct");
/** الاسم الذي يناسب الرقم الظاهر قبله: 1 صنف، 2 صنفان، 5 أصناف، 12 صنفاً */
const after = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n % 100 >= 3 && n % 100 <= 10 ? few : n % 100 >= 11 ? many : one;
const items = n => after(n, "صنف", "صنفان", "أصناف", "صنفاً");
const branches = n => after(n, "فرع", "فرعان", "فروع", "فرعاً");
/** ضمير العدد: بيعه، بيعهما، بيعها */
const its = n => n === 1 ? "ه" : n === 2 ? "هما" : "ها";
/** اسم أول القائمة، وحده لو كان هو القائمة كلها */
const first = (n, title) => (n === 1 ? "" : "أبرز" + its(n) + " ") + title;

/*
  facts = {
    model, money, needs: { ready, warehouse, others, places, lost }, slips: [{ qty, age }] لم تُستلم, old: أقدم من 60 يوماً, lives: { up: […], … },
    buying: [عناصر خطة الشراء] أو null وهي تُحمَّل، branches: [{ name, growth, availability, idle, on, retRate, perBill }], peers, versus: «عن العام الماضي»,
    idle: { pieces, worth }, hold: عدد أصناف لم توزَّع, minus: قطع, hours: [{ hour, bills }],
    sales: { disc, discWas, free, freeShare, ret, retRate }      ما لم يصل منها فارغ
  }
*/
const FINDERS = {
  send({ needs }) {
    if (!needs.ready) return null;
    return { count: needs.places, text: countWord(needs.places, "فرع ينقصه ما هو موجود في المستودع", "فرعان ينقصهما ما هو موجود في المستودع", "فروع ينقصها ما هو موجود في المستودع", "فرعاً ينقصها ما هو موجود في المستودع").replace(/^[\d,]+\s*/, ""), note: needs.lost >= 1 ? "ونقصها يضيّع بيع نحو " + pieces(needs.lost) + " في الشهر" : "", go: ["needs"] };
  },
  now({ model, buying }) {
    const list = (buying || []).filter(x => x.urgency === "now"), n = list.length;
    return n && { count: n, text: items(n) + " وقت طلب" + its(n) + " من المورد الآن", note: "ينفد الرصيد قبل وصول بضاعة جديدة، " + first(n, itemName(model, list[0].code)), go: ["buying"] };
  },
  soon({ buying }) {
    const list = (buying || []).filter(x => x.urgency === "soon"), n = list.length;
    return n && { count: n, text: items(n) + " موعد طلب" + its(n) + " خلال شهر", note: "الكمية المقترحة " + pieces(list.reduce((sum, x) => sum + x.qty, 0)), go: ["buying"] };
  },
  sizes({ buying }) {
    const list = (buying || []).filter(x => x.urgency === "sizes"), n = list.length, late = list.filter(x => x.late).length;
    return n && { count: n, text: items(n) + " رصيد" + its(n) + " كافٍ وتنقص" + its(n) + " مقاسات", note: (late ? "منها " + countWord(late, "صنف واحد", "صنفان", "أصناف", "صنفاً") + " ينفد منها مقاس قبل وصول بضاعة جديدة، و" : "") + "التكملة " + pieces(list.reduce((sum, x) => sum + x.qty, 0)), go: ["buying", "sizes"] };
  },
  over({ lives }) {
    const list = lives.over, n = list.length;
    return n && { count: n, text: items(n) + " رصيد" + its(n) + " يكفي أكثر من 6 أشهر", note: pieces(list.reduce((sum, x) => sum + x.on, 0)) + "، لا يُشترى منها إلا مقاس ناقص، وتصلح للعروض", go: ["items", "over"] };
  },
  fall({ branches: all, versus }) {
    const list = all.filter(b => b.growth !== null && b.growth < FALL).sort((a, b) => a.growth - b.growth), n = list.length;
    return n && { count: n, text: branches(n) + " تراجع بيع" + its(n) + " أكثر من 10%", note: versus + "، " + (n > 2 ? "وأكثرها " : "") + list.slice(0, 2).map(b => asName(b.name) + " (" + changeText(b.growth) + ")").join(" ثم "), go: ["branches", "growth"] };
  },
  late({ slips }) {
    const late = slips.filter(s => s.age >= LATE), n = slips.length;
    return late.length && { count: n, text: after(n, "سند", "سندان", "سندات", "سنداً") + (n === 1 ? " لم يُستلم" : " لم تُستلم"), note: "المتأخر 3 أيام أو أكثر " + comma(late.length) + "، وفيه " + pieces(late.reduce((sum, s) => sum + s.qty, 0)), go: ["report", "m-slip"] };
  },
  old({ old }) {
    const n = old.length;
    return n && { count: n, text: after(n, "سند قديم معلّق", "سندان قديمان معلّقان", "سندات قديمة معلّقة", "سنداً قديماً معلّقاً") + " في النظام", note: "مر أكثر من 60 يوماً بلا استلام، والقطع فيها " + comma(old.reduce((sum, s) => sum + s.qty, 0)) + "، وتحتاج إقفالاً", go: ["report", "m-old"] };
  },
  push({ model, lives }) {
    const list = lives.push, n = list.length;
    return n && { count: n, text: items(n) + (n === 1 ? " يصلح لإعلان" : n === 2 ? " يصلحان لإعلان" : " تصلح لإعلان"), note: "بيع جيد ورصيد كافٍ في أغلب الفروع، " + first(n, itemName(model, list[0].code)), go: ["items", "push"] };
  },
  up({ model, lives }) {
    const list = lives.up, n = list.length;
    return n && { count: n, text: items(n) + " بيع" + its(n) + " يزيد", note: first(n, itemName(model, list[0].code)) + ": " + comma(list[0].now) + " في آخر 4 أسابيع بعد " + comma(list[0].was), go: ["items", "up"] };
  },
  /* بطيء = بيع منه قليل، وليس من الأكثر مبيعاً في قسمه: كمية كبيرة وحدها لا تجعل صنفاً ناجحاً بطيئاً */
  slow({ model, lives }) {
    const list = lives.new.filter(x => x.age !== null && x.age >= 14 && x.on >= 50 && x.taken !== null && x.taken < 0.1 && !x.top && x.flags.indexOf("push") < 0).sort((a, b) => b.on - a.on), n = list.length;
    return n && { count: n, text: after(n, "صنف جديد", "صنفان جديدان", "أصناف جديدة", "صنفاً جديداً") + " بيع" + its(n) + " بطيء", note: "مر أسبوعان وبيع أقل من 10%، " + first(n, itemName(model, list[0].code)), go: ["items", "new"] };
  },
  idle({ idle }) {
    return idle && idle.pieces > 0 && { count: idle.pieces, text: "قطعة راكدة في الفروع", note: "لم تُبع منذ 60 يوماً" + (idle.worth > 0 ? "، وقيمتها بسعر البيع " + withUnit(idle.worth, "sar") : ""), go: ["report", "b-dead"] };
  },
  hold({ hold: n }) { return n > 0 && { count: n, text: items(n) + " في المستودع لم " + (n === 1 ? "يوزَّع" : n === 2 ? "يوزَّعا" : "توزَّع"), note: "الموجود عند 5 فروع أو أقل", go: ["report", "b-hold"] } },
  minus({ minus }) { return minus > 0 && { count: minus, text: "قطعة نقصت بالتسويات", note: "في الفترة المختارة، راجع أسبابها", go: ["report", "a-minus"] } },
  weak({ branches: all, peers }) {
    const list = all.filter(b => b.availability !== null && b.availability < peers.availability - LOW).sort((a, b) => a.availability - b.availability), n = list.length;
    return n && { count: n, text: branches(n) + " لا يجد زبائن" + its(n) + " مقاساتهم", note: first(n, asName(list[0].name)) + ": يتوفر " + pct(list[0].availability) + " من الطلب، والفرع الأوسط " + pct(peers.availability), go: ["branches", "availability"] };
  },
  returns({ branches: all, peers }) {
    const list = all.filter(b => b.retRate > 0.05 && peers.retRate !== null && b.retRate > peers.retRate * 1.6).sort((a, b) => b.retRate - a.retRate), n = list.length;
    return n && { count: n, text: branches(n) + " مرتجع" + its(n) + " أعلى من غير" + its(n), note: first(n, asName(list[0].name)) + " (" + pct(list[0].retRate) + ")، والفرع الأوسط " + pct(peers.retRate), go: ["report", "s-ret-place"] };
  },
  bill({ branches: all, peers }) {
    const list = all.filter(b => b.perBill > 0 && peers.perBill !== null && b.perBill < peers.perBill * 0.85).sort((a, b) => a.perBill - b.perBill), n = list.length;
    return n && { count: n, text: branches(n) + " فاتورت" + its(n) + " أصغر من غير" + its(n), note: first(n, asName(list[0].name)) + ": " + cellText(list[0].perBill, "dec") + " قطعة في الفاتورة، والفرع الأوسط " + cellText(peers.perBill, "dec"), go: ["report", "f-bill"] };
  },
  hour({ hours }) {
    if (!hours || hours.length < 4) return null;
    const total = hours.reduce((sum, h) => sum + h.bills, 0), best = hours.reduce((a, b) => b.bills > a.bills ? b : a);
    return total > 0 && { count: hourLabel(best.hour), text: "أكثر ساعة تصدر فيها الفواتير", note: pct(best.bills / total) + " من فواتير اليوم، وقت مناسب للإعلان", go: ["report", "f-hour"] };
  },
  discount({ sales }) {
    if (!sales || sales.disc === null) return null;
    return { count: pct(sales.disc), text: "متوسط الخصم عن السعر الأصلي", note: sales.discWas === null ? "محسوب شامل الضريبة" : "وكان " + pct(sales.discWas) + " في فترة المقارنة", go: ["report", "f-disc"] };
  },
  returned({ sales }) { return sales && sales.ret > 0 && { count: sales.ret, text: "قطعة رجعت من الزبائن", note: pct(sales.retRate) + " مما بيع", go: ["report", "s-ret"] } },
  free({ sales }) { return sales && sales.free > 0 && { count: sales.free, text: "قطعة خرجت بلا مقابل", note: "هدايا وعروض «اشترِ واحصل»، " + pct(sales.freeShare) + " من القطع", go: ["report", "f-free"] } }
};

const itemName = (model, code) => asName([model.codes.list[code], model.nameOf(code)].filter(Boolean).join(" "));

/** ما يراه صاحب هذا الدور، الأهم له أولاً */
export const findings = (facts, hat) => (ORDER[hat] || ORDER.top).map(id => { const found = FINDERS[id](facts); return found ? Object.assign({ id }, found) : null }).filter(Boolean).slice(0, MOST);

/** جملة الصباح: كم بعنا، وكم مما يُطلب موجود */
export function briefSentence({ amount, was, unit, period, versus, availability }) {
  const rate = change(amount, was), sold = "بعنا " + (period || "") + " " + withUnit(amount, unit) + (rate === null ? "" : " (" + changeText(rate) + " " + versus + ")");
  return sold + (availability === null ? "." : "، ويجد الزبائن في الفروع " + pct(availability) + " مما يطلبونه.");
}

