/*
  sheets.js — قراءة ملفات إكسل وCSV على الجهاز، بلا مكتبات وبلا رفع إلى أي مكان.

  يستعمله: استيراد أمر الشراء (po.js)، استيراد الموظفين (hr.js)، الفعالية (rce.js)، والمخزون (inv-files.js).
  نقي: لا document ولا قاعدة بيانات، فيعمل في node كذلك.

    sheetTexts(file)     ← نص كل ورقة، والأعمدة مفصولة بتاب
    eachRow(file, ...)   ← صفوف الملف واحداً واحداً (للملفات الكبيرة)
    parseStatement(text) ← بيان بالعرض: سطر لكل (كود، لون) وعمود لكل مقاس
    parseList(text)      ← بيان بالطول: سطر لكل مقاس
*/

const MAX_SHEET_BYTES = 8e6;   // ورقة أكبر من هذا ليست بياناً يُكتب باليد
const HEADER_SCAN_ROWS = 12;   // صف العناوين ضمن أول 12 صفاً

/* ───────────── أرقام ───────────── */

/** أرقام عربية ← لاتينية */
export const latinDigits = text => String(text)
  .replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 0x0660))
  .replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 0x06f0));

/**
 * رقم من خانة: يقبل 1,234 و(5) والأرقام العربية، والخانة الفارغة صفر.
 * أي نص آخر يرجع NaN حتى لا يتحوّل خطأ القراءة إلى صفر بصمت.
 */
export function cellNumber(value) {
  if (typeof value === "number") return isFinite(value) ? value : NaN;
  let text = latinDigits(value == null ? "" : value).replace(/[\s\u00a0\u200e\u200f]/g, "");
  if (!text) return 0;
  text = text.replace(/٫/g, ".").replace(/٬/g, ",");
  const negative = /^\(.+\)$/.test(text);
  if (negative) text = text.slice(1, -1);
  if (/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(text)) text = text.split(",").join("");
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(text)) return NaN;
  return negative ? -Number(text) : Number(text);
}

/* ───────────── ملف xlsx = أرشيف zip فيه أوراق XML ───────────── */

const ENTITIES = { lt: "<", gt: ">", quot: '"', apos: "'", amp: "&" };

function decodeXml(text) {
  if (text.indexOf("&") < 0) return text;
  return text.replace(/&(#x?[0-9a-fA-F]+|lt|gt|quot|apos|amp);/g, (all, name) => {
    if (ENTITIES[name]) return ENTITIES[name];
    const hex = name.charAt(1).toLowerCase() === "x";
    return String.fromCodePoint(parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10) || 32);
  });
}

/** فهرس الأرشيف: أسماء الملفات بداخله، ودالة تفتح أياً منها كتدفّق */
function openZip(buffer) {
  const bytes = new Uint8Array(buffer), view = new DataView(buffer);
  const END = 0x06054b50, ENTRY = 0x02014b50;

  let end = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === END) { end = i; break }
  }
  if (end < 0) throw new Error("notzip");

  const names = new TextDecoder(), entries = [];
  let at = view.getUint32(end + 16, true);
  for (let left = view.getUint16(end + 10, true); left > 0; left--) {
    if (at + 46 > bytes.length || view.getUint32(at, true) !== ENTRY) break;
    const nameLen = view.getUint16(at + 28, true);
    entries.push({
      name: names.decode(bytes.subarray(at + 46, at + 46 + nameLen)),
      method: view.getUint16(at + 10, true),
      packed: view.getUint32(at + 20, true),
      size: view.getUint32(at + 24, true),
      offset: view.getUint32(at + 42, true)
    });
    at += 46 + nameLen + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
  }

  const stream = entry => {
    const start = entry.offset + 30 + view.getUint16(entry.offset + 26, true) + view.getUint16(entry.offset + 28, true);
    const raw = new Blob([bytes.subarray(start, start + entry.packed)]).stream();
    if (entry.method === 0) return raw;
    if (entry.method !== 8) throw new Error("zipmeth");
    if (typeof DecompressionStream === "undefined") throw new Error("nodecomp");
    return raw.pipeThrough(new DecompressionStream("deflate-raw"));
  };
  return { entries, stream };
}

/** يقرأ التدفّق نصاً على دفعات، ويترك المتصفح يتنفّس كل فترة */
async function readText(stream, onText, onBytes) {
  const reader = stream.getReader(), decoder = new TextDecoder("utf-8");
  let total = 0;
  for (let chunk = 1; ; chunk++) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    onText(decoder.decode(value, { stream: true }));
    if (chunk % 24 === 0 && onBytes) { onBytes(total); await new Promise(next => setTimeout(next, 0)) }
  }
  const rest = decoder.decode();
  if (rest) onText(rest);
}

const ROW = /<(?:\w+:)?row\b[^>]*?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g;
const CELL = /<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g;
const TEXT = /<(?:\w+:)?t\b[^>]*>([\s\S]*?)<\/(?:\w+:)?t>/g;
const VALUE = /<(?:\w+:)?v>([\s\S]*?)<\/(?:\w+:)?v>/;
const SHARED = /<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g;

/** ينادي fn لكل مطابقة (بديل matchAll حتى تعمل المتصفحات الأقدم) */
function eachMatch(pattern, text, fn) {
  pattern.lastIndex = 0;
  let hit;
  while ((hit = pattern.exec(text))) fn(hit);
}

const joinTexts = xml => { let out = ""; eachMatch(TEXT, xml, hit => { out += decodeXml(hit[1]) }); return out };
const columnIndex = letters => { let n = 0; for (let i = 0; i < letters.length; i++) n = n * 26 + letters.charCodeAt(i) - 64; return n - 1 };

function cellText(attributes, body, shared) {
  if (!body) return "";
  if (/\bt="s"/.test(attributes)) { const v = VALUE.exec(body); return v && shared ? shared[+v[1]] || "" : "" }
  if (body.indexOf("<") >= 0 && /<(?:\w+:)?is>/.test(body)) return joinTexts(body);
  const v = VALUE.exec(body);
  return v ? decodeXml(v[1]) : "";
}

/** خلايا صف واحد. خلية بلا عنوان (تصدير Power BI) تأخذ المكان التالي، وبعنوان (ملف محفوظ من إكسل) تأخذ عمودها */
function rowCells(xml, shared) {
  const out = [];
  let next = 0;
  eachMatch(CELL, xml, hit => {
    const ref = /\br="([A-Z]+)\d+"/.exec(hit[1]);
    if (ref) next = columnIndex(ref[1]);
    while (out.length < next) out.push("");
    out[next++] = cellText(hit[1], hit[2], shared);
  });
  return out;
}

/** يستقبل نص الورقة على دفعات وينادي onRow لكل صف اكتمل */
function rowFeeder(onRow, shared) {
  let pending = "";
  return text => {
    pending += text;
    let used = 0;
    eachMatch(ROW, pending, hit => { used = ROW.lastIndex; onRow(hit[1] ? rowCells(hit[1], shared) : []) });
    if (used) pending = pending.slice(used);
  };
}

async function sharedStrings(zip) {
  const entry = zip.entries.find(e => e.name === "xl/sharedStrings.xml");
  if (!entry) return null;
  let xml = "";
  await readText(zip.stream(entry), text => { xml += text });
  const list = [];
  eachMatch(SHARED, xml, hit => list.push(joinTexts(hit[1])));
  return list;
}

/* ───────────── CSV ───────────── */

const isCsv = file => /\.(csv|txt)$/i.test(String(file.name || ""));

function csvRows(text, onRow) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const first = text.split("\n")[0];
  const comma = first.split("\t").length > first.split(",").length ? "\t" : ",";
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (text[i + 1] === '"') { cell += '"'; i++ }
      else quoted = false;
    } else if (ch === '"') quoted = true;
    else if (ch === comma) { row.push(cell); cell = "" }
    else if (ch === "\n") { row.push(cell); onRow(row); row = []; cell = "" }
    else if (ch !== "\r") cell += ch;
  }
  if (cell || row.length) { row.push(cell); onRow(row) }
}

/* ───────────── الواجهة العامة ───────────── */

/**
 * يمرّ على أوراق الملف (الأكبر أولاً) حتى تقول accept() نعم.
 * start() يجهّز قارئاً جديداً لكل ورقة: { row(cells), accept() }.
 */
export async function eachRow(file, start, onProgress) {
  const buffer = await file.arrayBuffer();
  if (isCsv(file)) {
    const reader = start();
    csvRows(new TextDecoder("utf-8").decode(buffer), reader.row);
    return reader.accept();
  }
  const zip = openZip(buffer), shared = await sharedStrings(zip);
  const sheets = zip.entries.filter(e => /^xl\/worksheets\/[^/]+\.xml$/.test(e.name)).sort((a, b) => b.size - a.size).slice(0, 4);
  for (const sheet of sheets) {
    const reader = start(), feed = rowFeeder(reader.row, shared);
    await readText(zip.stream(sheet), feed, bytes => { if (onProgress) onProgress(sheet.size ? Math.min(1, bytes / sheet.size) : 0) });
    const result = reader.accept();
    if (result) return result;
  }
  return null;
}

/** ملف ← نص كل ورقة بترتيب الأوراق، والأعمدة مفصولة بتاب */
export async function sheetTexts(file) {
  const clean = value => String(value == null ? "" : value).replace(/[\t\r\n]+/g, " ");
  const buffer = await file.arrayBuffer();
  if (isCsv(file)) {
    const lines = [];
    csvRows(new TextDecoder("utf-8").decode(buffer), row => lines.push(row.map(clean).join("\t")));
    return [lines.join("\n")];
  }
  const zip = openZip(buffer), shared = await sharedStrings(zip);
  const order = name => +((/(\d+)\.xml$/.exec(name) || [0, 0])[1]);
  const sheets = zip.entries.filter(e => /^xl\/worksheets\/[^/]+\.xml$/.test(e.name)).sort((a, b) => order(a.name) - order(b.name)).slice(0, 6);
  const texts = [];
  for (const sheet of sheets) {
    if (sheet.size > MAX_SHEET_BYTES) continue;
    const lines = [], feed = rowFeeder(row => lines.push(row.map(clean).join("\t")), shared);
    await readText(zip.stream(sheet), feed);
    texts.push(lines.join("\n"));
  }
  return texts;
}

/* ───────────── بيان الحاوية (أمر الشراء) ───────────── */

/** توحيد الكتابة العربية للمقارنة فقط */
export const plainArabic = text => latinDigits(text == null ? "" : text).toLowerCase()
  .replace(/[\u064b-\u0652\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي");

const says = pattern => cell => pattern.test(plainArabic(cell));
const isCodeHead = says(/^(الكود|كود|code|item code|الموديل|موديل|model|item|الصنف)$/i);
const isColorHead = says(/^(اللون|لون|color|colour|الالوان)$/i);
const isSizeHead = says(/^(المقاس|مقاس|المقاسات|size|sizes)$/i);
const isNoteHead = says(/ملاحظ|note|remark/i);
const isCartonHead = says(/كا?رتون|carton|ctn/i);
const isPiecesHead = says(/حب|قطع|pcs|pieces?|units?/i);
const isQtyHead = says(/كميه|العدد|qty|quantity/i);
const isTotalHead = says(/حب|كا?رتون|اجمال|مجموع|total|كميه|qty|carton|pcs/i);
const isTotalRow = row => row.some(says(/^(الاجمالي|اجمالي|المجموع|total|grand total)$/i));
const isSize = cell => /^(\d{1,3}([.,]5)?|xxs|xs|s|m|l|xl|xxl|[2-6]xl|free|f)$/i.test(String(cell || "").trim());

const round2 = n => Math.round(n * 100) / 100;
const pairKey = (code, color) => code + "|" + color;
const textRows = text => String(text || "").split(/\r?\n/).map(line => line.split("\t").map(cell => latinDigits(cell).trim())).filter(row => row.some(Boolean));
const emptyStatement = () => ({ ok: false, lines: [], sizes: [], colors: 0, ctn: {}, title: "", notes: {} });

/** سطر فوق العناوين فيه خانة واحدة = عنوان البيان */
function readTitle(rows, head, out) {
  for (let i = 0; i < head && !out.title; i++) {
    const filled = rows[i].filter(Boolean);
    if (filled.length === 1) out.title = filled[0].slice(0, 200);
  }
}

function keepNote(out, code, cell) {
  const note = String(cell || "").trim();
  if (note && !out.notes[code]) out.notes[code] = note.slice(0, 100);
}

/** صف العناوين في البيان بالعرض: فيه مقاسان فأكثر، ومعهما عنوان معروف أو مقاسات متصاعدة */
function wideHeadIndex(rows) {
  for (let i = 0; i < rows.length && i < HEADER_SCAN_ROWS; i++) {
    const sizes = rows[i].filter(isSize);
    if (sizes.length < 2) continue;
    if (rows[i].some(isCodeHead) || rows[i].some(isColorHead)) return i;
    const nums = sizes.map(s => parseFloat(String(s).replace(",", "."))).filter(n => n === n);
    const rising = nums.length >= 3 && nums.every((n, k) => !k || n > nums[k - 1]) && nums[nums.length - 1] - nums[0] <= 40;
    if (rising) return i;
  }
  return -1;
}

/** بيان بالعرض. خانة الكود المدموجة تأخذ الكود الذي فوقها */
export function parseStatement(text) {
  const rows = textRows(text), out = emptyStatement(), headAt = wideHeadIndex(rows);
  if (headAt < 0) return out;
  const head = rows[headAt];
  readTitle(rows, headAt, out);

  let codeAt = head.findIndex(isCodeHead), colorAt = head.findIndex(isColorHead), cartonAt = -1, noteAt = -1;
  const sizeCols = [], free = [];
  head.forEach((cell, i) => {
    if (i === codeAt || i === colorAt) return;
    if (isSize(cell) && !isTotalHead(cell)) sizeCols.push(i);
    else if (isCartonHead(cell)) cartonAt = i;
    else if (noteAt < 0 && isNoteHead(cell)) noteAt = i;
  });
  if (sizeCols.length < 2) return out;

  // بلا عنوان للكود أو اللون: أول عمودين ليسا مقاساً ولا إجمالياً
  head.forEach((cell, i) => { if (sizeCols.indexOf(i) < 0 && i !== cartonAt && i !== noteAt && !isTotalHead(cell)) free.push(i) });
  if (codeAt < 0) { const i = free.find(k => k !== colorAt); if (i === undefined) return out; codeAt = i }
  if (colorAt < 0) { const i = free.find(k => k !== codeAt); colorAt = i === undefined ? -1 : i }

  const seen = new Set();
  let above = "";
  for (const row of rows.slice(headAt + 1)) {
    if (isTotalRow(row)) continue;
    let code = String(row[codeAt] || "").trim();
    const color = colorAt >= 0 ? String(row[colorAt] || "").trim() : "";
    if (!code) { if (!above || !sizeCols.some(i => cellNumber(row[i]) > 0)) continue; code = above }
    if (!/[0-9A-Za-z]/.test(code)) continue;
    above = code;
    if (noteAt >= 0) keepNote(out, code, row[noteAt]);
    let any = false;
    for (const i of sizeCols) {
      const qty = cellNumber(row[i]), size = String(head[i]).trim(), key = pairKey(code, color) + "|" + size;
      if (!(qty > 0) || seen.has(key)) continue;
      seen.add(key);
      out.lines.push({ c: code.slice(0, 40), cl: color.slice(0, 40), z: size.slice(0, 20), q: round2(qty) });
      any = true;
    }
    if (!any) continue;
    out.colors++;
    const cartons = cartonAt >= 0 ? cellNumber(row[cartonAt]) : 0;
    if (cartons > 0) out.ctn[pairKey(code, color)] = cartons;
  }
  out.sizes = sizeCols.map(i => String(head[i]).trim());
  out.ok = out.lines.length > 0;
  return out;
}

/** بيان بالطول: يُعرف بصف عناوين فيه الكود والمقاس والكمية معاً */
export function parseList(text) {
  const rows = textRows(text), out = Object.assign(emptyStatement(), { tall: true });
  const headAt = rows.slice(0, HEADER_SCAN_ROWS).findIndex(row => row.some(isCodeHead) && row.some(isSizeHead) && row.some(c => isQtyHead(c) || isPiecesHead(c)));
  if (headAt < 0) return out;
  const head = rows[headAt], col = test => head.findIndex(test);
  const codeAt = col(isCodeHead), colorAt = col(isColorHead), sizeAt = col(isSizeHead), cartonAt = col(isCartonHead), noteAt = col(isNoteHead);
  let qtyAt = col(c => isPiecesHead(c) && !isCartonHead(c));
  if (qtyAt < 0) qtyAt = col(c => isQtyHead(c) && !isCartonHead(c));
  if (qtyAt < 0) return out;
  readTitle(rows, headAt, out);

  const byKey = new Map(), pairs = new Set();
  let codeAbove = "", colorAbove = "";
  for (const row of rows.slice(headAt + 1)) {
    if (isTotalRow(row)) continue;
    const own = String(row[codeAt] || "").trim(), code = own || codeAbove;
    let color = colorAt >= 0 ? String(row[colorAt] || "").trim() : "";
    if (!color && !own) color = colorAbove;           // اللون مدموج كذلك ما دام الكود نفسه
    const qty = cellNumber(row[qtyAt]);
    if (!code || !/[0-9A-Za-z]/.test(code) || !(qty > 0)) continue;
    codeAbove = code; colorAbove = color;
    const size = String(row[sizeAt] || "").trim().slice(0, 20);
    if (size && out.sizes.indexOf(size) < 0) out.sizes.push(size);
    if (noteAt >= 0) keepNote(out, code, row[noteAt]);

    const cartons = cartonAt >= 0 ? cellNumber(row[cartonAt]) : 0, pair = pairKey(code, color), key = pair + "|" + size;
    let line = byKey.get(key);
    if (!line) { line = { c: code.slice(0, 40), cl: color.slice(0, 40), z: size, q: 0 }; byKey.set(key, line); out.lines.push(line) }
    line.q = round2(line.q + qty);
    if (cartons > 0) { line.cn = round2((line.cn || 0) + cartons); out.ctn[pair] = (out.ctn[pair] || 0) + cartons }
    if (!pairs.has(pair)) { pairs.add(pair); out.colors++ }
  }
  out.ok = out.lines.length > 0;
  return out;
}
