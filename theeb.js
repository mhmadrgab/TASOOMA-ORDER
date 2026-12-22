/*
  theeb.js — ذيب المتجوّل: شخصية المنصة. يمشي على حافة الشاشة، ينبّه بما ينتظر صاحب الحساب، ويفتح «اسأل» بضغطة.

    startTheeb(host)      بعد الدخول. host هو كل ما يعرفه ذيب عن اللوحة، وكله اختياري:
                            alerts()        ما ينتظر الآن، الأهم أولاً: [{ k: مفتاح ثابت, x: النص, n: العدد }]
                            open(alert)     يفتح ما يشير إليه تنبيه
                            ask(question)   يفتح «اسأل» بسؤال، أو فارغاً عند الضغط على ذيب نفسه
                            tips()          { line: جملة عن الصفحة المفتوحة, questions: أسئلة يُقترح تجربتها }
                            atHome()        هل قسم المخزون مفتوح؟ فيه يمشي أسفل الصفحة، وخارجه يبقى على الحافة
                            toast(text)
    stopTheeb()           عند الخروج
    theebShown() · setTheebShown(on) · theebSound() · setTheebSound(on)        اختيار صاحب الجهاز

  لكل وضعية صورة ثابتة (theeb/theeb-NN-name.webp) وشريط إطارات (…-anim.webp) يُحمَّل عند أول حاجة إليه.
  لا شيء هنا يعمل وقت تحميل الملف: كل مستمع ومؤقت يبدأ في startTheeb وينتهي في stopTheeb.
*/

const KEYS = { shown: "stk_orb", sound: "stk_snd", greeted: "stk_orb_hi", seen: "stk_orb_al" };   // أسماء محفوظة على أجهزة الناس من قبل: تغييرها يُضيع اختيارهم

const POSES = { wave: "01-wave", idle: "02-idle", walk: "03-walk", found: "05-found", confused: "06-confused", yay: "08-celebrate", point: "09-point", sleep: "10-sleepy", perfume: "12-perfume", shoe: "13-shoe" };
const FRAMES = { wave: 59, idle: 59, walk: 59, found: 59, confused: 58, yay: 54, point: 59, sleep: 59, perfume: 59, shoe: 59 };   // إطارات كل شريط
const COLUMNS = 10, ROWS = 6, FPS = 12;                                 // الشريط شبكة 10×6
const POSE_SOUND = { shoe: "show", perfume: "spray", yay: "yay", found: "ok", confused: "hmm", point: "pop", wave: "hi", sleep: "zzz" };
const TRICKS = ["perfume", "shoe", "yay", "point", "found", "wave", "confused", "shoe", "perfume", "yay"];

const TICK = 1200;                                                      // نبض المتابعة
const SLEEP_AFTER = 20e3;                                               // بلا لمسة ولا مفتاح في الصفحة كلها: ينام
const FIRST_ROAM = 22e3, ROAM_EVERY = 24e3, ROAM_SPREAD = 14e3;
const WALK_SPEED = 70, STEP_EVERY = 470;                                // بكسل في الثانية، وصوت الخطوة
const STILL_POSE = 2200;                                                // مدة وضعية بلا شريط
const SAY_FOR = 7500, QUESTION_FOR = 11e3, ALERTS_FOR = 11e3, MORE_FOR = 15e3, HOVER_WAIT = 2500;
const ALERTS_EVERY = 5e3;                                               // أقل فاصل بين قراءتين للتنبيهات
const ALERTS_GAP = 2 * 60e3, AFTER_HELLO = 16e3, REMIND_AFTER = 3 * 36e5;   // لا يكرر فقاعة التنبيهات قبل دقيقتين، ولا يعيد تنبيهاً رآه صاحبه قبل 3 ساعات إلا لو زاد
const SHOWN_FIRST = 3;

/** التحية جملة كاملة لكل حالة، فتُترجم كاملة: [بلا تنبيهات، مع تنبيهات] */
const GREETINGS = {
  morning: ["صباح الخير، أنا ذيب. اسألني ما تريد.", "صباح الخير، أنا ذيب. هذا ما يحتاج متابعتك:"],
  evening: ["مساء الخير، أنا ذيب. اسألني ما تريد.", "مساء الخير، أنا ذيب. هذا ما يحتاج متابعتك:"]
};
const NEEDS_YOU = "هذا ما يحتاج متابعتك:";

const LINES = [
  "اسألني ما تريد عن المخزون.",
  "اكتب كوداً أو فرعاً أو مورداً، وأحسب لك من بياناتك.",
  "تحتاج تقريراً للطباعة؟ اسألني، ثم اضغط «طباعة» أعلى التقرير.",
  "أقارن لك فرعين أو عدة أكواد في لحظة.",
  "إذا لم أفهم كلمة علّمني معناها مرة واحدة، وأفهمها بعدها."
];

/* ───────────── أدوات ───────────── */

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = text => String(text === null || text === undefined ? "" : text).replace(/[&<>"']/g, c => ESCAPES[c]);
const pick = list => list[Math.floor(Math.random() * list.length)];
const imageOf = pose => "theeb/theeb-" + POSES[pose] + ".webp";
const stripOf = pose => "theeb/theeb-" + POSES[pose] + "-anim.webp";

/** حركة أقل: اختيار الجهاز أو وضع المنصة الخفيف. ذيب يبقى، بلا مشي ولا أشرطة */
const calm = () => document.documentElement.classList.contains("lite") || !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches);
const typing = () => { const el = document.activeElement; return !!el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) };

/** التخزين قد يكون مقفولاً (تصفح خاص): القراءة ترجع null والكتابة تُهمل */
function saved(area, key, value) {
  try {
    if (value === undefined) return window[area].getItem(key);
    window[area].setItem(key, value);
  } catch (e) { /* يبقى الاختيار لهذه الصفحة فقط */ }
  return null;
}

/* ───────────── الأصوات ───────────── */

/** كل صوت: نغمات [التردد، البداية، الطول، الشدة] وضوضاء [اسمها، البداية، الطول، الشدة] */
const TUNES = {
  go: [["flip", 0, .22, .42], [784, .05, .2, .13]],
  ok: [[659.25, 0, .6, .24], [987.77, .11, .75, .21], [1318.5, .22, .95, .15]],
  hi: [[1046.5, 0, .4, .13], [1318.5, .07, .4, .12], [1568, .14, .55, .11]],
  pop: [[880, 0, .2, .17], [1174.66, .06, .28, .14]],
  spray: [["hiss", 0, .3, .34], ["hiss", .4, .26, .28], [1568, .72, .5, .07], [2093, .84, .6, .06], [2637, .96, .75, .05]],
  show: [[659.25, 0, .22, .15], [880, .12, .25, .15], [1318.5, .26, .7, .16], [1760, .4, .6, .07]],
  yay: [[523.25, 0, .25, .17], [659.25, .09, .25, .16], [783.99, .18, .3, .16], [1046.5, .28, .75, .19]],
  hmm: [[587.33, 0, .3, .15], [493.88, .19, .35, .14], [523.25, .42, .45, .12]],
  zzz: [[392, 0, .6, .09], [329.63, .45, .7, .08], [261.63, .9, .95, .07]],
  step: [["step", 0, .05, .55]]
};
const OVERTONES = [[1, 1], [4, .18], [2.01, .12]];                      // النغمة ومعها نغمتان أعلى تخفتان أسرع: رنّة خشبية دافئة
const NOISES = {
  flip: { fade: part => Math.pow(1 - part, 1.6), filter: "bandpass", from: 1400, to: 5200, swell: true },               // قلب صفحة
  hiss: { fade: part => Math.min(1, part / .12) * Math.pow(1 - part, 1.2), filter: "highpass", from: 3200 },            // رشّة عطر
  step: { fade: part => Math.pow(1 - part, 3), filter: "lowpass", from: 650, wobble: 350 }                              // خطوة
};

let audio = null;

/** مخرج الصوت: ضاغط واحد يمنع أي نغمة من أن تعلو فجأة */
function output() {
  const Kind = window.AudioContext || window.webkitAudioContext;
  if (!Kind) return null;
  if (!audio) {
    const context = new Kind(), squeeze = context.createDynamicsCompressor();
    squeeze.threshold.value = -14; squeeze.knee.value = 10; squeeze.ratio.value = 6; squeeze.attack.value = .003; squeeze.release.value = .2;
    squeeze.connect(context.destination);
    audio = { context, out: squeeze };
  }
  if (audio.context.state === "suspended") audio.context.resume();
  return audio;
}

function note({ context, out }, pitch, start, length, level) {
  for (const [times, share] of OVERTONES) {
    const wave = context.createOscillator(), gain = context.createGain();
    wave.type = "sine"; wave.frequency.value = pitch * times;
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(level * share, start + .008);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length * (times > 1 ? .35 : 1));
    wave.connect(gain); gain.connect(out);
    wave.start(start); wave.stop(start + length + .05);
  }
}

function noise({ context, out }, kind, start, length, level) {
  const shape = NOISES[kind], count = Math.floor(context.sampleRate * length), buffer = context.createBuffer(1, count, context.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < count; i++) data[i] = (Math.random() * 2 - 1) * shape.fade(i / count);
  const source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
  source.buffer = buffer; filter.type = shape.filter;
  filter.frequency.setValueAtTime(shape.from + Math.random() * (shape.wobble || 0), start);
  if (shape.to) { filter.Q.value = 1.1; filter.frequency.exponentialRampToValueAtTime(shape.to, start + length * .8) }
  if (shape.swell) {
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(level, start + .02);
    gain.gain.exponentialRampToValueAtTime(.0001, start + length);
  } else gain.gain.value = level;
  source.connect(filter); filter.connect(gain); gain.connect(out);
  source.start(start); source.stop(start + length + .02);
}

function play(name) {
  if (!theebSound() || !TUNES[name]) return;
  try {
    const to = output();
    if (!to) return;
    const now = to.context.currentTime + .01;
    TUNES[name].forEach(([what, at, length, level]) => (typeof what === "number" ? note : noise)(to, what, now + at, length, level));
  } catch (e) { /* متصفح بلا صوت: ذيب يكمل صامتاً */ }
}

/** المتصفح لا يسمح بصوت قبل أول لمسة: عندها يُفتح المخرج */
const unlockSound = () => { try { if (theebSound()) output() } catch (e) { /* بلا صوت */ } };

/* ───────────── ذيب ───────────── */

const strips = { ready: {}, asked: {} };                                // أشرطة وصلت، وأشرطة طُلبت

const FIGURE = `<span class="thb-kid" data-pose="idle"><i class="thb-shadow"></i><span class="thb-body"><img src="${imageOf("idle")}" alt="" draggable="false"><i class="thb-strip"></i></span></span>`;
const CLOSE = '<button type="button" class="thb-close" data-thb="close" aria-label="إغلاق">×</button>';

class Theeb {
  constructor(host) {
    this.host = host || {};
    this.timers = {};
    this.loose = new Set();
    this.point = 0;
    this.at = null;                             // مكانه على الشاشة
    this.alerts = [];
    this.seen = null;                           // ما عُرض على صاحبه: { المفتاح: { n, at } }
    this.touched = Date.now();
    this.readAt = 0; this.toldAt = 0; this.helloAt = 0;
    this.home = false;
  }

  /* ── المؤقتات: كلها بأسماء لتُلغى عند الخروج ── */

  later(name, ms, job) { this.clear(name); this.timers[name] = { id: setTimeout(() => { delete this.timers[name]; job() }, ms) } }
  every(name, ms, job) { this.clear(name); this.timers[name] = { id: setInterval(job, ms), repeats: true } }
  clear(name) {
    const timer = this.timers[name];
    if (!timer) return;
    if (timer.repeats) clearInterval(timer.id); else clearTimeout(timer.id);
    delete this.timers[name];
  }
  /** مؤقت عابر بلا اسم */
  after(ms, job) { const id = setTimeout(() => { this.loose.delete(id); job() }, ms); this.loose.add(id) }

  /* ── البداية والنهاية ── */

  start() {
    const root = this.root = document.createElement("div");
    root.id = "theeb"; root.setAttribute("data-noico", "");
    root.innerHTML = `<button type="button" class="thb-me" data-thb="ask" aria-label="ذيب: اسألني ما تريد" title="ذيب: اسألني ما تريد">${FIGURE}</button>`
      + '<button type="button" class="thb-hide" data-thb="hide" aria-label="إخفاء ذيب المتجوّل" title="إخفاء ذيب المتجوّل">×</button>'
      + '<button type="button" class="thb-count" data-thb="count" aria-label="تنبيهات ذيب" title="تنبيهات ذيب" hidden></button>'
      + '<div class="thb-bubble" role="status" aria-live="polite"></div>';
    this.kid = root.querySelector(".thb-kid");
    this.bubble = root.querySelector(".thb-bubble");
    this.badge = root.querySelector(".thb-count");

    this.home = this.atHome();
    const [x, y] = this.points().list[0];
    this.place(x, y);                                                                // قبل دخوله الصفحة: يظهر في مكانه مباشرة، ولا ينزلق إليه من ركن الشاشة
    document.body.appendChild(root);
    Object.keys(POSES).forEach(pose => { new Image().src = imageOf(pose) });         // الصور الثابتة صغيرة: تُجهَّز كلها، فلا تومض الوضعية عند أول ظهور لها
    this.playStrip();

    this.onClick = e => this.click(e);
    this.onTouch = () => this.touch();
    this.onResize = () => this.goTo(this.point);
    root.addEventListener("click", this.onClick);
    ["pointerdown", "keydown", "touchstart"].forEach(type => document.addEventListener(type, this.onTouch, { capture: true, passive: true }));
    ["pointerdown", "keydown"].forEach(type => document.addEventListener(type, unlockSound, { capture: true, once: true }));
    window.addEventListener("resize", this.onResize);

    if (saved("sessionStorage", KEYS.greeted) !== "1") {                             // أول ظهور في الجلسة: التحية أولاً، والتنبيهات تأتي معها
      saved("sessionStorage", KEYS.greeted, "1");
      this.helloAt = Date.now();
      this.after(TICK, () => this.hello());
    }
    this.every("tick", TICK, () => this.tick());
    this.tick();
    this.later("roam", FIRST_ROAM, () => this.roam());
  }

  stop() {
    Object.keys(this.timers).forEach(name => this.clear(name));
    this.loose.forEach(id => clearTimeout(id)); this.loose.clear();
    ["pointerdown", "keydown", "touchstart"].forEach(type => document.removeEventListener(type, this.onTouch, { capture: true, passive: true }));
    ["pointerdown", "keydown"].forEach(type => document.removeEventListener(type, unlockSound, { capture: true, once: true }));
    window.removeEventListener("resize", this.onResize);
    this.root.remove();
  }

  /* ── الحالة ── */

  is(state) { return this.root.classList.contains(state) }
  get poseNow() { return this.kid.getAttribute("data-pose") }
  get asleep() { return this.poseNow === "sleep" }
  atHome() { return !!(this.host.atHome && this.host.atHome()) }
  visible() { return theebShown() && !document.documentElement.classList.contains("aw") }          // aw: شاشة الدخول والتحميل

  /* ── الوضعية وشريط حركتها ── */

  pose(name) {
    if (this.poseNow === name) return;
    this.kid.setAttribute("data-pose", name);
    const image = this.kid.querySelector("img");
    image.classList.remove("in");
    void image.offsetWidth;                     // قراءة المقاس تعيد حركة الدخول من أولها
    image.src = imageOf(name);
    image.classList.add("in");
    this.playStrip();
  }

  /** مدة عرض الوضعية مرة واحدة */
  lengthOf(name) { return strips.ready[name] && !calm() ? Math.min(5000, Math.round(FRAMES[name] / FPS * 1000)) : STILL_POSE }

  playStrip() {
    const name = this.poseNow, strip = this.kid.querySelector(".thb-strip"), frames = FRAMES[name];
    const still = () => { this.clear("frames"); this.kid.classList.remove("strip"); strip.style.backgroundImage = "" };
    still();
    if (calm()) return;
    if (!strips.ready[name]) { this.loadStrip(name); return }
    strip.style.backgroundImage = `url(${stripOf(name)})`;
    this.kid.classList.add("strip");
    const began = performance.now();
    this.every("frames", 1000 / FPS, () => {
      if (document.hidden || !this.is("on")) return;
      const passed = performance.now() - began, frame = Math.floor(passed * FPS / 1000) % frames;
      if (name === "sleep" && passed > 2 * frames / FPS * 1000) { still(); return }                  // نائم: دورتان ثم صورة ثابتة، فلا يعمل المؤقت بلا نهاية
      strip.style.backgroundPosition = (frame % COLUMNS) * 100 / (COLUMNS - 1) + "% " + Math.floor(frame / COLUMNS) * 100 / (ROWS - 1) + "%";
    });
  }

  /** الشريط كبير (نحو نصف ميجا): يُطلب عند أول حاجة إليه فقط، والصورة الثابتة تبقى لحين وصوله */
  loadStrip(name) {
    if (strips.asked[name]) return;
    strips.asked[name] = true;
    const image = new Image();
    image.decoding = "async";
    image.onload = () => { strips.ready[name] = true; if (theeb === this && this.poseNow === name) this.playStrip() };
    image.onerror = () => { strips.asked[name] = false };
    image.src = stripOf(name);
  }

  /* ── المكان والمشي ── */

  /** الأرض التي يمشي عليها: محتوى الصفحة بلا القائمة الجانبية (يميناً بالعربية ويساراً بالإنجليزية)، حتى لا يقف فوق أزرارها */
  ground() {
    const main = document.getElementById("tzm"), box = main ? main.getBoundingClientRect() : null, left = box ? Math.max(0, box.left) : 0, right = box ? Math.min(window.innerWidth, box.right) : window.innerWidth;
    return right - left > 200 ? { left, right } : { left: 0, right: window.innerWidth };
  }

  /** نقاط الوقوف: صف واحد على «الأرض». في قسم المخزون أسفل الصفحة، وخارجه مسافة قصيرة على الحافة حتى لا يغطي ما يُعمل عليه */
  points() {
    const H = window.innerHeight, small = window.innerWidth <= 640, width = small ? 54 : 80, height = small ? 94 : 140, edge = small ? 12 : 22, { left, right } = this.ground(), W = right - left;
    if (!this.home) {
      const y = Math.round(H * .56), reach = small ? 60 : 120;
      return { width, list: [0, 1, .45, .8, .2].map(part => [left + edge + Math.round(reach * part), y]) };
    }
    const floor = H - height - edge - (small ? 10 : 0);
    return { width, list: [edge, W * .16, W * .32, W * .07, W * .44].map(x => [Math.round(left + x), floor]) };
  }

  place(x, y) {
    this.at = { x, y };
    this.root.style.transform = `translate3d(${x}px,${y}px,0)`;
    this.root.classList.toggle("up", y > window.innerHeight * .45);                  // في النصف الأسفل: الفقاعة تفتح لأعلى
  }

  /** ينتقل إلى نقطة. يرجع مدة المشي بالثواني، أو صفراً لو ظهر هناك مباشرة */
  goTo(index) {
    const { list } = this.points(), [x, y] = list[index] || list[0], dx = x - this.at.x, { root } = this;
    this.point = index;
    this.clear("steps");
    if (Math.abs(y - this.at.y) > 4 || Math.abs(dx) < 6 || calm()) {                 // ارتفاع آخر أو خطوة لا تُرى: يختفي ويظهر هناك، فهو لا يطير
      root.style.transition = "opacity .3s ease"; root.style.opacity = "0";
      this.later("motion", 320, () => {
        this.place(x, y);
        root.classList.remove("mv", "lt");
        root.style.opacity = "";
        this.after(350, () => { root.style.transition = "" });
      });
      return 0;
    }
    const seconds = Math.max(1.1, Math.min(7, Math.abs(dx) / WALK_SPEED));
    root.classList.toggle("lt", dx < 0);
    root.style.transition = `transform ${seconds.toFixed(2)}s linear,opacity .45s ease,visibility .45s`;
    this.place(x, y);
    this.pose("walk");
    root.classList.remove("say"); root.classList.add("mv");
    this.every("steps", STEP_EVERY, () => { if (!document.hidden && this.is("mv")) play("step") });
    this.later("motion", Math.round(seconds * 1000) + 80, () => {
      this.clear("steps");
      root.classList.remove("mv", "lt");
      root.style.transition = "";
      if (!this.is("say")) this.pose("idle");
    });
    return seconds;
  }

  /** يقف حيث وصل الآن */
  halt() {
    const box = this.root.getBoundingClientRect();
    this.clear("motion"); this.clear("steps");
    this.root.style.transition = "";
    this.place(Math.round(box.left), Math.round(box.top));
    this.root.classList.remove("mv", "lt");
  }

  /** حركة بصوتها ثم يرجع يقف. then بعد انتهائها */
  trick(name, then) {
    if (!name && this.asleep) return;
    if (!this.visible() || document.hidden || this.is("mv") || this.is("say")) { if (then) then(); return }
    const pose = name || pick(TRICKS);
    this.pose(pose);
    play(POSE_SOUND[pose]);
    this.later("motion", this.lengthOf(pose), () => {
      if (!this.is("mv") && this.poseNow === pose) this.pose("idle");
      if (then) then();
    });
  }

  roam() {
    this.later("roam", ROAM_EVERY + Math.random() * ROAM_SPREAD, () => this.roam());
    if (!this.visible() || document.hidden || this.asleep) return;
    if (calm()) { this.talk(); return }
    const count = this.points().list.length;
    let next = Math.floor(Math.random() * count);
    if (next === this.point) next = (next + 1) % count;
    const arrives = Math.round(this.goTo(next) * 1000) + 350;
    if (Math.random() < .7) { this.after(arrives, () => this.trick()); this.after(arrives + 5600, () => this.talk()) }
    else this.after(arrives + 1500, () => this.talk());
  }

  /* ── الكلام ── */

  roomFor(least, most) { return Math.max(least, Math.min(most, this.ground().right - this.at.x - this.points().width - 30)) + "px" }

  /** فقاعة بجملة، ومعها سؤال يُضغط لو وُجد */
  say(text, question, greeting) {
    if (!this.visible()) return;
    this.bubble.style.maxWidth = this.roomFor(150, 260);
    this.bubble.innerHTML = `<p>${escape(text)}</p>` + (question ? `<button type="button" class="thb-ask" data-thb="question" data-q="${escape(question)}" data-notr>${escape(question)}</button>` : "") + CLOSE;
    this.root.classList.add("say");
    if (!this.is("mv")) this.pose(greeting ? "wave" : "point");
    play(greeting ? "hi" : "pop");
    this.later("bubble", question ? QUESTION_FOR : SAY_FOR, () => this.hush());
  }

  hush() {
    this.clear("bubble");
    this.root.classList.remove("say");
    if (!this.is("mv") && !this.asleep) this.pose("idle");
  }

  /** جملة من عنده: عن الصفحة المفتوحة، أو سؤال يُجرَّب، أو تذكير بما يفعله. لا يقاطع كتابة ولا نوماً */
  talk() {
    if (!this.visible() || this.asleep || this.is("say") || typing()) return;
    const tips = (this.host.tips && this.host.tips()) || {}, roll = Math.random();
    if (roll < .3 && tips.line) this.say(tips.line);
    else if (roll < .72 && tips.questions && tips.questions.length) this.say("جرّب أن تسألني:", pick(tips.questions));
    else this.say(tips.questions ? pick(LINES) : "أنا هنا في أي قسم. اضغط عليّ واسألني عن المخزون.");
  }

  /** أول ظهور في الجلسة: يمشي، يرش العطر، ثم يسلّم ومعه أهم ما ينتظر */
  hello() {
    this.helloAt = Date.now();
    const greet = () => {
      const [plain, withAlerts] = GREETINGS[new Date().getHours() < 12 ? "morning" : "evening"];
      this.readAlerts(true);
      if (this.alerts.length) this.tell(withAlerts); else this.say(plain, "", true);
    };
    if (!this.visible() || calm()) { greet(); return }
    const seconds = this.goTo(1);
    this.after(Math.round(seconds * 1000) + 300, () => this.trick("perfume", () => this.after(250, greet)));
  }

  /* ── التنبيهات ── */

  seenMap() {
    if (!this.seen) { try { this.seen = JSON.parse(saved("sessionStorage", KEYS.seen) || "{}") || {} } catch (e) { this.seen = {} } }
    return this.seen;
  }

  readAlerts(force) {
    const now = Date.now();
    if (!force && (document.hidden || now - this.readAt < ALERTS_EVERY)) return;
    this.readAt = now;
    try { this.alerts = (this.host.alerts && this.host.alerts()) || [] } catch (e) { this.alerts = [] }
    const seen = this.seenMap();
    for (const key in seen) {
      const alert = this.alerts.find(a => a.k === key);
      if (!alert) delete seen[key]; else if (alert.n < seen[key].n) seen[key].n = alert.n;      // قلّ العدد: أي زيادة بعدها تُعدّ جديدة
    }
    const count = String(this.alerts.length);
    this.badge.hidden = !this.alerts.length;
    if (this.badge.textContent !== count) this.badge.textContent = count;
  }

  /** تنبيهات لم يرها صاحبها، أو زاد عددها، أو مضى عليها وقت طويل */
  fresh() {
    const seen = this.seenMap(), now = Date.now();
    return this.alerts.filter(a => { const last = seen[a.k]; return !last || a.n > last.n || now - last.at > REMIND_AFTER });
  }

  rowOf(alert) { return `<button type="button" class="thb-row" data-thb="row" data-k="${escape(alert.k)}"><span>${escape(alert.x)}</span><b data-notr>${escape(alert.n)}</b></button>` }

  /** فقاعة بأهم ثلاثة تنبيهات، والباقي بضغطة. greeting: جملة التحية عند أول ظهور */
  tell(greeting) {
    if (!this.visible() || !this.alerts.length) return;
    const seen = this.seenMap(), now = Date.now(), rest = this.alerts.length > SHOWN_FIRST;
    this.bubble.style.maxWidth = this.roomFor(170, 300);
    this.bubble.innerHTML = `<p>${escape(greeting || NEEDS_YOU)}</p>`
      + this.alerts.slice(0, SHOWN_FIRST).map(a => this.rowOf(a)).join("")
      + (rest ? '<button type="button" class="thb-more" data-thb="more">عرض الكل</button>' : "") + CLOSE;
    this.alerts.forEach(a => { seen[a.k] = { n: a.n, at: now } });
    saved("sessionStorage", KEYS.seen, JSON.stringify(seen));
    this.toldAt = now;
    this.root.classList.add("say");
    if (!this.is("mv")) this.pose(greeting ? "wave" : "point");
    play(greeting ? "hi" : "pop");
    this.closeAlertsIn(ALERTS_FOR);
  }

  /** تُقفل وحدها، إلا والماوس فوقها */
  closeAlertsIn(ms) {
    this.later("bubble", ms, () => { if (this.bubble.matches(":hover")) this.closeAlertsIn(HOVER_WAIT); else this.hush() });
  }

  /** جديد ظهر وهو واقف بلا شغل: يقوله من نفسه */
  tellIfNew() {
    if (!this.visible() || document.hidden || this.is("mv") || this.is("say") || this.poseNow !== "idle" || typing()) return;
    const now = Date.now();
    if (now - this.toldAt < ALERTS_GAP || now - this.helloAt < AFTER_HELLO) return;
    if (this.fresh().length) this.tell("");
  }

  /* ── النبض واللمس ── */

  tick() {
    const home = this.atHome();
    if (home !== this.home) { this.home = home; if (this.is("on")) this.goTo(0) }
    if (!this.visible()) { this.root.classList.remove("on", "say"); return }
    this.root.classList.add("on");
    if (this.kid.classList.contains("strip") && calm()) this.playStrip();           // طُلبت حركة أقل والشريط يعمل: يقف على الصورة الثابتة
    this.readAlerts();
    this.tellIfNew();
    this.sleepIfIdle();
  }

  sleepIfIdle() {
    if (document.hidden || this.asleep || this.is("mv") || Date.now() - this.touched < SLEEP_AFTER) return;
    this.clear("motion"); this.clear("bubble");
    this.root.classList.remove("say");
    this.root.style.opacity = "";
    this.pose("sleep");
    play("zzz");
  }

  /** أي لمسة أو مفتاح في الصفحة: لو كان نائماً يصحو ويسلّم */
  touch() {
    this.touched = Date.now();
    if (!this.asleep) return;
    if (this.visible()) this.trick("wave");
    if (this.asleep) this.pose("idle");
  }

  click(e) {
    const button = e.target.closest("[data-thb]");
    if (!button) return;
    const what = button.getAttribute("data-thb"), { host } = this;
    if (what === "close") this.hush();
    else if (what === "ask") { this.hush(); play("pop"); if (host.ask) host.ask("") }
    else if (what === "question") { this.hush(); if (host.ask) host.ask(button.getAttribute("data-q")) }
    else if (what === "more") { button.outerHTML = this.alerts.slice(SHOWN_FIRST).map(a => this.rowOf(a)).join(""); this.closeAlertsIn(MORE_FOR) }
    else if (what === "row") {
      const alert = this.alerts.find(a => a.k === button.getAttribute("data-k"));
      this.hush(); play("pop");
      if (alert && host.open) host.open(alert);
    } else if (what === "count") {
      this.readAlerts(true);
      if (this.is("mv")) this.halt();
      if (this.is("say") && this.bubble.querySelector(".thb-row")) this.hush(); else { this.clear("motion"); this.tell("") }
    } else if (what === "hide") {
      setTheebShown(false);
      if (host.toast) host.toast("أخفيتُ ذيب المتجوّل. تستطيع إظهاره من إعدادات تحليل المخزون.");
    }
  }
}

/* ───────────── ملف الشكل ───────────── */

let styled = null;

/** ذيب لا يدخل الصفحة قبل ملف شكله، فلا يظهر لحظة بلا تنسيق */
function whenStyled() {
  if (!styled) styled = new Promise(resolve => {
    const sheet = document.createElement("link");
    sheet.rel = "stylesheet"; sheet.href = "./theeb.css"; sheet.onload = resolve; sheet.onerror = resolve;
    document.head.appendChild(sheet);
  });
  return styled;
}

/* ───────────── من اللوحة ───────────── */

let theeb = null, lastHost = null, turn = 0;

export const theebShown = () => saved("localStorage", KEYS.shown) !== "0";
export const theebSound = () => saved("localStorage", KEYS.sound) !== "0";

export function startTheeb(host) {
  lastHost = host || {};
  if (theeb || !theebShown()) return;
  const mine = ++turn;
  whenStyled().then(() => { if (mine === turn && !theeb && lastHost && theebShown()) { theeb = new Theeb(lastHost); theeb.start() } });
}

function leave() { turn++; if (theeb) theeb.stop(); theeb = null }

export function stopTheeb() { leave(); lastHost = null }

export function setTheebShown(on) {
  saved("localStorage", KEYS.shown, on ? "1" : "0");
  if (!on) leave(); else if (lastHost) startTheeb(lastHost);
}

export function setTheebSound(on) {
  saved("localStorage", KEYS.sound, on ? "1" : "0");
  if (on) play("go");
}
