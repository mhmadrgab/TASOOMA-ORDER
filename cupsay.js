// 🐺 (v552) كأس ذيب: تعليق ذيب على المباراة أثناء المشاهدة. جمل ثابتة من أحداث الضربة نفسها (بلا ذكاء اصطناعي ولا شبكة)، ونقية تُختبر في node.
// {n} الضارب، {o} منافسه، {k} رقم. كل جزء ثابت من الجملة يُترجم وحده من i18n-en.js، والأسماء لا تُترجم.
export const LINES = {
  wait: ["المباراة على وشك البداية."],
  start: ["الكسر الآن على {n}. بالتوفيق للاثنين."],
  last: ["شوط حاسم! الكسر على {n}، والفائز بهذا الشوط يفوز بالمباراة."],
  win: ["ضربة النهاية! السوداء دخلت، والشوط لصالح {n}."],
  early: ["السوداء دخلت قبل وقتها من {n}، والشوط يذهب إلى {o}."],
  eightfoul: ["السوداء دخلت مع خطأ من {n}، والشوط يذهب إلى {o}."],
  scratch: ["سقطت البيضاء! الكرة الآن بيد {o}."],
  foul: ["خطأ في هذه الضربة من {n}، والكرة الآن بيد {o}."],
  brk1: ["كسرة قوية من {n}، ودخلت كرة من أول ضربة."],
  brk0: ["كسرة بلا كرات من {n}، والطاولة الآن أمام {o}."],
  two: ["كرتان في ضربة واحدة من {n}!"],
  many: ["ضربة لا تتكرر من {n}! عدد الكرات فيها: {k}"],
  run: ["سلسلة رائعة من {n}! كرات متتالية بلا توقف: {k}"],
  eight: ["لم يبقَ أمام {n} إلا الكرة السوداء."],
  pot: ["دخلت! والدور مستمر مع {n}.", "ضربة نظيفة من {n}.", "الجيب مفتوح اليوم أمام {n}."],
  gift: ["دخلت كرة من مجموعة {o}، وانتقل الدور."],
  tie: ["تعادل كامل! الكرات الباقية لكل لاعب: {k}"],
  miss: ["لم تدخل، والدور الآن على {o}.", "ضاعت الفرصة من {n}، والطاولة أمام {o}.", "الدور الآن على {o}."],
  slow: ["تفكير طويل من {n} قبل هذه الضربة."],
  extra: ["انتهت دقيقة الضربة، وبدأ الخصم من الوقت الإضافي على {n}."]
};
// صورة ذيب المناسبة. ⚠️ أسماء ملفات theeb/ لا تطابق الوضعية: 07-bye = يقفز فرحاً، 08-celebrate = يشير، 05-found = إبهام مرفوع
export const FACE = { win: "07-bye", run: "07-bye", many: "07-bye", two: "07-bye", brk1: "05-found", pot: "05-found", scratch: "06-confused", foul: "06-confused", early: "06-confused", eightfoul: "06-confused", slow: "11-thinking", extra: "11-thinking" };
// بعد الضربة: r نتيجة endShot، brk كانت كسراً، got كرات اللاعب التي دخلت، run سلسلته، left [الباقي لكل لاعب من مجموعته أو -1 لو الطاولة مفتوحة]، by الضارب
export function eventOf(q) {
  const r = q.r; if (r.over) return r.win === q.by ? ["win"] : [r.why === "eightfoul" ? "eightfoul" : "early"];
  if (r.foul) return [r.foul === "scratch" ? "scratch" : "foul"];
  if (q.brk) return [r.cont ? "brk1" : "brk0"];
  if (!r.cont) { const L = q.left; return r.pots.length ? ["gift"] : L[0] > 0 && L[0] === L[1] && L[0] < 5 ? ["tie", L[0]] : ["miss"] }
  if (q.left[q.by] === 0) return ["eight"]; if (q.got > 2) return ["many", q.got]; if (q.run > 2) return ["run", q.run]; return [q.got === 2 ? "two" : "pot"];
}
// الجملة نفسها عند كل المشاهدين: الاختيار برقم الضربة لا بالعشوائي
export function parts(ev, i, by, names) { const L = LINES[ev[0]] || LINES.miss, t = L[Math.abs(i | 0) % L.length]; return t.split(/(\{[nok]\})/).filter(x => x).map(x => x === "{n}" ? { b: names[by] } : x === "{o}" ? { b: names[1 - by] } : x === "{k}" ? { k: ev[1] } : { t: x }) }
export const face = ev => "./theeb/theeb-" + (FACE[ev[0]] || "08-celebrate") + ".webp";
