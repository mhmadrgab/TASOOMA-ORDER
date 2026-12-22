/*
  inv-pack.js — ضغط بيانات المخزون وفكّها كما تُحفظ في القاعدة. نقي.

  كل مستند في stk و stkv يحمل z = نص JSON مضغوط (gzip) بحروف base64.
  ما زاد على حد المستند يُقسَم أجزاء تُجمع نصاً قبل الفكّ.
*/

const PART_CHARS = 880000;   // حد المستند في القاعدة 1.2 ميجا

function toBase64(bytes) {
  let text = "";
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
  return btoa(text);
}

function fromBase64(text) {
  const raw = atob(text), bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

const through = (bytes, transform) => new Response(new Blob([bytes]).stream().pipeThrough(transform));

export async function compress(value) {
  const packed = await through(JSON.stringify(value), new CompressionStream("gzip")).arrayBuffer();
  return toBase64(new Uint8Array(packed));
}

export async function expand(text) {
  return JSON.parse(await through(fromBase64(text), new DecompressionStream("gzip")).text());
}

export function splitParts(text) {
  const parts = [];
  for (let i = 0; i < text.length; i += PART_CHARS) parts.push(text.slice(i, i + PART_CHARS));
  return parts.length ? parts : [""];
}

/**
 * جدول خام من برنامج الربط: { c: أسماء الأعمدة، t: نوع كل عمود (s نص، n رقم)، d: قاموس كل عمود نصي، r: الخانات صفاً بعد صف }.
 * ينادي onRow بدالتين: num(عمود) وtext(عمود).
 */
export function eachRawRow(table, onRow) {
  if (!table || !Array.isArray(table.c) || !Array.isArray(table.r)) return;
  const width = table.c.length, at = {}, cells = table.r;
  if (!width) return;
  table.c.forEach((name, i) => { at[name] = i });
  let start = 0;
  const num = name => at[name] === undefined ? 0 : +cells[start + at[name]] || 0;
  const text = name => {
    const i = at[name];
    if (i === undefined) return "";
    const value = cells[start + i];
    if (table.t.charAt(i) !== "s") return String(value);
    const word = (table.d[i] || [])[value];
    return word === undefined ? "" : String(word);
  };
  for (; start + width <= cells.length; start += width) onRow({ num, text });
}
