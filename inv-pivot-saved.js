/*
  inv-pivot-saved.js — التقارير المحفوظة. تعريفات فقط بلا أرقام: { id, name, spec, filters }
    «تقاريري» على هذا الجهاز، و«تقارير الشركة» يحفظها المالك فيراها كل من له القسم (stk/cfg: { t: "rep", k, s }).
  ومعها آخر تقرير فُتح، فيُفتح من المعرض كما تُرك.
*/

import { isSpec } from "./inv-pivot.js";

const STORE = "inv_reports", LAST = "inv_table", MOST = 60;
export const MOST_SHARED = 12;

const read = key => { try { return JSON.parse(localStorage.getItem(key) || "null") } catch (error) { return null } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true } catch (error) { return false } };

export const mine = () => { const list = read(STORE); return Array.isArray(list) ? list.filter(r => r && r.id && isSpec(r.spec)) : [] };
export const shared = app => app.source.settings.ov.filter(o => o && o.t === "rep").map(o => { try { return Object.assign(JSON.parse(o.s), { id: o.k, shared: true }) } catch (error) { return null } }).filter(r => r && isSpec(r.spec));
export const find = (app, id) => mine().concat(shared(app)).find(r => r.id === id);

export const keepMine = report => write(STORE, [report].concat(mine().filter(r => r.id !== report.id)).slice(0, MOST));
export const dropMine = id => write(STORE, mine().filter(r => r.id !== id));
/** report = null يزيله */
export const keepShared = (app, id, report) => app.source.saveSettings(({ ov }) => ({ ov: ov.filter(o => o && !(o.t === "rep" && o.k === id)).concat(report ? [{ t: "rep", k: id, s: JSON.stringify(report) }] : []) }));

export const lastTable = () => { const last = read(LAST); return last && isSpec(last.spec) ? last : null };
export const keepLast = table => write(LAST, table);
