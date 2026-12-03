/* Sổ xét nghiệm — bộ đọc phiếu chạy ngay trên máy (không gửi dữ liệu đi đâu).
   PDF có chữ: lấy chữ bằng pdf.js. Ảnh chụp / PDF scan: nhận chữ bằng Tesseract (tiếng Việt).
   Cả hai cùng đi qua parseLines(): tìm cột "Kết quả / Đơn vị / Khoảng tham chiếu", ghép từng dòng. */
(function (root) {
  'use strict';
  const strip = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd');
  const nk = s => strip(s).toLowerCase().replace(/[^a-z0-9#%]/g, '');
  const words = s => strip(s).toLowerCase().replace(/[^a-z0-9#%]+/g, ' ').trim();
  const DATE_RE = /(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*((?:19|20)\d{2})/;
  const isoOf = m => m ? `${m[3]}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}` : '';
  const validIso = s => { const d = new Date(s + 'T00:00:00'); return !isNaN(d) && s.length === 10; };
  const titleCase = s => String(s || '').toLocaleLowerCase('vi').replace(/(^|\s)(\S)/g, (a, b, c) => b + c.toLocaleUpperCase('vi')).trim();

  // tên người: 2–6 chữ, chữ nào cũng viết hoa đầu (hoặc cả dòng in hoa), không có số
  const NAME_STOP = /^(Ngày|Ký|Khoa|Phòng|Bệnh|Người|Chữ|Số|Mã|Giới|Năm|Tuổi|Địa|Điện|Chẩn|Tái|Lời|Sinh)$/;
  const TITLE_RE = /^(?:(?:PGS|GS|TS|ThS|BS|BSCK(?:I{1,2}|1|2)?|CK(?:I{1,2}|1|2)|BSNT|KTV|CN|ĐD)\.?\s*)+/;
  function isName(n) {
    const w = String(n || '').replace(TITLE_RE, '').trim().split(/\s+/).filter(Boolean);
    if (w.length < 2 || w.length > 6) return false;
    return w.every(x => /^\p{Lu}[\p{L}]*\.?$/u.test(x) && !NAME_STOP.test(x));
  }
  function firstNameWords(s) { // lấy cụm chữ hoa đầu liên tiếp, dừng ở chữ thường hoặc từ dừng
    const keep = [];
    for (const x0 of String(s || '').trim().split(/\s+/)) {
      const x = x0.replace(/[.,;:·…]+$/, ''), end = x !== x0; // "AN.." "An," → An, dừng sau chữ có dấu câu
      if (!/^\p{Lu}[\p{L}]*$/u.test(x) || NAME_STOP.test(x)) break; keep.push(x); if (end || keep.length >= 6) break;
    }
    return keep.join(' ');
  }

  // ---- lời dặn / ghi chú của bác sĩ ----
  const ADV_LABEL = /^\s*(Lời\s*dặn|Dặn\s*dò|Hướng\s*dẫn|Ghi\s*chú|Nhận\s*xét|Kết\s*luận|Đề\s*nghị|Lưu\s*ý|Chế\s*độ\s*ăn|Tư\s*vấn)\s*[:：]\s*/i;
  const ADV_STOP = /^\s*(\*|Tái\s*khám|Ngày\s*(ký|hẹn|in)|Hẹn\s*(tái\s*khám|khám)|(ThS|TS|PGS|BS|Bác\s*sĩ)\b[^:]*$|Chẩn\s*đoán|Sinh\s*hiệu|Họ\s*(và\s*)?tên|Người\s*(ký|thực\s*hiện|duyệt)|Kỹ\s*thuật\s*viên|Khoa\b|Nhân\s*viên)/i;
  const ADV_JUNK = /BHYT|bảo\s*hiểm|đăng\s*ký\s*tái\s*khám|ứng\s*dụng|UMC\s*Care|quét\s*mã|thanh\s*toán|viện\s*phí|điện\s*thoại|hỗ\s*trợ|đơn\s*thuốc\s*dùng\s*một\s*lần|có\s*giá\s*trị|Signature|kết\s*quả\s*ngoài\s*khoảng|khoảng\s*tham\s*chiếu|trang\s*\d|website|www\.|http/i;
  function adviceOf(T) {
    const lines = String(T || '').split('\n'), items = [];
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(ADV_LABEL); if (!m) continue;
      const block = [lines[i].slice(m[0].length)];
      for (let j = i + 1; j < lines.length && j <= i + 14; j++) {
        const l = lines[j]; if (!l.trim() || ADV_STOP.test(l) || ADV_LABEL.test(l)) break; block.push(l);
      }
      let cur = '';
      const push = () => { const x = cur.replace(/\s+/g, ' ').replace(/[;,\s]+$/, '').trim(); if (x.length >= 3 && !ADV_JUNK.test(x) && !items.includes(x)) items.push(x); cur = ''; };
      for (const raw of block) {
        const l = raw.trim(); if (!l) continue;
        const prevUp = /[\p{Lu}]{2,}$/u.test(cur), thisUp = l === l.toUpperCase() && /\p{Lu}/u.test(l) && l.split(/\s+/).length <= 3;
        const cont = cur && (/^[\p{Ll}(\[,;–-]/u.test(l) || (prevUp && thisUp) || /[,(\[–-]$/.test(cur) || /\b(các|có|và|của|cho|với|dù|đã|được|để)$/i.test(cur));
        if (cont) cur += ' ' + l; else { if (cur) push(); cur = l; }
      }
      if (cur) push();
    }
    return items.slice(0, 15);
  }

  // chữ theo từng cột: phiếu khám/toa thường chia 2 cột; ghép theo dòng sẽ trộn 2 cột vào nhau
  function columnText(pages) {
    const out = [];
    for (const pg of pages) {
      const segs = [], hs = [];
      for (const L of pg.lines) {
        const its = (L.items || []).filter(i => i && i.s != null && i.x != null);
        if (!its.length) { segs.push({ x: 0, y: L.y, t: L.text }); continue; }
        let cur = null, brk = false;
        for (const it of its) {
          hs.push(it.h || 8);
          let tx = String(it.s).trim();
          if (/^[|¦│]/.test(tx)) { brk = true; tx = tx.replace(/^[|¦│]+\s*/, ''); } // vạch kẻ chia cột (ảnh chụp)
          if (!tx) continue;
          const gap = cur ? it.x - cur.r : 0, lim = Math.max(12, 1.6 * (it.h || 8));
          if (!cur || gap > lim || brk) { cur = { x: it.x, y: L.y, r: it.x + (it.w || 0), parts: [] }; segs.push(cur); brk = false; }
          cur.parts.push(tx); cur.r = Math.max(cur.r, it.x + (it.w || 0));
        }
      }
      for (const g of segs) if (g.parts) g.t = g.parts.join(' ').replace(/\s+/g, ' ');
      hs.sort((a, b) => a - b); const tol = Math.max(10, hs.length ? hs[hs.length >> 1] * 1.5 : 10);
      const xs = segs.map(g => g.x).sort((a, b) => a - b), cl = [];
      for (const x of xs) { const c = cl[cl.length - 1]; if (c && x - c.x1 <= tol) { c.x1 = x; c.n++; } else cl.push({ x0: x, x1: x, n: 1 }); }
      const starts = cl.filter(c => c.n >= 3).map(c => c.x0);
      if (starts.length < 2) { out.push(pg.lines.map(l => l.text).join('\n')); continue; }
      const cols = starts.map(() => []);
      for (const g of segs) { let k = 0; for (let i = 0; i < starts.length; i++) if (g.x >= starts[i] - tol) k = i; cols[k].push(g); }
      for (const c of cols) { c.sort((a, b) => a.y - b.y || a.x - b.x); out.push(c.map(g => g.t).join('\n')); }
    }
    return out.join('\n');
  }

  /* ---------- nhận diện tên xét nghiệm ---------- */
  const DROP = ['dinh luong', 'do hoat do', 'xet nghiem', 'dinh tinh', 'mau toan phan', 'huyet thanh', 'huyet tuong', 'tren may tu dong', 'bang may tu dong', 'bang may'];
  function cleanLabel(label) {
    let w = ' ' + words(String(label).replace(/\[[^\]]*\]/g, ' ')) + ' ';
    for (const d of DROP) w = w.split(' ' + d + ' ').join(' ');
    return w.replace(/^[\s\-.:]+/, '').trim();
  }
  function lev(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
    return prev[n];
  }
  function buildMatcher(tests, mopts) {
    const allowFuzzy = !mopts || mopts.fuzzy !== false;
    const exact = new Map(), list = [];
    const add = (key, t, len) => { if (!key) return; if (!exact.has(key)) exact.set(key, t); list.push({ key, t, len }); };
    for (const t of tests) {
      const cands = new Set([t.name, t.id, ...(t.aliases || [])]);
      const m = String(t.name).match(/^(.*?)\s*\((.+)\)\s*$/); if (m) { cands.add(m[1]); cands.add(m[2]); }
      for (const c of cands) {
        const w = words(c); if (!w) continue;
        add(nk(c), t, w.length);
        add(w.replace(/ /g, ''), t, w.length);
      }
    }
    const wordList = list.filter(x => x.key.length >= 3);
    return function match(label) {
      const raw = String(label || '');
      const variants = [raw, raw.replace(/\([^)]*\)/g, ' '), cleanLabel(raw), cleanLabel(raw.replace(/\([^)]*\)/g, ' '))];
      const inPar = raw.match(/\(([^)]+)\)/g); if (inPar) for (const p of inPar) variants.push(p.slice(1, -1));
      for (const v of variants) { const k = nk(v); if (k && exact.has(k)) return exact.get(k); }
      // chứa trọn một tên/tên gọi khác (ưu tiên tên dài nhất)
      const lw = ' ' + cleanLabel(raw) + ' ';
      let best = null;
      for (const x of wordList) {
        const cw = ' ' + words(x.key === nk(x.t.id) ? x.t.id : x.key) + ' ';
        if (x.key.length < 3) continue;
        if (lw.includes(cw) || lw.replace(/ /g, '').includes(x.key) && x.key.length >= 6) {
          if (!best || x.key.length > best.key.length) best = x;
        }
      }
      if (best) return best.t;
      // gần đúng (chữ nhận sai 1–2 ký tự trên ảnh chụp) — chỉ khi đọc ảnh
      if (!allowFuzzy) return null;
      const k = nk(cleanLabel(raw.replace(/\([^)]*\)/g, ' '))).replace(/%+/g, '%').replace(/#+/g, '#');
      if (k.length < 3) return null;
      let fb = null, fd = 9;
      for (const x of list) {
        if (x.key.length < 3 || Math.abs(x.key.length - k.length) > 2) continue;
        const d = lev(k, x.key);
        const lim = x.key.length >= 5 ? 2 : (x.key.length >= 4 && x.key.slice(0, 2) === k.slice(0, 2) ? 2 : 1);
        if (d <= lim && (d < fd || (d === fd && x.key.length > fb.key.length))) { fd = d; fb = x; }
      }
      if (fb) { return Object.assign({}, fb.t, { fuzzy: true }); }
      return null;
    };
  }

  /* ---------- gom chữ thành dòng ---------- */
  function linesFromItems(items) {
    const its = items.filter(i => i.s && i.s.trim()).sort((a, b) => a.y - b.y || a.x - b.x);
    const lines = [];
    for (const it of its) {
      const tol = Math.max(2, it.h * 0.45);
      let L = null;
      for (let k = lines.length - 1; k >= 0 && k >= lines.length - 4; k--) if (Math.abs(lines[k].y - it.y) <= tol) { L = lines[k]; break; }
      if (!L) { L = { y: it.y, h: it.h, items: [] }; lines.push(L); }
      L.items.push(it); L.y = L.items.reduce((s, x) => s + x.y, 0) / L.items.length; L.h = Math.max(L.h, it.h);
    }
    for (const L of lines) { L.items.sort((a, b) => a.x - b.x); L.text = L.items.map(i => i.s.trim()).join(' ').replace(/\s+/g, ' '); }
    return lines.sort((a, b) => a.y - b.y);
  }

  /* ---------- tìm tiêu đề cột ---------- */
  const HEAD = { res: ['ketqua', 'results', 'result'], unit: ['donvi', 'units', 'unit'], ref: ['khoangthamchieu', 'thamchieu', 'trisobinhthuong', 'chisobinhthuong', 'giatribinhthuong', 'binhthuong', 'refranges', 'reference', 'csbt'], end: ['soquitrinh', 'soquytrinh', 'quitrinh', 'quytrinh', 'phuongphap', 'procedure', 'ghichu'] };
  function findHeader(line) {
    const its = line.items, pos = {};
    for (let i = 0; i < its.length; i++) {
      for (let span = 1; span <= 3 && i + span <= its.length; span++) {
        const k = nk(its.slice(i, i + span).map(x => x.s).join(''));
        for (const [col, keys] of Object.entries(HEAD)) {
          if (pos[col]) continue;
          if (keys.some(key => k === key || (k.startsWith(key) && k.length <= key.length + 3))) {
            const last = its[i + span - 1];
            pos[col] = { x0: its[i].x, x1: last.x + last.w, c: (its[i].x + last.x + last.w) / 2 };
          }
        }
      }
    }
    if (pos.res && (pos.unit || pos.ref)) return pos;
    return null;
  }

  /* ---------- tách kết quả từ các dòng ---------- */
  const NUM_RE = /(?:[<>≤≥]=?\s*)?[-+]?\d+(?:[.,]\d+)?/;
  const QUAL_RE = /^(am tinh|duong tinh|negative|positive|neg|pos|binh thuong|vet|trace|\d\+|\+{1,4}|khong co|co)$/;
  function stripUnit(ref, unit) {
    let r = String(ref || '').replace(/\s+/g, ' ').trim();
    if (unit) { const u = unit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); r = r.replace(new RegExp('\\s*' + u + '\\b', 'gi'), ''); }
    r = r.replace(/\s*(mmol\/L|[uµμ]mol\/L|mg\/dL|g\/L|G\/L|T\/L|U\/L|IU\/L|IU\/mL|ng\/mL|pg\/mL|fL|pG|pg|giây|gi[aâ]y|L\/L|ml\/ph\/1[.,]73\s*m2|mL\/ph[uú]t)(?=\s|;|$)/gi, '');
    r = r.replace(/(\d)\s*%\s*[A-Z]\b/g, '$1').replace(/(\d)\s+[A-Z](?=\s*(;|$))/g, '$1').replace(/(\d)\s*%(?=\s*(;|$))/g, '$1');
    return r.replace(/\s*;\s*$/, '').trim();
  }
  const fixOcrNum = v => String(v).replace(/(^|[^\d.,])0(\d)/g, '$10.$2');
  function fixOcrRef(r) {
    r = String(r || '').replace(/[—―]/g, '–').replace(/[|`'"_]/g, ' ').replace(/\s+/g, ' ').trim();
    r = r.replace(/(\d)[Il](?=[\d\s.,–\-;]|$)/g, '$11').replace(/(^|[\s<>=–\-])[Il](?=\d)/g, '$11').replace(/(\d)[Oo](?=[\d.,])/g, '$10').replace(/(^|[\s<>=–\-])[Oo](?=[.,]\d)/g, '$10');
    r = r.replace(/(\d)[A-Za-z\/]{1,5}[.,]?(?=\s*(;|$))/g, '$1');
    r = r.replace(/(^|[^\d.,])0(\d)/g, '$10.$2');
    const two = r.match(/^(\d+(?:[.,]\d+)?)\s+(\d+(?:[.,]\d+)?)\s*[–\-]?$/) || r.match(/^[–\-]\s*(\d+(?:[.,]\d+)?)\s+(\d+(?:[.,]\d+)?)$/);
    if (two) r = two[1] + ' – ' + two[2];
    return r.replace(/\s*[–\-]\s*$/, '').trim();
  }
  function boxOf(a, pg) {
    const lab = a.labelItems && a.labelItems.length ? a.labelItems : a.line.items;
    const its = [...lab, ...a.res, ...a.unit];
    const x0 = Math.min(...lab.map(i => i.x)), x1 = Math.max(...its.map(i => i.x + i.w));
    const y0 = Math.min(...its.map(i => i.y - i.h / 2)), y1 = Math.max(...its.map(i => i.y + i.h / 2));
    const pad = a.h * 0.5;
    return { page: pg.index || 0, x0: Math.max(0, x0 - pad), y0: Math.max(0, y0 - pad), x1: x1 + pad, y1: y1 + pad };
  }
  function parseLines(pages, tests, opts) {
    opts = opts || {};
    const match = buildMatcher(tests, { fuzzy: opts.mode === 'ocr' });
    const out = { patient: { name: '', dob: '', sex: '' }, date: '', place: '', doctor: '', diagnosis: '', sampleId: '', results: [], notes: '', mode: opts.mode || 'pdf', headerFound: false };
    const allText = pages.map(p => p.lines.map(l => l.text).join('\n')).join('\n');
    // ---- thông tin hành chính ----
    const T = allText, CT = columnText(pages), TT = CT === T ? [T] : [CT, T];
    let m;
    nameLoop: for (const X of TT) for (const mm of X.matchAll(/(?:Ông\s*\/\s*Bà|Họ\s*(?:và)?\s*tên(?:\s*(?:BN|bệnh nhân|người bệnh))?|Bệnh\s*nhân|Tên\s*BN|Người bệnh|Khách hàng)\s*[:：]?\s*([^\n]+)/gi)) {
      let n = mm[1].split(/\s+(?:Ngày\s*sinh|Năm\s*sinh|NS|Tuổi|Giới|Phái|Sinh\s*ngày|\(|Mã)/i)[0].replace(/[:：]/g, '').trim();
      if (n === n.toUpperCase()) n = titleCase(n);
      n = firstNameWords(n);
      if (isName(n)) { out.patient.name = n; break nameLoop; }
    }
    if ((m = T.match(/(?:Ngày\s*sinh|Sinh\s*ngày|DOB)\s*[:：]?\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})/i))) out.patient.dob = isoOf(m);
    else if ((m = T.match(/(?:Năm\s*sinh|NS)\s*[:：]?\s*((?:19|20)\d{2})/i))) out.patient.birthYear = +m[1];
    if ((m = T.match(/(?:Giới\s*tính|Giới|Phái)\s*[:：]?\s*(Nam|Nữ|Nu|Male|Female)/i))) out.patient.sex = /^(n[uữ]|female)$/i.test(strip(m[1]).toLowerCase()) || /nữ|female/i.test(m[1]) ? 'F' : 'M';
    const dm = T.match(new RegExp('(?:Lấy\\s*mẫu|Thời\\s*gian\\s*lấy\\s*mẫu|Ngày\\s*lấy\\s*mẫu)[^\\n]{0,30}?' + DATE_RE.source, 'i'))
      || T.match(new RegExp('(?:Nhận\\s*mẫu|Ngày\\s*nhận)[^\\n]{0,30}?' + DATE_RE.source, 'i'))
      || T.match(new RegExp('(?:Ngày\\s*khám|Ngày\\s*ký|Ngày\\s*kê\\s*đơn)[^\\n]{0,24}?' + DATE_RE.source, 'i'))
      || T.match(new RegExp('(?:Ngày\\s*(?:trả|in|xét nghiệm|thực hiện|kết quả)|Ngày)[^\\n]{0,20}?' + DATE_RE.source, 'i'));
    if (dm) { const n = dm.length; out.date = isoOf([0, dm[n - 3], dm[n - 2], dm[n - 1]]); }
    if (!out.date) { const all = [...T.matchAll(new RegExp(DATE_RE.source, 'g'))].map(isoOf).filter(d => d !== out.patient.dob); if (all.length) out.date = all[0]; }
    if (out.date && !validIso(out.date)) out.date = '';
    if ((m = T.match(/(?:Mã\s*số|Mã\s*mẫu|Mã\s*phiếu|Sample\s*ID|SID|Barcode)\s*[:：]?\s*([A-Z0-9][A-Z0-9\-\/]{3,})/i))) out.sampleId = m[1];
    docLoop: for (const X of TT) for (const mm of X.matchAll(/(?:BS\.?\s*chỉ\s*định|Bác\s*sĩ\s*chỉ\s*định|Bác\s*sĩ\s*(?:khám|điều\s*trị)?|BS\s*CĐ)\s*[:：]?\s*([^\n]+)/gi)) {
      const raw = mm[1].split(/\s{2,}|\(|Chất lượng|Bệnh phẩm/i)[0].trim();
      const tm = raw.match(TITLE_RE), tt = tm ? tm[0] : '';
      const n = firstNameWords(raw.slice(tt.length));
      if (isName(n)) { out.doctor = (tt + n).trim().slice(0, 60); break docLoop; }
    }
    if (!out.doctor) { // phiếu khám/toa: bác sĩ ký tên ngay trên dòng "Ngày ký"
      const iK = CT.search(/Ngày\s*ký/i);
      if (iK > 0) {
        const cands = [...CT.slice(0, iK).matchAll(/((?:PGS|GS|TS|ThS|BS)(?:\.?\s*(?:TS|BS|CKI{1,2}|CK[12]))*\.?)\s+(\p{Lu}[^\s,]*(?:\s+\p{Lu}[^\s,]*){1,5})/gu)];
        for (let k = cands.length - 1; k >= 0; k--) { const n = firstNameWords(cands[k][2]); if (isName(n)) { out.doctor = cands[k][1] + ' ' + n; break; } }
      }
    }
    if ((m = CT.match(/(?:Ch[ẩâắầầẫấ]n\s*đo[áa]n)\s*[:：]?\s*([^\n]+)(?:\n([^\n:：]{3,80}))?/i))) {
      let dg = m[1].trim();
      if (m[2] && m[2] === m[2].toUpperCase() && /\p{Lu}/u.test(m[2])) dg += ' ' + m[2].trim();
      out.diagnosis = dg.slice(0, 200);
    }
    // sinh hiệu (phiếu khám, toa thuốc)
    const vit = {}, num = x => x.replace(',', '.');
    if ((m = CT.match(/Huyết\s*áp\s*[:：]?\s*(\d{2,3})\s*\/\s*(\d{2,3})/i))) { vit.sbp = m[1]; vit.dbp = m[2]; }
    if ((m = CT.match(/(?:Mạch|Nhịp\s*tim|T[ầâấa]n\s*s[ốô]\s*tim)\s*[:：]?\s*(\d{2,3})\b/i))) vit.hr = m[1];
    if ((m = CT.match(/Cân\s*nặng\s*[:：]?\s*(\d{1,3}(?:[.,]\d+)?)\s*kg/i))) vit.wt = num(m[1]);
    if ((m = CT.match(/Chiều\s*cao\s*[:：]?\s*(\d{2,3}(?:[.,]\d+)?)\s*cm/i))) vit.ht = num(m[1]);
    if ((m = CT.match(/BMI\s*[:：]?\s*(\d{1,2}(?:[.,]\d+)?)/i))) vit.bmi = num(m[1]);
    out.vitals = vit;
    // hẹn tái khám
    if ((m = CT.match(/Tái\s*khám\s*[:：]\s*([^\n]+(?:\n[^\n]+){0,2})/i))) {
      const ls = m[1].split('\n'), k = ls.findIndex(l => DATE_RE.test(l));
      const sn = k < 0 ? '' : ls.slice(0, k + 1).filter((l, i) => i === 0 || i === k || /\p{L}{3,}/u.test(l)).join(' '); // bỏ dòng rác (chữ ký bị nhận nhầm)
      const dd = sn.match(DATE_RE);
      if (dd && validIso(isoOf(dd))) {
        const purpose = sn.slice(0, dd.index).replace(/[,;]?\s*(?:ngày|vào)?\s*$/i, '').replace(/\s+/g, ' ').trim();
        out.followUp = { date: isoOf(dd), purpose: purpose.slice(0, 120) };
      }
    }
    // lời dặn, ghi chú, nhận xét, đề nghị của bác sĩ: mỗi ý một dòng, bỏ câu hành chính
    out.adviceItems = adviceOf(CT);
    if (out.adviceItems.length) out.advice = out.adviceItems.join('; ');
    const placeL = T.split('\n').find(l => /^\s*(BỆNH\s*VIỆN|BV\b|PHÒNG\s*KHÁM|TRUNG\s*TÂM|PHÒNG\s*XÉT\s*NGHIỆM|VIỆN\b|PK\b)/i.test(l));
    if (placeL) { const toks = placeL.trim().split(/\s+/), keep = []; for (const w of toks) { if (!/^[A-Za-zÀ-ỹ.()\-&,]+$/.test(w)) break; keep.push(w); } out.place = keep.join(' ').slice(0, 80); }

    // ---- bảng kết quả ----
    let cols = null;
    const seen = new Map();
    const rowsOut = [];
    for (const pg of pages) {
      const lines = pg.lines;
      let startY = -Infinity, endY = Infinity;
      let gotHdr = false;
      for (const L of lines) { const h = findHeader(L); if (h) { cols = h; startY = L.y + L.h * 0.6; out.headerFound = true; gotHdr = true; break; } }
      if (!gotHdr) for (const L of lines) if (/^(Ông\s*\/\s*Bà|Họ\s*tên|Số hồ sơ|Chẩn đoán|Xác nhận|Nhận mẫu|Địa chỉ|Mã số|Ngày sinh|\((Receiving|Collecting|Address|Patient|Medical))/i.test(L.text)) startY = Math.max(startY, L.y + L.h * 0.6);
      for (const L of lines) if (L.y > startY && /^(Ghi\s*chú|Phát\s*hành|Ký\s*hiệu|Người\s*thực\s*hiện|Trưởng\s*khoa|Kỹ\s*thuật\s*viên)/i.test(L.text)) { endY = L.y - 1; break; }
      if (!cols) continue;
      const hdrH = lines.length ? lines.map(l => l.h).sort((a, b) => a - b)[Math.floor(lines.length / 2)] : 10;
      const bResLo = cols.res.x0 - Math.max(cols.res.x1 - cols.res.x0, hdrH * 3);
      const uC = cols.unit ? cols.unit.c : null, rC = cols.ref ? cols.ref.c : null;
      const bResHi = uC != null ? (cols.res.c + uC) / 2 : (cols.res.c + rC) / 2;
      const bUnitHi = cols.ref ? cols.ref.x0 - hdrH * 1.2 : Infinity;
      const bRefHi = cols.end ? cols.end.x0 - hdrH * 0.3 : Infinity;
      const colOf = it => { const c = it.x + it.w / 2; if (c < bResLo) return 'label'; if (c < bResHi) return 'res'; if (c < bUnitHi) return 'unit'; if (c < bRefHi) return 'ref'; return 'end'; };
      const body = lines.filter(L => L.y > startY && L.y < endY);
      const anchors = [];
      for (const L of body) {
        const lab = L.items.filter(i => colOf(i) === 'label');
        const labText = lab.map(i => i.s.trim()).join(' ').replace(/\s+/g, ' ').trim();
        if (labText && /[A-Za-zÀ-ỹ]{1,}/.test(labText)) anchors.push({ y: L.y, h: L.h, label: labText, labelItems: lab, res: [], unit: [], ref: [], line: L });
        else anchors.push({ y: L.y, h: L.h, label: '', res: [], unit: [], ref: [], line: L, orphan: true });
      }
      const real = anchors.filter(a => !a.orphan);
      for (const a of anchors) {
        for (const it of a.line.items) {
          const c = colOf(it); if (c === 'label' || c === 'end') continue;
          let tgt = a;
          if (a.orphan || (c === 'ref' && !a.line.items.some(i => colOf(i) === 'res'))) {
            let best = null, bd = Infinity;
            for (const r of real) { const d = Math.abs(r.y - it.y); if (d < bd) { bd = d; best = r; } }
            if (!best || bd > Math.max(a.h, 8) * 1.9) continue;
            tgt = best;
          }
          it.ly = a.line.y; tgt[c].push(it);
        }
      }
      for (const a of real) {
        const resItems = a.res.sort((x, y) => x.x - y.x);
        const resTxt = resItems.map(i => i.s).join(' ').replace(/\s+/g, ' ').trim();
        if (!resTxt) continue;
        const star = /\*|[↑↓]|(^|\s)[HL](\s|$)|\((H|L)\)/.test(resTxt);
        const clean = resTxt.replace(/\*/g, ' ').replace(/\s+/g, ' ').trim();
        const nm = clean.match(NUM_RE);
        let value = '';
        if (nm) value = nm[0].replace(/\s+/g, ' ').replace(/^([<>≤≥]=?)\s*/, '$1 ').trim();
        else if (QUAL_RE.test(words(clean))) value = clean;
        if (!value) {
          if (opts.mode !== 'ocr' || !/[A-Za-z0-9]/.test(clean)) continue;
          const tt = match(a.label.replace(/^[\s.\-–•·]+/, ''));
          if (!tt || seen.has(tt.id)) continue;
          seen.set(tt.id, true);
          rowsOut.push({ label: a.label.trim(), testId: tt.id, value: '', unit: '', ref: '', star, unsure: true, unread: clean, box: boxOf(a, pg) });
          continue;
        }
        const unit = a.unit.sort((x, y) => x.x - y.x).map(i => i.s).join(' ').replace(/\s+/g, ' ').trim();
        const refRaw = a.ref.sort((x, y) => (x.ly - y.ly) || x.x - y.x).map(i => i.s).join(' ').replace(/\s+/g, ' ').trim();
        let label = a.label.replace(/^[\s.\-–•·]+/, '').trim();
        if (opts.mode === 'ocr') label = label.replace(/^(?:\S\s+)+(?=\S{2,})/, '').replace(/^[^A-Za-zÀ-ỹ0-9]+/, '').trim();
        const t = match(label);
        const conf = Math.min(...resItems.map(i => i.conf == null ? 100 : i.conf));
        let row = { label, testId: t ? t.id : null, value, unit, ref: stripUnit(refRaw, unit), star, unsure: false };
        // dòng lặp ở đơn vị khác (mg/dL…) để lại, units.js chọn dòng đơn vị chuẩn
        if (!t && /mg\s*\/\s*dl/i.test(unit) && rowsOut.length && rowsOut[rowsOut.length - 1].testId) continue;
        if (opts.mode === 'ocr') { row.value = fixOcrNum(row.value); row.ref = fixOcrRef(row.ref); if (!/\d/.test(row.ref)) row.ref = ''; }
        if (opts.mode === 'ocr') {
          if (conf < 88 || !/^[<>≤≥]?=?\s?[-+]?\d+(?:[.,]\d+)?$/.test(row.value.replace(/\s/g, ''))) row.unsure = true;
          if (!t || t.fuzzy) row.unsure = true;
        }
        if (t) seen.set(t.id, true);
        if (opts.mode === 'ocr') row.box = boxOf(a, pg);
        rowsOut.push(row);
      }
    }
    // ---- không thấy tiêu đề cột: đọc theo từng dòng (ảnh chụp màn hình app bệnh viện, phiếu không kẻ bảng) ----
    if (!out.headerFound) {
      const NUM = /^([<>≤≥]=?)?(\d+(?:[.,]\d+)?)(.*)$/;
      const isUnit = u => /^(?:[a-zµμ]*[\/JIl|][a-z]+|%|[a-zµμ]*\/|(?:m|µ|μ|u|n|p)?mol|mg|g|ng|pg|µg|ug|mIU|IU|U|fL|mEq|cells?)\b/i.test(u || '') && /[a-zµμ%]/i.test(u || '');
      const fixUnit = u => String(u || '').replace(/^([a-zµμ]+)[JIl|](L|dL|mL|l)$/i, '$1/$2').replace(/^U\/$/i, 'U/L').replace(/[,;.]$/, '');
      const junk = w => !/[\p{L}\d]/u.test(w) || (w.length <= 2 && !/^[A-Z]{2}$/.test(w)) || /^[xvy]\d?$/i.test(w);
      for (const pg of pages) {
        let prev = '';
        for (const L of pg.lines) {
          const toks = L.text.split(/\s+/).filter(Boolean);
          const cands = [];
          for (let i = 0; i < toks.length; i++) {
            let t = toks[i], pre = '';
            if (/^[<>≤≥]=?$/.test(t) && i + 1 < toks.length) continue;
            if (i > 0 && /^[<>≤≥]=?$/.test(toks[i - 1])) pre = toks[i - 1];
            const m = t.match(NUM); if (!m) continue;
            if (/^[\/:\-]\d/.test(m[3])) continue; // ngày, giờ
            const unit = m[3] && /[a-zµμ%]/i.test(m[3]) ? m[3] : (toks[i + 1] || '');
            cands.push({ i: pre ? i - 1 : i, v: (m[1] || pre) + m[2], dec: /[.,]\d/.test(m[2]), unit: isUnit(unit) ? fixUnit(unit) : '', attached: !!m[3] && /[a-zµμ%]/i.test(m[3]) });
          }
          if (!cands.length) { prev = /\p{L}{3,}/u.test(L.text) ? L.text : ''; continue; }
          const c = cands.find(x => x.unit) || cands.find(x => x.dec) || cands[cands.length - 1];
          let lab = toks.slice(0, c.i);
          while (lab.length > 1 && junk(lab[0])) lab.shift();
          let t = null, used = lab.join(' ');
          for (let k = 0; k <= 3 && lab.length - k >= 1; k++) {
            if (k > 0 && !junk(lab[lab.length - k])) break;
            const lb = lab.slice(0, lab.length - k).join(' ');
            t = match(lb) || (prev ? match(prev + ' ' + lb) : null);
            if (t) { used = lb; break; }
          }
          if (!t && prev && !lab.length) t = match(prev);
          const p0 = prev; prev = '';
          if (!t) continue;
          rowsOut.push({ label: (t && !match(used) && p0 ? p0 + ' ' : '') + used.replace(/^[\s.\-–•·]+/, ''), testId: t.id, value: c.v.replace(/^([<>≤≥]=?)\s*/, '$1'), unit: c.unit, ref: '', star: false, unsure: true });
        }
      }
      // ngày dạng 01/03/26 10:57 (năm 2 chữ số, app bệnh viện)
      if (!out.date) {
        const m2 = T.match(/(?:hoàn\s*thành|Ngày|Lấy\s*mẫu|Kết\s*quả)[^\n]{0,30}?\b(\d{1,2})\/(\d{1,2})\/(\d{2})\b(?!\/|\d)/i) || T.match(/\b(\d{1,2})\/(\d{1,2})\/(\d{2})\s+\d{1,2}:\d{2}\b/);
        if (m2) { const iso = isoOf([0, m2[1], m2[2], '20' + m2[3]]); if (validIso(iso)) out.date = iso; }
      }
    }
    const VN = { sbp: ['Huyết áp tâm thu', 'mmHg'], dbp: ['Huyết áp tâm trương', 'mmHg'], hr: ['Nhịp tim', 'lần/phút'], wt: ['Cân nặng', 'kg'], ht: ['Chiều cao', 'cm'], bmi: ['BMI', 'kg/m²'] };
    for (const [id, v] of Object.entries(out.vitals || {})) {
      if (!tests.some(t => t.id === id) || rowsOut.some(r => r.testId === id)) continue;
      rowsOut.push({ label: VN[id][0], testId: id, value: v, unit: VN[id][1], ref: '', star: false, src: 'vitals' });
    }
    const UN = opts.units || root.SxnUnits || (typeof globalThis !== 'undefined' && globalThis.SxnUnits);
    if (UN) {
      const byId = id => tests.find(x => x.id === id);
      out.results = UN.resolveRows(rowsOut, byId, { guess: opts.mode === 'ocr' });
    } else out.results = rowsOut;
    return out;
  }

  /* ---------- PDF ---------- */
  async function pdfPages(pdfjsLib, data) {
    const pdf = await pdfjsLib.getDocument({ data, isEvalSupported: false }).promise;
    const pages = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const pg = await pdf.getPage(p), vp = pg.getViewport({ scale: 1 }), tc = await pg.getTextContent();
      const items = [];
      for (const it of tc.items) {
        if (!it.str || !it.str.trim()) continue;
        const [a, b, c, d, e, f] = it.transform;
        if (Math.abs(b) > 0.01 || Math.abs(c) > 0.01) continue; // chữ chìm xoay chéo
        const h = Math.abs(it.height || d || 10);
        items.push({ s: it.str, x: e, y: vp.height - f - h * 0.35, w: it.width, h });
      }
      pages.push({ page: pg, width: vp.width, height: vp.height, items, lines: linesFromItems(items) });
    }
    return { pdf, pages };
  }

  /* ---------- ảnh (Tesseract) ---------- */
  function ocrPage(data) {
    const items = [];
    for (const w of data.words || []) {
      const t = (w.text || '').trim(); if (!t) continue;
      const b = w.bbox; items.push({ s: t, x: b.x0, y: (b.y0 + b.y1) / 2, w: b.x1 - b.x0, h: b.y1 - b.y0, conf: w.confidence });
    }
    // dùng dòng của Tesseract (theo được ảnh hơi nghiêng)
    const lines = [];
    for (const ln of data.lines || []) {
      const its = (ln.words || []).filter(w => (w.text || '').trim()).map(w => ({ s: w.text.trim(), x: w.bbox.x0, y: (w.bbox.y0 + w.bbox.y1) / 2, w: w.bbox.x1 - w.bbox.x0, h: w.bbox.y1 - w.bbox.y0, conf: w.confidence }));
      if (!its.length) continue;
      its.sort((a, b) => a.x - b.x);
      const hs = its.map(i => i.h).sort((a, b) => a - b);
      lines.push({ y: its.reduce((s, i) => s + i.y, 0) / its.length, h: hs[Math.floor(hs.length / 2)], items: its, text: its.map(i => i.s).join(' ') });
    }
    lines.sort((a, b) => a.y - b.y);
    return { items, lines: lines.length ? lines : linesFromItems(items) };
  }

  const api = { columnText, parseLines, linesFromItems, pdfPages, ocrPage, buildMatcher, findHeader, stripUnit, nk };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.SxnReader = api;
})(typeof self !== 'undefined' ? self : this);
