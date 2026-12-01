/* Sổ xét nghiệm — quy đổi đơn vị về đơn vị chuẩn của app (đơn vị SI hay dùng ở Việt Nam).
   Mỗi xét nghiệm: canon = đơn vị chuẩn (trùng danh mục), same = các cách viết khác của cùng đơn vị,
   alts = đơn vị khác + cách đổi. Đổi cả kết quả lẫn khoảng tham chiếu. */
(function (root) {
  'use strict';
  const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
  // chuẩn hoá cách viết đơn vị: "10⁹/L", "x10^9/l", "10*9/L", "10E9/L" → "10^9/l"; µ/μ/mc → u
  function uk(u) {
    let s = String(u || '').replace(/(10)\s*([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (m, a, b) => a + '^' + b.split('').map(c => SUP[c]).join(''));
    s = s.replace(/[²³]/g, c => SUP[c]).normalize('NFKC').toLowerCase()
      .replace(/[µμ]/g, 'u').replace(/mc(?=g|mol|l)/g, 'u').replace(/\s+/g, '').replace(/[×*]/g, 'x')
      .replace(/^x(?=10)/, '').replace(/^10(?:\^|x|e|\*\*)?(?=\d)/, '10^')
      .replace(/[.,;:]+$/, '').replace(/(\d),(\d)/g, '$1.$2').replace(/litre|liter/g, 'l');
    return s;
  }
  const C9 = ['g/l', '10^9/l', '10^3/ul', '10^3/mm3', 'k/ul', 'k/mm3', 'nghin/mm3', 'x10^9/l'];
  const PERUL9 = { name: '/mm³ (tế bào/µL)', keys: ['/ul', '/mm3', 'tb/mm3', 'tb/ul', 'cells/ul', 'cell/ul', '/cmm', 'mm3', 'ul'], f: v => v / 1000, how: '÷1000' };
  const C12 = ['t/l', '10^12/l', '10^6/ul', '10^6/mm3', 'm/ul', 'm/mm3', 'trieu/mm3', 'tr/mm3'];
  const PERUL12 = { name: '/mm³ (tế bào/µL)', keys: ['/ul', '/mm3', 'cells/ul', 'tb/mm3'], f: v => v / 1e6, how: '÷1.000.000' };
  const lin = (name, keys, k) => ({ name, keys, f: v => v * k, k, how: '×' + String(k).replace('.', ',') });
  const MGDL = k => lin('mg/dL', ['mg/dl', 'mg%', 'mg/100ml'], k);
  const GDL = lin('g/dL', ['g/dl', 'g%', 'g/100ml'], 10);
  const U = {};
  const def = (ids, canon, same, alts) => { for (const id of ids.split(',')) U[id] = { canon, same: [uk(canon), ...same.map(uk)], alts: (alts || []).map(a => Object.assign({}, a, { keys: a.keys.map(uk) })) }; };

  def('wbc,neu_abs,lym_abs,mono_abs,eos_abs,baso_abs,plt,nrbc_abs', 'G/L', C9, [PERUL9]);
  def('rbc', 'T/L', C12, [PERUL12]);
  def('hgb', 'g/L', [], [GDL, lin('mmol/L', ['mmol/l'], 16.11)]);
  def('mchc', 'g/L', [], [GDL]);
  def('hct', '%', [], [lin('L/L (phân số)', ['l/l', 'ratio'], 100)]);
  def('mcv', 'fL', ['fl', 'um3', 'u3'], []);
  def('mch', 'pg', ['pg/cell', 'pg'], []);
  def('pt,aptt', 'giây', ['s', 'sec', 'giay', 'gy', 'seconds', 'second'], []);
  def('fib', 'g/L', [], [lin('mg/dL', ['mg/dl'], 0.01)]);
  def('glu', 'mmol/L', ['mmol/l'], [MGDL(0.0555)]);
  U.hba1c = { canon: '%', same: ['%', '%hb', '%ngsp', 'ngsp%'].map(uk), alts: [{ name: 'mmol/mol (IFCC)', keys: ['mmol/mol', 'mmol/molhb'].map(uk), f: v => 0.09148 * v + 2.152, how: 'đổi IFCC → NGSP' }] };
  def('chol,ldl,hdl', 'mmol/L', ['mmol/l'], [MGDL(0.02586)]);
  def('tg', 'mmol/L', ['mmol/l'], [MGDL(0.01129)]);
  def('ast,alt,ggt,alp', 'U/L', ['iu/l', 'u/l', 'ui/l', 'mu/ml'], [lin('µkat/L', ['ukat/l'], 60)]);
  def('bil,bild', 'µmol/L', ['umol/l'], [MGDL(17.1)]);
  def('prot,alb', 'g/L', [], [GDL]);
  def('nh3', 'µmol/L', ['umol/l'], [lin('µg/dL', ['ug/dl'], 0.5872)]);
  U.ure = { canon: 'mmol/L', same: [uk('mmol/l')], alts: [lin('mg/dL (urê)', [uk('mg/dl')], 0.1665)], bun: lin('mg/dL (BUN)', [uk('mg/dl')], 0.357) };
  def('cre', 'µmol/L', ['umol/l'], [MGDL(88.4), lin('mmol/L', ['mmol/l'], 1000)]);
  def('ua', 'µmol/L', ['umol/l'], [MGDL(59.48), lin('mmol/L', ['mmol/l'], 1000)]);
  def('egfr', 'mL/ph/1,73m²', ['ml/min/1.73m2', 'ml/ph/1.73m2', 'ml/phut/1.73m2', 'ml/min', 'ml/phut', 'ml/ph', 'ml/min/1.73', 'ml/ph/1.73'], []);
  def('na,k,cl,hco3', 'mmol/L', ['mmol/l', 'meq/l'], []);
  def('ca', 'mmol/L', ['mmol/l'], [MGDL(0.2495), lin('mEq/L', ['meq/l'], 0.5)]);
  def('mg', 'mmol/L', ['mmol/l'], [MGDL(0.4114), lin('mEq/L', ['meq/l'], 0.5)]);
  def('phos', 'mmol/L', ['mmol/l'], [MGDL(0.3229)]);
  def('tac,csa,evr', 'ng/mL', ['ng/ml', 'ug/l'], []);
  def('mpa', 'µg/mL', ['ug/ml', 'mg/l'], []);
  def('antihbs', 'IU/L', ['iu/l', 'miu/ml', 'mui/ml', 'u/l'], []);
  def('tsh', 'mIU/L', ['miu/l', 'uiu/ml', 'mu/l', 'uu/ml', 'mui/l', 'uui/ml'], []);
  def('ft4', 'pmol/L', ['pmol/l'], [lin('ng/dL', ['ng/dl'], 12.87)]);
  def('ft3', 'pmol/L', ['pmol/l'], [lin('pg/mL', ['pg/ml'], 1.536)]);
  def('fer', 'ng/mL', ['ng/ml', 'ug/l'], [lin('pmol/L', ['pmol/l'], 0.445)]);
  def('vitd', 'ng/mL', ['ng/ml', 'ug/l'], [lin('nmol/L', ['nmol/l'], 0.4006)]);
  def('afp,cea,psa', 'ng/mL', ['ng/ml', 'ug/l'], []);
  def('ca199,ca125', 'U/mL', ['u/ml', 'ku/l', 'iu/ml'], []);
  def('crp', 'mg/L', ['mg/l'], [lin('mg/dL', ['mg/dl'], 10)]);

  /* ---------- tiện ích số ---------- */
  const NUM = /[-+]?\d+(?:[.,]\d+)?/g;
  const toNum = s => parseFloat(String(s).replace(',', '.'));
  function fmt(v) {
    if (!isFinite(v)) return '';
    const a = Math.abs(v);
    const r = a >= 1000 ? Math.round(v) : Number(v.toPrecision(a >= 100 ? 4 : 3));
    return String(r);
  }
  function convText(text, f) { return String(text || '').replace(NUM, m => fmt(f(toNum(m)))); }

  /* nhận đơn vị của một dòng: 'canon' | phần tử alts | null (không rõ) */
  function classify(id, unit, label) {
    const d = U[id]; if (!d) return { kind: 'none' };
    const k = uk(unit);
    if (!k) return { kind: 'unknown' };
    if (d.same.includes(k)) return { kind: 'canon' };
    const isBun = /\bbun\b|urea\s*nitrogen|nit[ơo]\s*ur[eê]/i.test(String(label || ''));
    if (id === 'ure' && isBun && d.bun.keys.includes(k)) return { kind: 'alt', alt: d.bun };
    for (const a of d.alts) if (a.keys.includes(k)) return { kind: 'alt', alt: a };
    // cách viết lạ nhưng gần đúng (ví dụ "mmol/L" bị dính chữ)
    for (const s of d.same) if (s.length >= 4 && (k.startsWith(s) || k.endsWith(s))) return { kind: 'canon' };
    for (const a of d.alts) for (const key of a.keys) if (key.length >= 4 && (k.startsWith(key) || k.endsWith(key))) return { kind: 'alt', alt: a };
    return { kind: 'unknown' };
  }
  function altsOf(id, label) {
    const d = U[id]; if (!d) return [];
    const list = d.alts.slice();
    if (id === 'ure') { if (/\bbun\b/i.test(String(label || ''))) list.unshift(d.bun); else list.push(d.bun); }
    return list;
  }
  /* đổi một dòng kết quả đã nhận tên (row.testId) về đơn vị chuẩn.
     test: mục danh mục (để đoán khi đơn vị không đọc được). Trả về row mới. */
  function normalizeRow(row, test, nopts) {
    const id = row.testId, d = U[id];
    if (!d || !test || test.type === 'text') return row;
    const v = toNum(String(row.value).replace(/^[<>≤≥]=?\s*/, ''));
    if (!isFinite(v)) return row;
    const c = classify(id, row.unit, row.label);
    let alt = c.kind === 'alt' ? c.alt : null, guessed = false;
    if (c.kind === 'unknown' && (!uk(row.unit) || (nopts && nopts.guess))) {
      // không đọc được đơn vị: nếu số nằm ngoài xa khoảng thường gặp mà đổi đơn vị thì hợp lý → đoán
      const lo = test.lo != null ? +test.lo : null, hi = test.hi != null ? +test.hi : null;
      const ok = x => (lo == null || x >= lo / 5) && (hi == null || x <= hi * 5);
      if ((lo != null || hi != null) && !ok(v)) {
        for (const a of altsOf(id, row.label)) { const x = a.f(v); if (ok(x) && (lo == null || x >= lo / 2) && (hi == null || x <= hi * 2)) { alt = a; guessed = true; break; } }
      }
    }
    if (!alt) return Object.assign({}, row, { unitKind: c.kind });
    const out = Object.assign({}, row);
    out.raw = row.value; out.rawRef = row.ref; out.rawUnit = row.unit; out.src = alt.name;
    out.value = convText(row.value, alt.f);
    out.ref = row.ref ? convText(row.ref, alt.f) : '';
    out.conv = { from: alt.name, to: d.canon, how: alt.how, guessed };
    if (guessed) out.unsure = true;
    return out;
  }
  /* đổi lại theo đơn vị người dùng chọn ở màn soát (name = tên đơn vị, '' = đơn vị chuẩn) */
  function reconvert(row, name) {
    const base = { value: row.raw != null ? row.raw : row.value, ref: row.raw != null ? row.rawRef : row.ref };
    const out = Object.assign({}, row, { raw: base.value, rawRef: base.ref, src: name || '' });
    if (!name) { out.value = base.value; out.ref = base.ref || ''; out.conv = null; return out; }
    const a = altsOf(row.testId, row.label).find(x => x.name === name); if (!a) return row;
    out.value = convText(base.value, a.f); out.ref = base.ref ? convText(base.ref, a.f) : '';
    out.conv = { from: a.name, to: U[row.testId].canon, how: a.how, guessed: false };
    return out;
  }
  /* một xét nghiệm in ở 2 đơn vị → giữ dòng đơn vị chuẩn; chỉ có đơn vị khác → đổi */
  function resolveRows(rows, testById, ropts) {
    const groups = new Map();
    rows.forEach((r, i) => { if (!r.testId) return; if (!groups.has(r.testId)) groups.set(r.testId, []); groups.get(r.testId).push(i); });
    const drop = new Set();
    for (const [id, idx] of groups) {
      if (idx.length < 2) continue;
      const t = testById(id), lo = t && t.lo != null ? +t.lo : null, hi = t && t.hi != null ? +t.hi : null;
      const plaus = i => { const v = toNum(String(rows[i].value).replace(/^[<>≤≥]=?\s*/, '')); return isFinite(v) && (lo == null || v >= lo / 5) && (hi == null || v <= hi * 5); };
      const score = i => { const k = classify(id, rows[i].unit, rows[i].label).kind; return k === 'canon' ? 3 : k === 'unknown' && plaus(i) && (lo != null || hi != null) ? 2.5 : k === 'alt' || k === 'none' ? 2 : 1; };
      let best = idx[0]; for (const i of idx) if (score(i) > score(best)) best = i;
      for (const i of idx) if (i !== best) drop.add(i);
      if (!rows[best].star && idx.some(i => rows[i].star)) rows[best].star = true;
    }
    return rows.filter((r, i) => !drop.has(i)).map(r => r.testId ? normalizeRow(r, testById(r.testId), ropts) : r);
  }
  const api = { U, uk, classify, altsOf, normalizeRow, reconvert, resolveRows, convText, fmt };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.SxnUnits = api;
})(typeof self !== 'undefined' ? self : this);
