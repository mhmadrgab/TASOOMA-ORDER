/*
  inv-pivot.js — الجدول المحوري: صفوف متداخلة × أعمدة متداخلة × أرقام، بمجاميع فرعية صحيحة لكل مستوى. نقي.

    const pivot = new Pivot(model, rules, spec, view)
    pivot.layout({ level: 1, flips: Set, colFlips: Set })  ← { lines, cols, columns, more }
    pivot.value(line, column)                              ← الرقم في خانة

  التعريف (spec) هو نفسه في inv-report.js، ويزيد عليه:
    cols      حقل أو حقلان: ["year", "month"]
    values    رقم، أو رقم بطريقة عرض: "sold|all" النسبة من الإجمالي، "sold|rate" التغيّر… (MODES)
    sort      { by, down, col } col = عمود بعينه يُرتَّب به
    hide      { place: ["…"] } قيم مستبعدة
    flat      كل سطر بكل حقوله بلا مجاميع فرعية (السندات، والقوائم المشروطة)

  كل مستوى يُحسب باستعلام وحده من البيانات نفسها ولا يُجمع من المستوى الذي تحته: المتوسط والنسبة وعدد الأصناف
  لا تُجمع. ولهذا يظهر الريال في سطر الصنف وإن كان المقاس تحته لا ريال له.
*/

import { basesOf, canSplit, FIELDS, inOrder, labelOf, MEASURES, runQuery } from "./inv-query.js";
import { baseOf, change, idOf, textOf, toQuery } from "./inv-report.js";

export const MOST_ROWS = 4, MOST_COLS = 2, MOST_VALUES = 8, WIDEST = 90;       // WIDEST: أعمدة أرقام على الشاشة

/* ───────────── طرق عرض الرقم ───────────── */

const adds = id => !MEASURES[id].needs && !MEASURES[id].count;
const ranged = id => MEASURES[id].needs ? MEASURES[id].needs.every(ranged) : MEASURES[id].period === "range";
/** short = ما يُكتب في رأس العمود بعد اسم الرقم. fits = هل تصلح لهذا الرقم */
export const MODES = {
  "": { name: "الرقم نفسه", fits: () => true },
  all: { name: "النسبة من الإجمالي", short: "% من الإجمالي", unit: "pct", fits: adds },
  up: { name: "النسبة من السطر الأعلى", short: "% من الأعلى", unit: "pct", fits: adds, needs: spec => spec.rows.length > 1 && !spec.flat },
  col: { name: "النسبة من العمود", short: "% من العمود", unit: "pct", fits: adds, needs: spec => spec.cols.length > 0 },
  row: { name: "النسبة من السطر", short: "% من السطر", unit: "pct", fits: adds, needs: spec => spec.cols.length > 0 },
  rank: { name: "الترتيب", short: "الترتيب", unit: "count", fits: () => true },
  run: { name: "المجموع المتراكم", short: "متراكم", fits: adds },
  was: { name: "فترة المقارنة", short: "قبل", fits: ranged, compared: true },
  diff: { name: "الفرق عن فترة المقارنة", short: "الفرق", signed: true, fits: ranged, compared: true },
  rate: { name: "نسبة التغيّر", short: "التغيّر", unit: "pct", signed: true, fits: ranged, compared: true }
};
export { baseOf };
export const modeOf = token => String(token).split("|")[1] || "";
export const unitOf = token => MODES[modeOf(token)].unit || MEASURES[baseOf(token)].unit;
export const tokenOf = (base, mode) => mode ? base + "|" + mode : base;
const isToken = token => { const base = MEASURES[baseOf(token)], mode = MODES[modeOf(token)]; return !!base && !base.hidden && !!mode && mode.fits(baseOf(token)) };

/** أي تعريف محفوظ أو جاء من سؤال ← تعريف كامل يصلح للجدول */
export function normal(spec) {
  const once = (list, most) => list.filter((x, i) => list.indexOf(x) === i).slice(0, most), rows = once((spec.rows || []).concat(spec.then || []).filter(f => FIELDS[f]), MOST_ROWS);
  const values = (spec.values || []).map(token => token === "share" ? "sold|all" : token);
  const flat = spec.flat === undefined ? rows.length > 1 && !!(rows.indexOf("slip") >= 0 || spec.having || spec.absent || spec.limit || (spec.sort && spec.sort.by === "last")) : !!spec.flat && rows.length > 1;
  return Object.assign({}, spec, { rows, cols: once([].concat(spec.cols || []).filter(f => FIELDS[f] && rows.indexOf(f) < 0), MOST_COLS), values: once(values.filter(isToken), MOST_VALUES), flat, limit: spec.limit || 0, hide: spec.hide || {}, then: undefined });
}

export const isSpec = spec => !!spec && Array.isArray(spec.rows) && spec.rows.every(f => FIELDS[f]) && Array.isArray(spec.values) && spec.values.length > 0 && spec.values.every(token => token === "share" || isToken(token));

/* ───────────── الجدول ───────────── */

const TOTAL = { c: 0, id: null, path: "" }, STEP = "\u001f";       // عمود الإجمالي، وفاصل مسار السطر

export class Pivot {
  constructor(model, rules, spec, view) {
    this.model = model; this.rules = rules; this.spec = normal(spec);
    const { rows, cols, values } = this.spec;
    this.depth = rows.length;
    this.bases = values.map(baseOf).filter((id, i, all) => all.indexOf(id) === i);
    this.sizes = rows.map(f => FIELDS[f].size(model));
    this.runs = new Map(); this.kids = new Map(); this.siblings = new Map(); this.sorted = new Map(); this.restRuns = new Map();
    this.query = toQuery(model, Object.assign({}, this.spec, { cols: "", values: this.bases }), view);
    this.exclude();
    this.across = [0, 1, 2].map(c => c > cols.length ? [] : this.bases.filter(id => cols.slice(0, c).every(f => canSplit(id, f))));
    this.kept = this.choose();
    this.setSort(this.spec.sort);
  }

  /** القيم المستبعدة تصير فلتراً بكل ما عداها */
  exclude() {
    const { model, spec, query } = this, hidden = {};
    for (const field in spec.hide) if (FIELDS[field] && spec.hide[field].length) hidden[field] = spec.hide[field].map(text => idOf(model, field, text));
    if (spec.absent) {
      const there = runQuery(model, this.rules, { rows: ["item"], values: ["on"], filters: { place: [idOf(model, "place", spec.absent)] }, from: query.from, to: query.to });
      hidden.item = (hidden.item || []).concat(there.rows.filter(row => row.v[0] > 0).map(row => row.ids[0]));
    }
    for (const field in hidden) {
      const out = new Set(hidden[field]), all = query.filters[field] || Array.from({ length: FIELDS[field].size(model) }, (x, id) => id);
      query.filters[field] = all.filter(id => !out.has(id));
      if (!query.filters[field].length) query.filters[field] = [-9];
    }
  }

  /** شروط على الأرقام ({ value, min, max }): مفاتيح السطور التي تبقى. في الشجرة تُطبَّق على المستوى الأول، وفي القائمة على السطر كله */
  choose() {
    const { having, rows, flat } = this.spec;
    if (!having || !having.length || !rows.length) return null;
    const values = having.map(h => baseOf(h.value)), result = runQuery(this.model, this.rules, Object.assign({}, this.query, { rows: flat ? rows : rows.slice(0, 1), values, compare: "" }));
    return new Set(result.rows.filter(row => having.every((h, i) => { const v = row.v[i]; return v !== null && (h.min === undefined || v >= h.min) && (h.max === undefined || v <= h.max) })).map(row => row.key));
  }

  /* ── الاستعلامات: d = كم حقلاً من الصفوف، c = كم حقلاً من الأعمدة ── */

  run(d, c, only) {
    const values = this.across[c], name = d + "." + c;
    if (!values.length) return null;
    const runs = only ? this.restRuns : this.runs, key = only ? this.sortKey + name : name;
    if (runs.has(key)) return runs.get(key);
    const { kept } = this, chosen = !kept ? null : this.spec.flat || d <= 1 ? row => kept.has(row.key) : row => kept.has(row.ids[0]);
    const pick = only ? list => list.filter(row => only.has(row.key)) : chosen && d ? list => list.filter(chosen) : null;
    const result = runQuery(this.model, this.rules, Object.assign({}, this.query, { rows: this.spec.rows.slice(0, d), cols: this.spec.cols.slice(0, c), values }), pick);
    result.at = new Map(result.rows.map(row => [row.key, row]));
    result.colAt = new Map(result.cols.map(col => [col.id, col]));
    result.slot = {}; values.forEach((id, i) => { result.slot[id] = i });
    runs.set(key, result);
    return result;
  }

  /** نتيجة فيها كل الأرقام لسطور هذا المستوى */
  whole(d) { return this.run(d, this.across[1].length === this.bases.length ? 1 : 0) }

  /** الإجمالي: من أول مستوى محسوب، إلا لو رقم لا يُقسم بأول حقل فيُحسب وحده */
  top(c) {
    const first = this.spec.flat ? this.depth : 1;
    if (!this.depth) return this.run(0, c);
    const result = c ? this.run(first, c) : this.whole(first);
    return result && !this.kept && Object.keys(result.missing).length ? this.run(0, c) : result;
  }
  get past() { return this.top(0).past }
  /** أرقام لا تُقسم بحقل: { base: الحقل } لأول ما يمنعها */
  get missing() {
    const { rows, cols } = this.spec, list = {};
    this.bases.forEach(id => { const field = Object.keys(this.query.filters).concat(rows, cols).find(f => !canSplit(id, f)); if (field) list[id] = field });
    return list;
  }

  /* ── السطور ── */

  /** أبناء سطر، أو سطور المستوى الأول */
  children(parent) {
    if (!this.depth) return [];
    const d = parent ? parent.d + 1 : this.spec.flat ? this.depth : 1;
    if (!this.kids.has(d)) {
      const groups = new Map(), width = this.sizes[d - 1];
      this.whole(d).rows.forEach(row => {
        if (!row.v.some(Boolean) && !(row.was && row.was.some(Boolean) && (this.spec.ended || this.showsPast))) return;      // سطر كله أصفار لا يُعرض
        const up = this.spec.flat ? 0 : Math.floor(row.key / width), line = { kind: "row", d, key: row.key, ids: row.ids, up: null };
        const list = groups.get(up); if (list) list.push(line); else groups.set(up, [line]);
      });
      this.kids.set(d, groups);
    }
    const key = parent ? parent.key : 0, name = d + ":" + key;
    if (!this.sorted.has(name)) {
      const list = (this.kids.get(d).get(parent ? key : 0) || []).slice();
      list.forEach(line => { line.up = parent || null });
      this.sorted.set(name, this.arrange(list, d));
    }
    return this.sorted.get(name);
  }
  /** الجدول يعرض أرقام فترة المقارنة، فما بيع فيها وحدها يظهر أيضاً */
  get showsPast() { return this.spec.values.some(token => MODES[modeOf(token)].compared) }

  setSort(sort) {
    this.sort = sort || null; this.sortKey = JSON.stringify([sort || null, this.spec.limit]) + "#";
    this.sorted.clear(); this.siblings.clear(); this.restRuns.clear(); this.rest = null;
  }

  arrange(list, d) {
    const { spec, sort, model } = this, { flat, rows } = spec, at = flat ? 0 : d - 1, natural = inOrder(model, rows[at]);
    const byLabel = i => { const f = rows[i], order = inOrder(model, f); return order ? (a, b) => order(a.ids[i], b.ids[i]) : (a, b) => labelOf(model, f, a.ids[i]).localeCompare(labelOf(model, f, b.ids[i]), "ar", { numeric: true }) };
    const number = sort && (typeof sort.by === "number" || sort.by === "gain"), last = rows.length - 1;
    if (sort && sort.by === "last" && flat) { const f = byLabel(last), g = byLabel(0); return list.sort((a, b) => (sort.down ? f(b, a) : f(a, b)) || g(a, b)) }
    if (sort && sort.by === "name" && !at) { const f = byLabel(0); return list.sort((a, b) => (sort.down ? f(b, a) : f(a, b)) || a.key - b.key) }
    if (natural && (at || !number)) return list.sort((a, b) => natural(a.ids[at], b.ids[at]) || a.key - b.key);
    if (!spec.values.length) return list;
    const chosen = number ? sort : { by: 0, down: true }, token = spec.values[chosen.by === "gain" ? 0 : chosen.by] || spec.values[0], mode = modeOf(token), column = { col: number && sort.col ? this.colNamed(sort.col) : TOTAL, token: chosen.by === "gain" ? tokenOf(baseOf(token), "diff") : mode === "rank" || mode === "run" ? baseOf(token) : token };
    const keys = new Map(list.map(line => [line, this.value(line, column)])), down = chosen.down;
    const name = byLabel(at);
    return list.sort((a, b) => {
      const x = keys.get(a), y = keys.get(b), noX = x === null || x === undefined, noY = y === null || y === undefined;
      if (noX || noY) { if (noX !== noY) return noX ? 1 : -1 } else if (x !== y) return (x < y ? -1 : 1) * (down ? -1 : 1);       // الفارغ آخراً دائماً
      return name(a, b) || a.key - b.key;
    });
  }

  /** نصوص قيم السطر، ثابتة لو تغيّرت أرقام القيم بعد تحديث البيانات */
  path(line) { return line.path || (line.path = line.ids.map((id, i) => textOf(this.model, this.spec.rows[i], id)).join(STEP)) }

  canOpen(line) { return line.kind === "row" && !this.spec.flat && line.d < this.depth }
  isOpen(line, open) { return this.canOpen(line) && (line.d < open.level) !== open.flips.has(this.path(line)) }

  /** أول N سطراً، وسطر «الباقي» بأرقامه الصحيحة */
  firsts() {
    const all = this.children(null), { limit } = this.spec;
    if (!limit || all.length <= limit + 1) return { shown: all, rest: null };      // سطر واحد زائد يُعرض بدل «الباقي (1)»
    if (!this.rest) this.rest = { kind: "rest", n: all.length - limit, keys: new Set(all.slice(limit).map(line => line.key)), ids: [], d: 0 };
    return { shown: all.slice(0, limit), rest: this.rest };
  }

  /* ── الأعمدة ── */

  /** أعمدة المستوى الأول، ولكل منها ما تحته لو كان مفتوحاً */
  columns(open) {
    const { spec } = this, { cols } = spec, list = [TOTAL];
    if (!cols.length || !this.across[1].length) return { cols: list, more: 0 };
    const outers = this.outers(), inner = cols.length > 1 && this.across[2].length > 0, many = inner && this.top(2).cols.length > 36;
    outers.forEach(col => {
      const isOpen = inner && !many !== open.colFlips.has(col.path);
      list.push(Object.assign({}, col, { canOpen: inner, isOpen }));
      if (isOpen) this.inners(col).forEach(leaf => list.push(leaf));
    });
    return { cols: list, more: 0 };
  }
  outers() { return this.memoCols("1", () => this.colsOf(this.top(1), 1, () => true)) }
  inners(col) { return this.memoCols("2:" + col.id, () => this.colsOf(this.top(2), 2, x => x.ids[0] === col.id)) }
  memoCols(key, build) { this.colLists = this.colLists || new Map(); if (!this.colLists.has(key)) this.colLists.set(key, build()); return this.colLists.get(key) }
  colsOf(result, c, wanted) {
    const field = this.spec.cols[c - 1], natural = inOrder(this.model, field);
    return result.cols.filter(col => wanted(col) && col.v.some(Boolean))
      .map(col => ({ c, id: col.id, ids: col.ids, v: col.v[0] || 0, path: col.ids.map((id, i) => textOf(this.model, this.spec.cols[i], id)).join(STEP) }))
      .sort((a, b) => natural ? natural(a.ids[c - 1], b.ids[c - 1]) : b.v - a.v);
  }
  colNamed(path) {
    if (!path || !this.spec.cols.length || !this.across[1].length) return TOTAL;
    const outer = this.outers().find(col => path === col.path || path.indexOf(col.path + STEP) === 0);
    return !outer ? TOTAL : outer.path === path ? outer : this.across[2].length ? this.inners(outer).find(col => col.path === path) || TOTAL : TOTAL;
  }

  /** ما يظهر الآن: السطور المفتوحة، وعمود لكل رقم تحت كل عمود */
  layout(open) {
    const { cols } = this.columns(open), lines = [], columns = [];
    cols.forEach(col => this.spec.values.forEach((token, i) => { if (this.across[col.c].indexOf(baseOf(token)) >= 0) columns.push({ col, token, i }) }));
    const { shown, rest } = this.firsts();
    const walk = list => list.forEach(line => { lines.push(line); line.open = this.isOpen(line, open); if (line.open) walk(this.children(line)) });
    if (this.depth && this.spec.values.length) walk(shown);
    if (rest) lines.push(rest);
    return { lines, columns: columns.slice(0, WIDEST), more: Math.max(0, columns.length - WIDEST), found: this.children(null).length, total: { kind: "total", ids: [], d: 0 } };
  }

  /* ── الأرقام ── */

  /** الرقم الأصلي في خانة. undefined = لا شيء هنا، null = لا يُحسب هنا */
  raw(line, col, base, side) {
    const { c } = col, plain = line.kind === "row" ? c ? this.run(line.d, c) : this.whole(line.d) : line.kind === "rest" ? this.run(this.spec.flat ? this.depth : 1, c, line.keys) : this.top(c);
    if (!plain || plain.slot[base] === undefined || basesOf([base]).some(id => plain.missing[id] !== undefined) || (MEASURES[base].sellers && this.inWarehouse(line, col))) return null;
    const holder = line.kind === "row" ? plain.at.get(line.key) : c ? plain.colAt.get(col.id) : plain.total, cell = line.kind === "row" && c ? holder && holder.cells.get(col.id) : holder;
    if (!cell) return undefined;
    const numbers = side === "was" ? cell.was : cell.v;
    return numbers ? numbers[plain.slot[base]] : null;
  }

  /** المستودع لا يبيع، فلا معنى فيه لرقم يُقاس على البيع */
  inWarehouse(line, col) {
    const { rows, cols } = this.spec, wh = this.model.warehouseId, at = rows.indexOf("place"), across = cols.indexOf("place");
    return (at >= 0 && line.kind === "row" && line.ids[at] === wh) || (across >= 0 && !!col.ids && col.ids[across] === wh);
  }

  value(line, { col, token }) {
    const base = baseOf(token), mode = modeOf(token), now = this.raw(line, col, base);
    if (!mode) return now;
    if (MODES[mode].compared) {
      const was = this.raw(line, col, base, "was");
      if (mode === "was" || was === undefined || was === null) return was;
      return mode === "diff" ? isFinite(now || 0) && isFinite(was) ? (now || 0) - was : null : change(now || 0, was);
    }
    if (mode === "rank" || mode === "run") return line.kind !== "row" ? null : mode === "rank" && now === undefined ? now : this.along(line, col, base, mode);
    if (now === undefined || now === null) return now;
    const whole = mode === "row" ? this.raw(line, TOTAL, base) : this.raw(mode === "up" && line.up || { kind: "total" }, mode === "all" ? TOTAL : col, base);
    return whole > 0 ? now / whole : null;
  }

  /** الترتيب والمتراكم بين إخوة السطر */
  along(line, col, base, mode) {
    const name = [line.up ? line.up.d + ":" + line.up.key : "", col.c, col.id, base, mode].join("|");
    if (!this.siblings.has(name)) {
      const list = this.children(line.up).map(x => [x.key, this.raw(x, col, base)]), values = new Map();
      if (mode === "run") { let sum = 0; list.forEach(([key, v]) => values.set(key, sum += v || 0)) }
      else { const known = list.filter(x => x[1] !== null && x[1] !== undefined).sort((a, b) => b[1] - a[1]); known.forEach(([key, v], i) => values.set(key, i && known[i - 1][1] === v ? values.get(known[i - 1][0]) : i + 1)) }
      this.siblings.set(name, values);
    }
    const value = this.siblings.get(name).get(line.key);
    return value === undefined ? null : value;
  }

  /* ── ما وراء الرقم ── */

  /** السجلات التي جُمع منها الرقم: { fields, rows } أو null لسطر لا يُفصَّل */
  detail(line, col, base) {
    const { spec, model, query } = this;
    if (line.kind === "rest" || (line.kind === "total" && this.kept && (spec.flat || !this.depth))) return null;
    const filters = Object.assign({}, query.filters), fixed = {}, narrow = (field, ids) => { filters[field] = filters[field] ? filters[field].filter(id => ids.indexOf(id) >= 0) : ids; fixed[field] = ids.length === 1 };
    line.ids.forEach((id, i) => narrow(spec.rows[i], [id]));
    (col.ids || []).forEach((id, i) => narrow(spec.cols[i], [id]));
    if (line.kind === "total" && this.kept) narrow(spec.rows[0], Array.from(this.kept));
    const fields = ["day", "slip", "place", "from", "to", "item", "color", "size"].filter(f => !fixed[f] && canSplit(base, f));
    if (!fields.length) return null;
    const result = runQuery(model, this.rules, Object.assign({}, query, { rows: fields, cols: "", values: [base], filters, compare: "" }));
    const timed = fields[0] === "day";
    result.rows = result.rows.filter(row => row.v[0]).sort((a, b) => (timed ? b.ids[0] - a.ids[0] : 0) || (b.v[0] || 0) - (a.v[0] || 0));
    return { fields, rows: result.rows, total: result.total.v[0] };
  }

  /** النتيجة بشكل التقرير العادي لجملة التلخيص: المستوى الأول وحده، والأرقام الأصلية بلا طرق العرض */
  forHeadline() {
    const { spec, bases, sort } = this, whole = this.whole(spec.flat ? this.depth : 1), order = bases.map(id => whole.slot[id]), take = cell => ({ v: order.map(i => cell.v[i]), was: cell.was ? order.map(i => cell.was[i]) : null });
    const by = sort && typeof sort.by === "number" ? { by: Math.max(0, bases.indexOf(baseOf(spec.values[sort.by] || spec.values[0]))), down: sort.down } : sort;
    return [Object.assign({}, spec, { rows: spec.flat ? spec.rows : spec.rows.slice(0, 1), cols: "", values: bases, sort: by }), { query: this.query, past: whole.past, rows: this.children(null).map(line => Object.assign({ ids: line.ids }, take(whole.at.get(line.key)))), total: take(this.top(0).total) }];
  }
}
