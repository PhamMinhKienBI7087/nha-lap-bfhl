// Bộ đồ nghề dùng chung cho các bài «tự dựng» (custom) của 6 lab tầng 4′ ngoài Lab Hóa sinh. Dựng 29/12/2026.
// - NL.bk.steps(api, env, list, done) : chạy một chuỗi bước trên cảnh tự vẽ (kéo dụng cụ, chạm, câu chọn cách làm, thẻ giải thích, chờ có tua nhanh)
//   bước { ask, focus: { hide, box } }: lúc hỏi chỉ giữ phần cần nhìn (ẩn tạm các nhóm trong hide; box là vùng khung, không bắt buộc), hỏi xong trả cảnh về như cũ
// - NL.bk.clock(api, g, x, y)         : đồng hồ tua nhanh, ghi thời gian thật của quy trình
// - NL.bk.form(api, env, spec, done)  : bảng ghi ở cột bên phải, học sinh tự điền số hoặc tự chọn rồi bấm «Kiểm tra»
// - NL.bk.art.*                       : hình dụng cụ làm tiêu bản (lam kính nhìn chếch, lamen, lọ nhỏ giọt, kim mũi mác, kẹp, kéo, giấy thấm, tăm bông…)
window.NL = window.NL || {};
NL.bk = (function () {
  const GL = '#7FA6C4', INK = '#1F4E79';
  const E = (api, tag, at, p) => api.el(tag, at, p);
  const fs = s => (NL.hs ? NL.hs.fs(s) : s);
  const vn = (v, dp) => (dp === undefined ? String(v) : (+v).toFixed(dp)).replace('.', ',');

  // Ô chạm được mà không vào danh sách «đồ vật đang sáng» của bàn thí nghiệm: dùng cho câu «Thử tài» (bàn tay gợi ý không được chỉ vào đáp án).
  function freeTap(el, on, cb) {
    if (cb) el._ft = cb;
    if (!el._ftBound) { el._ftBound = true; el.addEventListener('pointerdown', e => { if (!el._ftOn) return; e.stopPropagation(); NL.audio.play('click'); el._ft(el); }); }
    el._ftOn = !!on; el.classList.toggle('glow', !!on); el.style.cursor = on ? 'pointer' : ''; el.style.pointerEvents = on ? 'auto' : 'none';
  }

  // ---------- chuỗi bước ----------
  // Mỗi bước là một trong các dạng:
  //   { drag: d, to: [x, y], r, snap: [x, y], say, hint, run(next, d) }   kéo đồ vật d (tạo bằng env.item) tới điểm của cảnh
  //   { tap: d, say, hint, run(next, d) }                                  chạm vào đồ vật d
  //   { ask: {...} }                                                       câu chọn cách làm (dạng của khung: n, q, o:[{t, ok, good | bad, sub}])
  //   { info: { k, t, sub, pic } }                                         thẻ giải thích đặt ngay tại bước gây ra hiện tượng
  //   { wait: { label, total, unit, ms, tick(k), at:[x, y] } }             chờ có tua nhanh (không có nút bỏ qua)
  //   { run(next) }                                                        việc tự viết
  function steps(api, env, list, done) {
    let i = 0;
    { const sd = document.getElementById('labSide'); if (sd) sd.classList.remove('bk-slim'); }   // phần trước có thể bị đóng giữa lúc đang hỏi
    const next = () => {
      if (i >= list.length) { if (done) done(); return; }
      const s = list[i++];
      if (s.when && !s.when()) { next(); return; }
      if (s.say) env.say(typeof s.say === 'function' ? s.say() : s.say);
      if (s.hint || s.say) env.hint(s.hint || (typeof s.say === 'function' ? s.say() : s.say));
      if (s.drag) { const d = typeof s.drag === 'function' ? s.drag() : s.drag; if (s.before) s.before(d); env.drag(d, s.to, s.r, s.snap, () => { env.hint('Em quan sát điều vừa xảy ra trên bàn'); s.run ? s.run(next, d) : next(); }); }
      else if (s.tap) { const d = typeof s.tap === 'function' ? s.tap() : s.tap; env.tap(d, () => (s.run ? s.run(next, d) : next())); }
      else if (s.ask) {
        // focus: { hide: () => [nút], box: [x0, y0, x1, y1] (không bắt buộc) } — lúc hỏi, tạm ẩn những phần không liên quan và thu khung cảnh về phần còn lại
        // (hoặc về đúng vùng box), để vật đang được hỏi tới vẫn to và rõ bên cạnh bảng chọn; cảnh rộng mà giữ nguyên thì bị thu nhỏ tới mức khó đọc nhãn.
        const f = s.focus && env.F && env.F.box ? s.focus : null, B = f && env.F.box, AT = ['x', 'y', 'width', 'height'];
        const keep = f && AT.map(k => B.getAttribute(k)), hid = f ? (f.hide ? f.hide() : []).concat(f.box ? [] : [B]).filter(Boolean) : [];
        const side = f && document.getElementById('labSide');
        // bảng chọn hẹp lại (chữ xuống dòng) để cảnh bên trái được rộng hơn
        if (f) { if (side) side.classList.add('bk-slim'); hid.forEach(n => { n._fd = n.style.display; n.style.display = 'none'; }); if (f.box) AT.forEach((k, j) => B.setAttribute(k, [f.box[0], f.box[1], f.box[2] - f.box[0], f.box[3] - f.box[1]][j])); }
        env.decide(s.ask, () => { if (f) { if (side) side.classList.remove('bk-slim'); hid.forEach(n => { n.style.display = n._fd || ''; }); AT.forEach((k, j) => B.setAttribute(k, keep[j])); env.refit('full', true); } next(); });
        // bảng chọn đã hiện: căn phần còn lại của cảnh vào đúng khoảng trống bên trái bảng (đo theo bề rộng thật của bảng)
        if (f) env.refit('panel', true);
      }
      else if (s.info) env.card({ kicker: '🔎 ' + s.info.k, text: s.info.t, sub: s.info.sub || '', pic: typeof s.info.pic === 'function' ? s.info.pic() : s.info.pic, btn: 'Đã hiểu ➜' }, next);
      else if (s.wait) wait(api, env, s.wait, next);
      else if (s.run) s.run(next);
      else next();
    };
    next();
  }

  // ---------- đồng hồ tua nhanh ----------
  // total: thời gian thật của quy trình tính bằng giây; unit: 'giây' | 'phút' | 'giờ' | 'ngày' (đơn vị hiện trên đồng hồ)
  const UNIT = { 'giây': 1, 'phút': 60, 'giờ': 3600, 'ngày': 86400, 'tuần': 604800 };
  function clock(api, g, x, y) {
    // khung đồng hồ cao theo cỡ chữ (điện thoại chữ lớn hơn) và tự rộng ra cho vừa dòng chữ; chỉ rộng thêm chứ không co lại, để khung không giật khi số đổi
    const c = api.g(g, x, y), f1 = fs(15), f2 = fs(12.5), h = f1 + f2 + 20; let w = 236;
    const box = E(api, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 14, fill: '#FFF7E0', stroke: '#E0B23A', 'stroke-width': 2.5 }, c);
    const t1 = api.text(c, 0, -h / 2 + 7 + f1 * 0.8, '', f1, '#8A5A00', 800), t2 = api.text(c, 0, -h / 2 + 11 + f1 + f2 * 0.8, '', f2, '#B3541E', 800);
    const grow = () => { try { const need = Math.max(t1.getComputedTextLength(), t2.getComputedTextLength()) + 30; if (need > w + 1) { w = Math.ceil(need / 8) * 8; box.setAttribute('x', -w / 2); box.setAttribute('width', w); } } catch (e) { /* chưa đo được thì giữ bề rộng cũ */ } };
    return { g: c, set(a, b) { t1.textContent = a; t2.textContent = b || ''; grow(); }, remove() { c.remove(); } };
  }
  function wait(api, env, w, next) {
    const g = env.F && env.F.g, at = w.at || [340, 96], ck = clock(api, g, at[0], at[1]), u = w.unit || 'phút', per = UNIT[u] || 60, ms = w.ms || 4200;
    const speed = Math.max(1, Math.round(w.total / (ms / 1000)));
    const fmt = s => { const v = s / per; return (per === 1 || v >= 10 || Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : vn(v, 1)) + ' ' + u; };
    env.say(w.say || `Chờ ${fmt(w.total)} (đang tua nhanh)`); env.hint('Đồng hồ đang tua nhanh; em theo dõi sự thay đổi trên bàn');
    const t0 = performance.now(); let fin = false;
    api.loop((dt, now) => {
      const k = Math.max(0, Math.min(1, (now - t0) / ms));   // khung hình đầu có thể mang mốc thời gian sớm hơn t0 một chút
      ck.set(`⏱ ${w.label || 'Chờ'}: ${fmt(w.total * k)} / ${fmt(w.total)}`, `⏩ tua nhanh khoảng ${speed >= 1000 ? vn(Math.round(speed / 100) * 100) : speed} lần`);
      if (w.tick) w.tick(k);
      if (k >= 1 && !fin) { fin = true; api.wait(0.5, () => { ck.remove(); next(); }); return false; }
    });
  }

  // ---------- bảng ghi tự điền ----------
  // spec: { title, head: [..], rows: [[ô, ô…]], note, btn }
  // ô: chuỗi (chữ có sẵn) | { num: giá trị đúng, tol, unit, w } | { num: giá trị để bộ kiểm tự điền, any: true } (nhận mọi số, kiểm bằng spec.check) | { pick: [phương án], a: chỉ số đúng }
  // done(values): values[r][c] là điều học sinh đã điền. Sai ô nào thì ô đó tô đỏ kèm một dòng nhắc (spec.why(r, c) nếu có).
  function form(api, env, spec, done) {
    const d = api.panel('', 'data-card hs-tbl bk-form');
    const cell = (c, r, k) => {
      if (c == null) return '<td></td>';
      if (typeof c === 'string' || typeof c === 'number') return `<td>${c}</td>`;
      if (c.num !== undefined) return `<td><input class="bk-in" type="text" inputmode="decimal" data-r="${r}" data-c="${k}" style="width:${c.w || 64}px" autocomplete="off">${c.unit ? ' ' + c.unit : ''}</td>`;
      if (c.pick) return `<td><select class="bk-in" data-r="${r}" data-c="${k}"><option value="">chọn…</option>${c.pick.map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select></td>`;
      return `<td>${c.text || ''}</td>`;
    };
    d.innerHTML = `${spec.title ? `<div class="bk-ttl">${spec.title}</div>` : ''}<table><tr>${spec.head.map(h => `<th>${h}</th>`).join('')}</tr>${spec.rows.map((row, r) => `<tr>${row.map((c, k) => cell(c, r, k)).join('')}</tr>`).join('')}</table>${spec.note ? `<div class="bk-note">${spec.note}</div>` : ''}<div class="bk-msg"></div><button type="button" class="btn small pop bk-ok">${spec.btn || '✔ Kiểm tra'}</button>`;
    d.classList.add('hs-glow');
    // bảng ghi có thể rộng hơn chỗ cảnh đã chừa: căn lại cảnh theo bề rộng thật của bảng để bảng không che hình
    if (env.refit) requestAnimationFrame(() => { if (d.isConnected) env.refit(spec.fit || env.formFit || 'panel', true); });
    const ins = [...d.querySelectorAll('.bk-in')], msg = d.querySelector('.bk-msg');
    const want = el => spec.rows[+el.dataset.r][+el.dataset.c];
    const parse = v => parseFloat(String(v).trim().replace(/\s/g, '').replace(',', '.'));
    const okOf = el => { const c = want(el); if (c.pick) return el.value !== '' && +el.value === c.a; const v = parse(el.value); if (c.any) return isFinite(v); return isFinite(v) && Math.abs(v - c.num) <= (c.tol || 0) + 1e-9; };
    const at = (r, k) => ins.find(x => +x.dataset.r === r && +x.dataset.c === k);
    d.querySelector('.bk-ok').addEventListener('click', () => {
      NL.audio.play('click');
      const empty = ins.filter(el => String(el.value).trim() === '');
      ins.forEach(el => el.classList.remove('bad'));
      if (empty.length) { empty.forEach(el => el.classList.add('bad')); msg.textContent = 'Còn ô chưa điền (ô viền đỏ).'; return; }
      const bad = ins.filter(el => !okOf(el));
      if (bad.length) {
        bad.forEach(el => el.classList.add('bad')); env.miss();
        const b = bad[0], why = spec.why ? spec.why(+b.dataset.r, +b.dataset.c, b.value) : '';
        msg.textContent = why || 'Ô viền đỏ chưa khớp với điều em vừa quan sát hoặc vừa tính. Em xem lại rồi sửa nhé.'; return;
      }
      // kiểm chéo cả bảng (ví dụ: số học sinh tự tính phải khớp với chính các số các em vừa đọc): spec.check(get) trả về null hoặc { cells: [[r, c]…], msg }
      if (spec.check) { const bad2 = spec.check((r, k) => { const el = at(r, k); return el ? (want(el).pick ? +el.value : parse(el.value)) : null; }); if (bad2) { (bad2.cells || []).forEach(q => { const el = at(q[0], q[1]); if (el) el.classList.add('bad'); }); env.miss(); msg.textContent = bad2.msg || 'Các số trong bảng chưa khớp nhau. Em xem lại nhé.'; return; } }
      NL.audio.play('pop'); env.auto(null);
      const vals = spec.rows.map((row, r) => row.map((c, k) => { const el = ins.find(x => +x.dataset.r === r && +x.dataset.c === k); if (!el) return typeof c === 'object' && c ? c.text : c; return c.pick ? c.pick[+el.value] : String(el.value).trim().replace('.', ','); }));
      d.classList.remove('hs-glow'); ins.forEach(el => { el.disabled = true; }); d.querySelector('.bk-ok').remove(); msg.textContent = '✅ Bảng đã điền đúng.';
      done(vals, d);
    });
    // bộ kiểm tự động: điền đúng rồi bấm «Kiểm tra»
    env.auto(() => { ins.forEach(el => { const c = want(el); el.value = c.pick ? String(c.a) : vn(c.num); }); d.querySelector('.bk-ok').click(); return 'form'; });
    return d;
  }

  // ---------- hình dụng cụ ----------
  const art = {
    // Lam kính nhìn chếch. Gốc ở tâm lam. Trả về bộ điều khiển để thêm giọt dung dịch, mẫu vật, lamen.
    slide(api, parent, x, y, sc) {
      const g = api.g(parent, x, y); if (sc && sc !== 1) { g._extra = ` scale(${sc})`; api.place(g); }
      const SK = 44;   // độ xiên của hình bình hành
      const P = (u, v) => [u + (-v) * SK / 46, v];   // u: dọc lam (−170..170), v: ngang lam (−46..46)
      const poly = (pts, at) => E(api, 'polygon', Object.assign({ points: pts.map(p => p.join(',')).join(' ') }, at), g);
      const quad = (u0, u1, v0, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
      E(api, 'ellipse', { cx: 6, cy: 58, rx: 190, ry: 12, fill: 'rgba(60,50,30,.14)' }, g);
      poly(quad(-170, 170, -46, 46).map(p => [p[0], p[1] + 7]), { fill: 'rgba(150,190,215,.75)' });
      poly(quad(-170, 170, -46, 46), { fill: 'rgba(222,240,252,.88)', stroke: GL, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
      poly(quad(-170, -112, -46, 46), { fill: 'rgba(255,255,255,.78)', stroke: 'rgba(127,166,196,.6)', 'stroke-width': 1.5 });   // đầu mờ để ghi nhãn
      E(api, 'line', { x1: P(-100, -38)[0], y1: -38, x2: P(150, -38)[0], y2: -38, stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .8 }, g);
      const lay = api.g(g, 0, 0), top = api.g(g, 0, 0);
      const S = {
        g, lay, top, P, center: [x + (P(20, 0)[0]) * (sc || 1), y], cu: 20,
        label(t) { const p = P(-141, 6); const tx = api.text(g, p[0], p[1], t, 13, '#4A6A8A', 800); return tx; },
        // giọt dung dịch tại giữa lam
        drop(color, rx) { const p = P(S.cu, 0), e = E(api, 'ellipse', { cx: p[0], cy: p[1], rx: rx || 44, ry: (rx || 44) * 0.36, fill: color || 'rgba(150,210,245,.55)', stroke: 'rgba(90,150,200,.55)', 'stroke-width': 1.5 }, lay); E(api, 'ellipse', { cx: p[0] - (rx || 44) * 0.35, cy: p[1] - (rx || 44) * 0.12, rx: (rx || 44) * 0.22, ry: (rx || 44) * 0.07, fill: 'rgba(255,255,255,.75)' }, lay); return e; },
        // lamen: hạ nghiêng từ một cạnh (ms > 0) hoặc đặt ngay
        cover(ms, done, flat) {
          const cg = api.g(top, 0, 0), u0 = S.cu - 46, u1 = S.cu + 46, v0 = -34, v1 = 34;
          const draw = lift => {
            cg.innerHTML = '';
            const a = P(u0, v0), b = P(u1, v0), c = P(u1, v1), d = P(u0, v1);
            const B = [b[0] - lift * 0.25, b[1] - lift], C = [c[0] - lift * 0.25, c[1] - lift];
            E(api, 'polygon', { points: [a, B, C, d].map(p => p.join(',')).join(' '), fill: 'rgba(190,225,250,.42)', stroke: '#5E93B8', 'stroke-width': 2, 'stroke-linejoin': 'round' }, cg);
            E(api, 'line', { x1: a[0] + 8, y1: a[1] + 6, x2: B[0] - 10, y2: B[1] + 6, stroke: '#fff', 'stroke-width': 2.5, opacity: .85, 'stroke-linecap': 'round' }, cg);
          };
          if (!ms) { draw(0); if (done) done(cg); return cg; }
          const t0 = performance.now(), L0 = flat ? 0 : 58;
          if (flat) { cg.setAttribute('transform', 'translate(0,-60)'); draw(0); }
          api.loop((dt, now) => {
            const k = Math.min(1, (now - t0) / ms), e = k * k * (3 - 2 * k);
            if (flat) cg.setAttribute('transform', `translate(0,${-60 * (1 - e)})`); else draw(L0 * (1 - e));
            if (k >= 1) { if (done) done(cg); return false; }
          });
          return cg;
        },
        // bọt khí dưới lamen (khi thả lamen thẳng xuống)
        bubbles(n) { const out = []; for (let i = 0; i < (n || 5); i++) { const p = P(S.cu - 30 + i * 15 + (i % 2) * 4, -16 + ((i * 37) % 32)); out.push(E(api, 'circle', { cx: p[0], cy: p[1], r: 5 + (i % 3) * 2, fill: 'rgba(255,255,255,.55)', stroke: '#2B3A47', 'stroke-width': 2.2 }, top)); } return out; }
      };
      return S;
    },
    // lamen cầm tay (đồ kéo được)
    coverItem(api, d) { E(api, 'polygon', { points: '-24,14 20,14 30,-14 -14,-14', fill: 'rgba(190,225,250,.55)', stroke: '#5E93B8', 'stroke-width': 2.2, 'stroke-linejoin': 'round' }, d); E(api, 'line', { x1: -14, y1: 8, x2: 14, y2: 8, stroke: '#fff', 'stroke-width': 2.2, opacity: .9 }, d); },
    // lọ nhỏ giọt có tên hai dòng ở dưới (kiểu của Lab Hóa sinh)
    bottle(api, d, name, color) {
      NL.art.dropper(api, d, 0, 0, '', color || 'rgba(150,210,245,.75)');
      const lf = fs(13.5); String(name).split('|').forEach((ln, k) => api.text(d, 0, 61 + k * (lf + 2), ln, lf, INK, 800));
    },
    // kim mũi mác
    needle(api, d) { E(api, 'line', { x1: -30, y1: 26, x2: 12, y2: -14, stroke: '#B5653A', 'stroke-width': 7, 'stroke-linecap': 'round' }, d); E(api, 'path', { d: 'M12 -14 L30 -32 L24 -20 Z', fill: '#C9D3DC', stroke: '#6F7C8A', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, d); E(api, 'line', { x1: 8, y1: -10, x2: 24, y2: -26, stroke: '#8E9BAA', 'stroke-width': 3, 'stroke-linecap': 'round' }, d); },
    // kẹp (panh)
    forceps(api, d) { E(api, 'path', { d: 'M-26 26 L-22 30 L22 -18 L26 -30 L14 -24 Z', fill: '#C9D3DC', stroke: '#6F7C8A', 'stroke-width': 2, 'stroke-linejoin': 'round' }, d); E(api, 'path', { d: 'M-20 22 L18 -20', stroke: '#8E9BAA', 'stroke-width': 2 }, d); },
    // kéo
    scissors(api, d) {
      E(api, 'line', { x1: -6, y1: 8, x2: 22, y2: -28, stroke: '#C9D3DC', 'stroke-width': 6, 'stroke-linecap': 'round' }, d); E(api, 'line', { x1: 6, y1: 8, x2: -22, y2: -28, stroke: '#AEB9C4', 'stroke-width': 6, 'stroke-linecap': 'round' }, d);
      E(api, 'circle', { cx: 0, cy: 2, r: 3.5, fill: '#6F7C8A' }, d);
      [[-12, 22], [12, 22]].forEach(p => E(api, 'ellipse', { cx: p[0], cy: p[1], rx: 9, ry: 11, fill: 'none', stroke: '#E5534B', 'stroke-width': 5 }, d));
    },
    // giấy thấm
    blot(api, d) { E(api, 'rect', { x: -24, y: -15, width: 48, height: 30, rx: 3, fill: '#FBFBF6', stroke: '#C9C6B6', 'stroke-width': 2.2 }, d); [-7, 0, 7].forEach(v => E(api, 'line', { x1: -18, y1: v, x2: 18, y2: v, stroke: '#E4E1D2', 'stroke-width': 1.5 }, d)); },
    // tăm bông trong bao
    swab(api, d) { E(api, 'line', { x1: -26, y1: 20, x2: 18, y2: -18, stroke: '#E9DCC0', 'stroke-width': 5, 'stroke-linecap': 'round' }, d); E(api, 'ellipse', { cx: 22, cy: -22, rx: 8, ry: 10, fill: '#FFFFFF', stroke: '#C9D3DC', 'stroke-width': 2, transform: 'rotate(40 22 -22)' }, d); },
    // que cấy
    // ống nhỏ giọt (đầu nhọn chúc xuống trái, quả bóp cao su ở trên phải); phần dung dịch trong ống là phần tử có data-liq, đổi màu bằng setAttribute('fill', …)
    pipette(api, d) {
      E(api, 'path', { d: 'M-24 26 L-19 29 L12 -8 L5 -14 Z', fill: 'rgba(225,240,250,.9)', stroke: '#7FA6C4', 'stroke-width': 2, 'stroke-linejoin': 'round' }, d);
      E(api, 'path', { d: 'M-21 25.5 L-18.5 27 L4 0 L-0.5 -4 Z', fill: 'rgba(0,0,0,0)', 'data-liq': '1' }, d);
      E(api, 'ellipse', { cx: 17, cy: -19, rx: 9.5, ry: 13, fill: '#E5534B', stroke: '#A8322C', 'stroke-width': 2, transform: 'rotate(40 17 -19)' }, d);
    },
    loop(api, d) { E(api, 'line', { x1: -28, y1: 26, x2: -4, y2: 2, stroke: '#3B4652', 'stroke-width': 7, 'stroke-linecap': 'round' }, d); E(api, 'line', { x1: -4, y1: 2, x2: 20, y2: -22, stroke: '#9AA6B2', 'stroke-width': 2.5 }, d); E(api, 'circle', { cx: 24, cy: -26, r: 5, fill: 'none', stroke: '#9AA6B2', 'stroke-width': 2.5 }, d); },
    // bút (đầu tù ở phía dưới bên trái dùng để ấn ép tiêu bản)
    pen(api, d) { E(api, 'line', { x1: -24, y1: 22, x2: 22, y2: -22, stroke: '#2F6DB5', 'stroke-width': 9, 'stroke-linecap': 'round' }, d); E(api, 'line', { x1: 11, y1: -11, x2: 24, y2: -24, stroke: '#1B3F6B', 'stroke-width': 9.6, 'stroke-linecap': 'round' }, d); E(api, 'line', { x1: -20, y1: 15, x2: 6, y2: -10, stroke: 'rgba(255,255,255,.55)', 'stroke-width': 2, 'stroke-linecap': 'round' }, d); E(api, 'circle', { cx: -26, cy: 24, r: 4.4, fill: '#D9DEE3', stroke: '#8A97A6', 'stroke-width': 1.4 }, d); },
    // bút chì: thân vàng, đầu gõ (có cục tẩy) ở phía dưới bên trái, ngòi ở phía trên bên phải
    pencil(api, d) { E(api, 'line', { x1: -19, y1: 18, x2: 18, y2: -17, stroke: '#B8860B', 'stroke-width': 9.6, 'stroke-linecap': 'butt' }, d); E(api, 'line', { x1: -19, y1: 18, x2: 18, y2: -17, stroke: '#F2C230', 'stroke-width': 7.2, 'stroke-linecap': 'butt' }, d); E(api, 'line', { x1: -17, y1: 13.5, x2: 15, y2: -17, stroke: 'rgba(255,255,255,.5)', 'stroke-width': 1.8 }, d); E(api, 'path', { d: 'M14.7 -20.4 L21.3 -13.6 L27 -26 Z', fill: '#E9CDA3', stroke: '#B8860B', 'stroke-width': 1.2, 'stroke-linejoin': 'round' }, d); E(api, 'path', { d: 'M23 -21.7 L24.7 -19.9 L27 -26 Z', fill: '#3A3A3A' }, d); E(api, 'line', { x1: -22.5, y1: 21.3, x2: -19, y2: 18, stroke: '#9AA5B1', 'stroke-width': 9.6, 'stroke-linecap': 'butt' }, d); E(api, 'line', { x1: -26, y1: 24.6, x2: -22.5, y2: 21.3, stroke: '#E58C8C', 'stroke-width': 9.6, 'stroke-linecap': 'round' }, d); },
    // nhãn tên dưới một đồ vật kéo được
    cap(api, d, name, dy) { const lf = fs(13.5); String(name).split('|').forEach((ln, k) => api.text(d, 0, (dy || 50) + k * (lf + 2), ln, lf, INK, 800)); }
  };
  return { steps, clock, wait, form, art, vn, fs, freeTap };
})();
