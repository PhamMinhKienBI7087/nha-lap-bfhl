// Lab Tế bào học · Khu 1 «Kính hiển vi và quan sát tế bào». Gói này chỉ nạp khi học sinh mở một bài của khu (khai trong js/labs/manifest.js).
// Dựng theo bản kịch bản «Nhà Láp – Kịch bản thí nghiệm và mô hình 3D của 7 lab tầng Sinh học», tab «TN · Tế bào học».
// Nguồn của từng bài và mức đã đọc: sổ «claude/nguon-tham-khao-nha-lap-lab-te-bao-hoc-ban-dung-29-12.md» trong Project.
(function () {
  const K = NL.bk, SC = NL.scope, A = NL.art, fs = NL.hs.fs, vn = NL.hs.vn, shuffle = NL.hs.shuffle;
  const INK = '#1F4E79';
  const D = cfg => NL.hs.define(Object.assign({
    lab: 'tb', reviewHead: ['Phần', 'Nội dung', 'Kết quả'], resultHead: ['Phần', 'Nội dung', 'Kết quả', 'Kết luận'],
    reviewTitle: 'Đã làm xong các phần của bài', paramLabel: 'Dụng cụ và mẫu'
  }, cfg));
  // chờ tới khi ảnh nét liên tục một lúc rồi mới đi tiếp; dòng ghi chú trong bảng điều khiển báo ảnh còn mờ hay đã nét
  function waitSharp(api, V, C, next) {
    let ok = 0, fin = false;
    api.loop(dt => {
      if (fin) return false;
      if (V.sharp) { ok += dt; C.note('✅ Ảnh đã nét'); } else { ok = 0; C.note(V.blur > 14 ? 'Ảnh còn rất mờ: kéo tiếp thanh chỉnh' : 'Ảnh gần nét rồi: chỉnh thêm một chút'); }
      if (ok > 0.5) { fin = true; next(); return false; }
    });
  }
  // đưa tiêu cự về đúng chỗ nét (bộ kiểm tự động): dùng ốc thô nếu được phép và còn xa, còn lại dùng ốc tinh
  function autoFocus(V, C) {
    const want = V.S.z + SC.OBJ[V.S.obj].par, en = C.en || {};
    if (en.coarse && Math.abs(want - V.S.coarse) > 2.5) { C.setCoarse(Math.round(want * 2) / 2); return 'coarse'; }
    C.setFine(Math.max(-3, Math.min(3, Math.round((want - V.S.coarse) * 50) / 50))); return 'fine';
  }

  // =====================================================================================================
  // ĐỒ NGHỀ CHUNG CỦA KHU: cảnh làm tiêu bản và cảnh soi kính
  // =====================================================================================================
  // Cảnh làm tiêu bản: lam kính lớn ở giữa, mẫu vật bên trái (o.source vẽ), dụng cụ xếp trên các kệ bên phải (mỗi kệ hai món).
  // o.shelf: [{ id, kind: 'bottle' | 'cover' | 'needle' | 'forceps' | 'scissors' | 'blot' | 'swab' | 'loop' | 'lamp', n: 'Tên|hai dòng', c: màu dung dịch }]
  const SHELF_AT = [[745, 135], [875, 135], [745, 290], [875, 290], [745, 445], [875, 445], [612, 135], [612, 290]];
  function prepScene(api, g, env, o) {
    env.title(o.titleX || 330, 44);
    const S = K.art.slide(api, g, 400, 418, 1.3), capS = api.text(g, 400, 507, 'Lam kính', fs(17), '#4A6A8A', 800);
    const n = o.shelf.length, rows = {};
    o.shelf.forEach((sh, k) => { const q = SHELF_AT[k]; rows[q[1]] = rows[q[1]] || [q[0], q[0]]; rows[q[1]][0] = Math.min(rows[q[1]][0], q[0]); rows[q[1]][1] = Math.max(rows[q[1]][1], q[0]); });
    Object.keys(rows).forEach(y => api.el('rect', { x: rows[y][0] - 62, y: +y, width: rows[y][1] - rows[y][0] + 124, height: 9, rx: 4, fill: '#C99A6B' }, g));
    if (o.source) o.source(api, g);
    env.fit([28, 14, 946, 520], 'full');
    const it = {};
    o.shelf.forEach((sh, k) => {
      const q = SHELF_AT[k], x = q[0], py = q[1];
      let d;
      if (sh.kind === 'bottle') d = env.item(x, py - 54, e => K.art.bottle(api, e, sh.n, sh.c || 'rgba(150,210,245,.75)'), 1.3);
      else if (sh.kind === 'cover') d = env.item(x, py - 20, e => { K.art.coverItem(api, e); K.art.cap(api, e, sh.n, 46 / 1.3 - 0 + 0); }, 1.3);
      else if (sh.kind === 'lamp') d = env.item(x, py - 71, e => { const w = api.g(e, 0, 0); w._extra = ' scale(.62)'; api.place(w); const L = A.lamp(api, w, 0, 0); if (L && L.fire) L.fire(true); K.art.cap(api, e, sh.n, 88 / 1.2); }, 1.2);
      else d = env.item(x, py - 40, e => { K.art[sh.kind](api, e); K.art.cap(api, e, sh.n, 66 / 1.22); }, 1.22);
      d._rest = [d._hx, d._hy]; it[sh.id] = d;
    });
    const c = S.center;
    const P = { S, it, c, cap: capS, back: (d, next) => env.move(d, d._rest[0], d._rest[1], 420, next) };
    // kéo một lọ tới phía trên lam để nhỏ một giọt; effect() nếu muốn tự vẽ điều xảy ra trên lam
    P.drop = (id, color, say, opt) => ({
      drag: it[id], to: [c[0], c[1] - 76], r: 88, snap: [c[0] + 6, c[1] - 104], say, hint: (opt && opt.hint) || say, run(next, d) {
        const p = S.P(S.cu, 0); A.drop(api, S.g, p[0], p[1] - 76, p[1] - 4, (opt && opt.dropColor) || color, () => { if (opt && opt.effect) opt.effect(); else S.drop(color, opt && opt.rx); NL.audio.play('pop'); env.move(d, d._rest[0], d._rest[1], 420, next); });
      }
    });
    // kéo lamen tới đậy; flat = true: thả thẳng từ trên xuống (để lại bọt khí)
    P.cover = (id, say, after, flat) => ({
      drag: it[id], to: c, r: 82, snap: [c[0] + 30, c[1] - 40], say, run(next, d) { d.style.display = 'none'; S.cover(900, () => { NL.audio.play('drop'); if (after) after(next); else api.wait(0.6, next); }, flat); }
    });
    // kéo một dụng cụ tới một điểm (mẫu vật hoặc lam), làm xong thì dụng cụ về kệ
    P.tool = (id, to, say, fn, opt) => ({ drag: it[id], to, r: (opt && opt.r) || 80, snap: (opt && opt.snap) || to, say, hint: (opt && opt.hint) || say, run(next, d) { fn(() => env.move(d, d._rest[0], d._rest[1], 420, next), d); } });
    return P;
  }
  // Cảnh soi kính: hình kính hiển vi bên trái, thị trường ở giữa, bảng điều khiển ở cột bên phải. Trả về đồ nghề tạo bước.
  // o: { spec, objs: [4, 10, 40], startObj, slideDraw(api, d), inset: 'chữ dưới ô' | null, z }
  function scopeScene(api, g, env, o) {
    env.title(470, 68);
    const OX = 168, OY = 524, M = SC.art(api, g, OX, OY, 0.96);
    const z = o.z || (46 + Math.round(Math.random() * 12));
    const V = SC.view(api, g, { cx: 470, cy: 306, R: 190, spec: o.spec, obj: o.startObj || 4, coarse: 12, z, on: false });
    V.S.lock.pan = true; V.S.lampK = 1.22;   // đèn để sáng hơn bài 1.1 một nấc, nên ở vật kính 40× thị trường chỉ tối đi ít
    env.fit([10, 26, 676, 528], 'panel');
    const C = SC.controls(api, V, { objs: o.objs || [4, 10, 40] });
    C.enable({ obj: false, coarse: false, fine: false, pad: false }); C.note('Chưa có tiêu bản trên bàn kính');
    let lastObj = 0;
    V.onChange(() => { if (V.S.obj !== lastObj) { lastObj = V.S.obj; M.setObj(lastObj); } M.setStage(V.S.coarse / 100); });
    M.setObj(V.S.obj); M.setStage(0.12);
    const sl = env.item(112, 72, d => (o.slideDraw ? o.slideDraw(api, d) : plainSlide(api, d, o.tint)), 1);
    const T = { V, C, M, sl };
    T.place = say => ({ drag: sl, to: [OX - 46, OY - 166], r: 75, say: say || 'Kéo tiêu bản đặt lên bàn kính, giữa hai kẹp giữ lam', run(next, d) { d.style.display = 'none'; M.slide(true); V.set({ on: true }); NL.audio.play('drop'); C.note('Tiêu bản đã nằm trên bàn kính'); next(); } });
    T.obj = (ob, say) => ({
      run(next) {
        if (V.S.obj === ob) { next(); return; }
        env.say(say || `Chạm nút «${ob}×» để chuyển sang vật kính ${ob}×`); env.hint(`Chạm nút ${ob}× đang sáng ở bảng bên phải`);
        C.enable({ obj: [ob] }); C.glow('obj' + ob); C.note(`Chuyển sang vật kính ${ob}×`);
        C.onObj = () => { C.onObj = null; C.glow(null); C.enable({ obj: false }); api.wait(0.35, next); };
        env.auto(() => { C.clickObj(ob); return 'obj'; });
      }
    });
    T.focus = say => ({
      run(next) {
        const hi = V.S.obj >= 40;
        env.say(say || (hi ? 'Kéo thanh «Ốc chỉnh tinh» cho ảnh thật nét (ốc chỉnh thô đã khoá ở vật kính lớn)' : V.S.obj === 4 ? 'Kéo thanh «Ốc chỉnh thô» tới khi ảnh hiện rõ nét' : 'Kéo thanh «Ốc chỉnh tinh» cho ảnh thật nét'));
        env.hint(hi || V.S.obj === 10 ? 'Kéo thanh «Ốc chỉnh tinh» từng chút một' : 'Kéo thanh «Ốc chỉnh thô»; ảnh nét dần rồi lại mờ nếu kéo quá');
        C.enable({ coarse: !hi, fine: true }); C.glow(hi || V.S.obj === 10 ? 'fine' : 'coarse'); env.auto(() => autoFocus(V, C));
        waitSharp(api, V, C, () => { C.glow(null); C.enable({ coarse: false, fine: false }); env.auto(null); NL.audio.play('ting'); api.wait(0.45, next); });
      }
    });
    // đưa một điểm của mẫu (µm) vào giữa thị trường
    T.center = (pt, say, tol) => ({
      run(next) {
        const p = typeof pt === 'function' ? pt() : pt, r = tol || V.fov() * 0.12;
        env.say(say); env.hint('Bấm các nút «Đẩy lam» hoặc kéo ngay trên ảnh, tới khi vòng tròn nét đứt nằm giữa thị trường');
        V.S.lock.pan = false; C.enable({ pad: true }); C.glow('pad'); C.note('Đưa chỗ được khoanh vào giữa thị trường');
        let fin = false; env.auto(() => { V.set({ x: p[0], y: p[1] }); return 'center'; });
        api.loop(() => { if (fin) return false; const ok = Math.hypot(V.S.x - p[0], V.S.y - p[1]) < r; V.ringAt(p[0], p[1], r * 0.9, ok ? '#2E9E5B' : '#FFD54A'); if (ok) { fin = true; env.auto(null); V.ringAt(null); C.glow(null); C.enable({ pad: false }); V.S.lock.pan = true; NL.audio.play('ting'); api.wait(0.4, next); return false; } });
      }
    });
    // gắn nhãn: web gọi tên một cấu trúc, học sinh chạm đúng cấu trúc đó trong thị trường. list: [{ k, n, ask }]
    T.label = (list, opt) => ({
      run(next) {
        const todo = shuffle(list.slice()); let i = 0; C.show(false);
        const one = () => {
          if (i >= todo.length) { V.tapHandler = null; env.auto(null); C.show(true); api.wait(0.5, next); return; }
          const L = todo[i]; env.say(`Gắn nhãn ${i + 1}/${todo.length} · Chạm vào ${L.ask || L.n.toLowerCase()} trong thị trường`); env.hint(`Chạm đúng vào ${L.ask || L.n.toLowerCase()} của một tế bào`);
          V.tapHandler = pt => {
            const h = o.spec.hit(pt.x, pt.y, V), ok = o.spec.test ? o.spec.test(L.k, pt.x, pt.y, V) : !!(h && h.k === L.k);
            if (ok) { const at = h && h.k === L.k && h.x != null ? h : pt; V.mark(at.x, at.y, L.n); NL.audio.play('pop'); i++; one(); }
            else { env.miss(); const w = h && list.find(q => q.k === h.k); env.toast(w ? `Chỗ em vừa chạm là ${w.n.toLowerCase()}. ${(opt && opt.tip && opt.tip[L.k]) || ''}` : `Chưa trúng. ${(opt && opt.tip && opt.tip[L.k]) || 'Em nhìn kĩ rồi chạm lại nhé.'}`); }
          };
          env.auto(() => { const q = o.spec.find(L.k, V); if (!q) return false; V.tapHandler({ x: q[0], y: q[1] }); return 'label'; });
        };
        one();
      }
    });
    // câu hỏi quan sát đặt ngay tại bước đang soi (ẩn bảng điều khiển trong lúc trả lời)
    T.ask = (f, kicker, after, say) => ({ run(next) { C.show(false); env.say(say || 'Em quan sát thị trường rồi trả lời câu hỏi'); env.hint('Trả lời câu hỏi ở khung bên phải'); env.ask(f, kicker || '🔎 Quan sát', () => { C.show(true); if (after) after(); next(); }); } });
    return T;
  }
  // Cảnh đo bằng thước thị kính. Thị trường tròn trên màn hình không đủ lớn để đọc 100 vạch, nên cảnh này hiện dải giữa của thị trường đã phóng to,
  // cắt làm hai khung xếp chồng: khung trên là đoạn thước từ vạch 0 đến 50, khung dưới từ 50 đến 100. Kính đã chỉnh nét sẵn; kéo trong khung là đẩy lam.
  // o: { spec, obj, x, y }
  function measureScene(api, g, env, o) {
    // o.round: hiện thêm thị trường tròn bên trái để thấy cả vật đang đo (dùng khi vật tròn và lớn, hai khung phóng to chỉ cho thấy một lát ngang của nó)
    // Chiều cao hai khung tính theo tỉ lệ vùng trống của màn hình (cột bên phải chỉ có một bảng ghi hẹp), để cảnh vừa khít cả chiều ngang lẫn chiều dọc:
    // màn hình điện thoại nằm ngang thì khung thấp hơn, mỗi vạch thước vẫn rộng nhất có thể.
    const phone = window.innerHeight < 500, rd = !!o.round, RR = phone ? 92 : 118, bx = rd ? 2 * RR + 26 : 10, bw = 690 - bx;
    let ar = 0.6; try { const Rf = env.region('full'), upp = (Rf.xR - Rf.xL) / Math.max(1, window.innerWidth - (phone ? 10 : 24) - 8); ar = (Rf.yB - Rf.yT) / (Math.max(200, window.innerWidth - (phone ? 262 : 300) - 8) * upp); } catch (e) { /* giữ tỉ lệ mặc định */ }
    const BH = Math.max(112, Math.min(160, Math.round((700 * ar - 74) / 2))), Y1 = 50, Y2 = Y1 + BH + 34;
    const V = SC.view(api, g, rd ? { cx: RR + 8, cy: Y1 + BH + 10, R: RR, spec: o.spec, obj: o.obj || 10, x: o.x || 0, y: o.y || 0, on: true } : { cx: 350, cy: 8, R: 1, hidden: true, spec: o.spec, obj: o.obj || 10, x: o.x || 0, y: o.y || 0, on: true });
    V.S.af = true; V.S.grat = true; V.S.lampK = 1.22; V.S.lock.pan = true;
    const fr = y => api.el('rect', { x: bx, y, width: bw, height: BH, rx: 10, fill: '#07090B' }, g);
    const lab = (x, y, t, anchor) => { const e = api.text(g, x, y, t, fs(15), INK, 800); e.setAttribute('text-anchor', anchor || 'start'); };
    lab(bx + 4, Y1 - 10, rd ? 'Dải giữa thị trường, phóng to · vạch 0 đến 50' : 'Dải giữa thị trường, phóng to · thước thị kính từ vạch 0 đến vạch 50'); lab(bx + 4, Y2 - 10, 'Tiếp theo · từ vạch 50 đến vạch 100');
    if (rd) lab(RR + 8, Y1 + BH + 10 + RR + 26, 'Toàn thị trường', 'middle');
    const ph1 = fr(Y1), ph2 = fr(Y2);
    env.formFit = 'form';   // các bảng ghi của cảnh đo đều hẹp: căn cảnh theo đúng bề rộng của bảng
    env.fit([0, 18, 700, Y2 + BH + 8], o.mode || 'form');
    const B1 = SC.band(api, V, ph1, { from: -1.5, to: 51.5 }), B2 = SC.band(api, V, ph2, { from: 48.5, to: 101.5 });
    const M = { V, B1, B2, lock(on) { B1.lock = B2.lock = !!on; } };
    M.lock(true);
    // kéo cho điểm x0 của mẫu về đúng vạch tick của thước thị kính; thả ở chỗ lệch dưới nửa vạch thì web khớp nốt
    M.align = (x0, tick, say, hint) => ({
      run(next) {
        env.say(say); env.hint(hint || 'Kéo ngay trong khung phóng to: thước vật kính (số ghi phía dưới) đi theo ngón tay');
        const xs = () => (typeof x0 === 'function' ? x0() : x0), want = () => B1.xAtTick(xs(), tick), near = () => Math.abs(V.S.x - want()) <= 0.45 * V.gratUm() && Math.abs(V.S.y) <= 3.2 * V.gratUm();
        const fin = () => { M.lock(true); B1.onRelease = B2.onRelease = null; env.auto(null); V.tween({ x: want(), y: 0 }, 220, () => { NL.audio.play('ting'); api.wait(0.45, next); }); };
        const rel = () => { if (near()) { fin(); return; } env.hint(Math.abs(V.S.y) > 3.2 * V.gratUm() ? 'Kéo thêm theo chiều dọc cho hai thước chạm vào nhau' : `Vạch 0 của thước vật kính đang ở khoảng vạch ${vn(Math.round(B1.tickOf(xs()) * 2) / 2)} của thước thị kính: kéo tiếp cho về vạch ${tick}`); };
        M.lock(false); B1.onRelease = B2.onRelease = rel;
        env.auto(() => { V.set({ x: want() + 0.2 * V.gratUm(), y: V.gratUm() * 0.5 }); rel(); return 'align'; });
      }
    });
    return M;
  }
  // Các bước đo lần lượt từng vật bằng thước thị kính: web đưa vật tới sao cho mép trái nằm đúng một vạch tròn số (t0); học sinh đọc vạch ở mép phải rồi tự tính.
  // items: [{ a, b (hai mép trên mẫu; a là mép hiện bên trái màn hình, tức toạ độ lớn hơn), y, box: [x0, y0, x1, y1], t0, um?, before?(), title?, note?, hint?, why? }]
  // o: { um (µm mỗi vạch), what ('Chiều dài' | 'Đường kính'), title(i), say(i, t0), hint, why, got(i, t0, vạch phải, giá trị) }
  function measureSteps(api, env, M, items, o) {
    const V = M.V;
    return items.map((it, i) => ({
      run(next) {
        if (it.before) it.before();   // đổi tiêu bản hoặc vật kính trước khi đưa vật tới thước
        const um = it.um || o.um, L = Math.round((it.a - it.b) * 100) / 100, tolV = um <= 1 ? 0.051 : 0.6;
        V.boxAt(it.box[0], it.box[1], it.box[2], it.box[3], '#E8A300');
        V.tween({ x: M.B1.xAtTick(it.a, it.t0), y: it.y }, 650, () => {
          env.say(o.say(i, it.t0, it)); env.hint(it.hint || o.hint);
          K.form(api, env, {
            title: it.title || o.title(i), note: it.note || '', head: ['Trên thước thị kính', 'Em ghi'], rows: [['Mép trái ở vạch', String(it.t0)], ['Mép phải ở vạch', { num: it.t0 + L / um, tol: 0.5, w: 58 }], [`${o.what} (µm)`, { num: L, any: true, w: 58 }]], why: () => it.why || o.why,
            check(get) { const tr = get(1, 1), v = get(2, 1); return Math.abs(v - (tr - it.t0) * um) > tolV ? { cells: [[2, 1]], msg: `${o.what} = (vạch mép phải − vạch mép trái) × ${vn(um)} µm = (${vn(tr)} − ${it.t0}) × ${vn(um)}.` } : null; }
          }, (vals, card) => api.wait(0.8, () => { card.remove(); o.got(i, it.t0, vals[1][1], parseFloat(String(vals[2][1]).replace(',', '.')), it); next(); }));
        });
      }
    }));
  }
  // bước tính trung bình của các số học sinh vừa đo (vals() trả về mảng số)
  const meanStep = (api, env, M, vals, o) => ({
    run(next) {
      M.V.boxAt(null); const a = vals(), mean = a.reduce((x, y) => x + y, 0) / a.length;
      env.say(o.say); env.hint(`Cộng ${a.length} số rồi chia cho ${a.length}`);
      K.form(api, env, { title: o.title, head: [o.col, 'Trung bình (µm)'], rows: [[a.map(v => vn(Math.round(v * 10) / 10)).join(' · '), { num: Math.round(mean * 10) / 10, tol: 0.6, w: 64 }]], why: () => `Em cộng ${a.length} số ở cột bên trái rồi chia cho ${a.length}.` },
        (v, card) => api.wait(0.8, () => { card.remove(); o.got(Math.round(mean * 10) / 10); next(); }));
    }
  });
  // lam kính nhỏ có vệt mẫu (đồ kéo được ở cảnh soi kính)
  function plainSlide(api, d, tint) {
    const e = (tag, at) => api.el(tag, at, d), k = 1.3;
    e('polygon', { points: [[-58, 15], [50, 15], [62, -15], [-46, -15]].map(p => p.map(v => v * k).join(',')).join(' '), fill: 'rgba(222,240,252,.92)', stroke: '#7FA6C4', 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
    e('ellipse', { cx: 7 * k, cy: 0, rx: 15 * k, ry: 8 * k, fill: tint || 'rgba(120,170,220,.5)' });
    e('polygon', { points: [[-20, 13], [26, 13], [36, -13], [-10, -13]].map(p => p.map(v => v * k).join(',')).join(' '), fill: 'rgba(190,225,250,.3)', stroke: '#5E93B8', 'stroke-width': 1.3 });
  }
  // bước ghi bảng ở cột bên phải (ẩn bảng điều khiển kính trong lúc điền)
  const formStep = (api, env, C, spec, done) => ({ run(next) { C.show(false); env.say(spec.say || 'Ghi điều em thấy vào bảng ở khung bên phải'); env.hint('Chọn hoặc điền từng ô rồi bấm «Kiểm tra»'); K.form(api, env, spec, (vals, card) => api.wait(0.9, () => { card.remove(); C.show(true); if (done) done(vals); next(); })); } });

  // =====================================================================================================
  // TB11 · SỬ DỤNG KÍNH HIỂN VI
  // Nguồn: sách thực hành vi sinh của Hartline trên LibreTexts, bài «Get to Know the Microscope and Microbes» (bốn vật kính 4×, 10×, 40×, 100×; thị kính 10×;
  //   độ phóng đại = thị kính × vật kính; soi chữ «e» bắt đầu bằng vật kính 4×; bảng bộ phận và công dụng);
  //   phiếu thực hành của Lumen Learning (vẽ chữ «e» nhìn bằng mắt và qua kính, đẩy lam sang phải và ra xa, vùng nhìn thấy và độ sâu trường ảnh giảm khi tăng độ phóng đại,
  //   ở vật kính lớn chỉ dùng ốc chỉnh tinh); sách thực hành «Introduction to Biotechnology» trên LibreTexts (kính cho ảnh ngược chiều);
  //   trang Molecular Expressions của Đại học Bang Florida (độ sáng của ảnh tỉ lệ với (NA ÷ độ phóng đại)², giảm nhanh khi tăng độ phóng đại).
  // =====================================================================================================
  // Mẫu vật: mẩu giấy báo 4,4 mm × 4,4 mm có một chữ «e» in đậm cao khoảng 2,2 mm (hình vẽ minh hoạ)
  function specE() {
    const R = SC.rng(11), W = 4400, fib = [];
    for (let i = 0; i < 1100; i++) fib.push([(R() - 0.5) * W, (R() - 0.5) * W, R() * Math.PI, 150 + R() * 340, (R() - 0.5) * 1.4, 5 + R() * 11, R()]);
    let ink = null;
    const strand = (q, f) => { const dx = Math.cos(f[2]) * f[3] / 2, dy = Math.sin(f[2]) * f[3] / 2; q.beginPath(); q.moveTo(f[0] - dx, f[1] - dy); q.quadraticCurveTo(f[0] + dy * f[4], f[1] - dx * f[4], f[0] + dx, f[1] + dy); q.stroke(); };
    return {
      w: W, h: W, bg: '#F7F9F4',
      draw(c, v) {
        const seen = f => !(f[0] < v.x0 - 420 || f[0] > v.x1 + 420 || f[1] < v.y0 - 420 || f[1] > v.y1 + 420);
        c.fillStyle = '#E9E2CE'; c.fillRect(-W / 2, -W / 2, W, W);
        c.strokeStyle = 'rgba(120,110,90,.5)'; c.lineWidth = Math.max(8, 2.5 / v.k); c.strokeRect(-W / 2, -W / 2, W, W);
        c.lineCap = 'round';
        fib.forEach(f => { if (!seen(f) || f[5] * v.k < 0.45) return; c.strokeStyle = `rgba(${150 + f[6] * 40 | 0},${135 + f[6] * 35 | 0},${100 + f[6] * 30 | 0},${0.16 + f[6] * 0.22})`; c.lineWidth = f[5]; strand(c, f); });
        // lớp mực vẽ riêng: nét chữ có mép hơi nhoè, các sợi giấy nổi lên không bắt mực
        const m = c.getTransform();
        if (!ink || ink.width !== v.px) { ink = document.createElement('canvas'); ink.width = ink.height = v.px; }
        const q = ink.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, v.px, v.px); q.setTransform(m);
        q.fillStyle = '#1D1B1A'; q.font = "900 4600px Georgia, 'Times New Roman', 'Noto Serif', serif"; q.textAlign = 'center'; q.textBaseline = 'alphabetic';
        q.shadowColor = 'rgba(29,27,26,.85)'; q.shadowBlur = Math.min(9, 26 * v.k * v.px / 760);
        q.fillText('e', 0, 1130);
        q.shadowBlur = 0; q.shadowColor = 'transparent'; q.globalCompositeOperation = 'destination-out'; q.lineCap = 'round';
        fib.forEach((f, i) => { if (i % 3 || !seen(f) || f[5] * v.k < 0.7) return; q.strokeStyle = `rgba(0,0,0,${0.22 + f[6] * 0.38})`; q.lineWidth = f[5] * 0.55; strand(q, f); });
        q.globalCompositeOperation = 'source-over';
        if (v.k > 0.2) {   // mép nét chữ: mực loang thành đốm nhỏ ra ngoài, và có chỗ mực không bám ở sát mép (thấy rõ ở vật kính 10× và 40×)
          q.lineJoin = 'round';
          q.strokeStyle = SC.noise(q, 5, 270, 460, 2.3); q.lineWidth = 44; q.strokeText('e', 0, 1130);
          q.globalCompositeOperation = 'destination-out';
          q.strokeStyle = SC.noise(q, 9, 310, 320, 2.7); q.lineWidth = 58; q.strokeText('e', 0, 1130);
          q.globalCompositeOperation = 'source-over';
        }
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ink, 0, 0); c.restore();
      }
    };
  }
  // lam kính nhỏ nhìn bằng mắt thường: mẩu giấy có chữ «e» xuôi, có lamen
  function miniSlide(api, d, s) {
    const k = s || 1, e = (tag, at) => api.el(tag, at, d);
    e('polygon', { points: [[-58, 15], [50, 15], [62, -15], [-46, -15]].map(p => p.map(v => v * k).join(',')).join(' '), fill: 'rgba(222,240,252,.92)', stroke: '#7FA6C4', 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
    e('polygon', { points: [[-14, 11], [20, 11], [29, -11], [-5, -11]].map(p => p.map(v => v * k).join(',')).join(' '), fill: '#E9E2CE', stroke: '#B9AE8E', 'stroke-width': 1.2 });
    const t = api.text(d, 7.5 * k, 8.5 * k, 'e', 24 * k, '#1D1B1A', 900); t.setAttribute('font-family', "Georgia, 'Times New Roman', serif");
    e('polygon', { points: [[-20, 13], [26, 13], [36, -13], [-10, -13]].map(p => p.map(v => v * k).join(',')).join(' '), fill: 'rgba(190,225,250,.3)', stroke: '#5E93B8', 'stroke-width': 1.3 });
  }

  const TB11_PARTS = {   // điểm neo trên hình kính (toạ độ của hình) và ô nhãn (toạ độ cảnh): [x neo, y neo, bên, y ô]
    thi: [-118, -384, 'L', 92], mam: [-74, -252, 'L', 178], vat: [-50, -212, 'L', 258], ban: [-122, -158, 'L', 338], den: [-70, -42, 'L', 450],
    kep: [14, -172, 'R', 300], tho: [56, -112, 'R', 384], tinh: [48, -66, 'R', 458]
  };
  const TB11_ASK = [
    ['mam', 'Chạm vào ô của bộ phận dùng để đổi từ vật kính này sang vật kính khác'], ['ban', 'Chạm vào ô của bộ phận dùng để đặt lam kính lên'],
    ['tinh', 'Chạm vào ô của ốc nâng hạ bàn kính rất ít, dùng để chỉnh cho ảnh thật nét'], ['tho', 'Chạm vào ô của ốc nâng hạ bàn kính nhanh, dùng để tìm ảnh'],
    ['kep', 'Chạm vào ô của bộ phận giữ cho lam kính nằm yên'], ['den', 'Chạm vào ô của bộ phận chiếu ánh sáng từ dưới lên, xuyên qua mẫu'],
    ['vat', 'Chạm vào ô của thấu kính nằm sát mẫu, có các mức 4×, 10×, 40×'], ['thi', 'Chạm vào ô của thấu kính mà mắt em nhìn vào']
  ];
  D({
    id: 'TB11', code: 'TB 1.1', name: 'Sử dụng kính hiển vi', icon: '🔬', grade: 'Sinh học 10 · Kĩ năng dùng kính hiển vi quang học',
    hook: 'Tế bào nhỏ tới mức mắt thường không nhìn thấy. Muốn quan sát tế bào, việc đầu tiên là dùng thành thạo kính hiển vi quang học.',
    goal: 'Em gọi tên 8 bộ phận của kính hiển vi, tự làm tiêu bản một chữ «e» cắt từ giấy báo, rồi soi ở ba vật kính để xem ảnh trong kính khác vật thật thế nào và tính độ phóng đại.',
    predict: { q: 'Khi đang nhìn qua thị kính mà em đẩy lam kính sang phải, ảnh trong thị trường sẽ chạy về phía nào?', o: ['Sang phải, cùng chiều với lam kính', 'Sang trái, ngược chiều với lam kính', 'Không chạy, vì chỉ lam kính di chuyển'], a: 1 },
    truth: 'ảnh chạy sang trái, ngược chiều đẩy lam, vì ảnh trong kính quay 180° so với vật.',
    param: 'Kính hiển vi quang học: thị kính 10×, vật kính 4×, 10×, 40× · tiêu bản chữ «e» cắt từ giấy báo',
    conclusion: 'Ảnh trong kính hiển vi quay 180° so với vật, nên đẩy lam về phía nào thì ảnh chạy về phía ngược lại. Độ phóng đại của kính bằng độ phóng đại của thị kính nhân với độ phóng đại của vật kính. Vật kính càng lớn thì vùng nhìn thấy càng hẹp và thị trường càng tối.',
    note: 'Kính trong bài là kính mô phỏng. Bề rộng vùng nhìn thấy ở mỗi vật kính là số tính từ một thị kính có số trường 18 mm, không phải số đo của một chiếc kính cụ thể; mức tối đi ở vật kính 40× là mức minh hoạ. Chữ «e» và sợi giấy là hình vẽ.',
    tests: [
      {
        n: 'Làm quen kính hiển vi', short: 'Bộ phận của kính', label: 'Phần 1/3 · Bộ phận', say: 'Chạm vào từng ô «?» để biết tên và việc của 8 bộ phận', hint: 'Chạm vào một ô «?» đang sáng',
        custom(api, g, env) {
          env.title(330, 40);
          const OX = 330, OY = 516, SK = 1.1, M = SC.art(api, g, OX, OY, SK), boxes = {}, info = {}; let seen = 0;
          M.slide(false);
          SC.PARTS.forEach(p => { info[p.id] = p; });
          const W = 172, H = 42, lead = api.g(g, 0, 0);
          Object.keys(TB11_PARTS).forEach(id => {
            const q = TB11_PARTS[id], ax = OX + q[0] * SK, ay = OY + q[1] * SK, left = q[2] === 'L', bx = left ? 96 : 564, by = q[3];
            api.el('path', { d: `M${ax} ${ay} L${left ? bx + W / 2 : bx - W / 2} ${by}`, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .9 }, lead);
            api.el('path', { d: `M${ax} ${ay} L${left ? bx + W / 2 : bx - W / 2} ${by}`, fill: 'none', stroke: '#5B7C99', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, lead);
            api.el('circle', { cx: ax, cy: ay, r: 5.5, fill: '#F2C94C', stroke: '#8A6A00', 'stroke-width': 1.8 }, lead);
            const b = api.g(g, bx, by);
            b._rect = api.el('rect', { x: -W / 2, y: -H / 2, width: W, height: H, rx: 13, fill: '#FFFFFF', stroke: '#9FB4C8', 'stroke-width': 3 }, b);
            b._t = api.text(b, 0, 7, '?', fs(21), '#9FB4C8', 800);
            b._id = id; boxes[id] = b;
          });
          env.fit([4, 18, 656, 540], 'full');
          const flash = id => { const n = M.parts[id]; n.classList.add('glow'); setTimeout(() => n.classList.remove('glow'), 1300); };
          const reveal = b => {
            const p = info[b._id]; b._t.textContent = p.n; b._t.setAttribute('fill', INK); b._t.setAttribute('font-size', fs(p.n.length > 13 ? 14.5 : 16.5)); b._t.setAttribute('y', 6);
            b._rect.setAttribute('fill', '#EEF7FF'); b._rect.setAttribute('stroke', '#5BB4EA'); flash(b._id); NL.audio.play('pop');
            env.say(`${p.n}: ${p.f}`);
          };
          const quiz = () => {
            const qs = shuffle(TB11_ASK.slice()).slice(0, 3); let k = 0;
            const one = () => {
              if (k >= qs.length) { env.obs('8 bộ phận của kính', 'Gọi tên đủ và nhận ra theo công dụng'); env.finish('Em đã biết tên và việc của 8 bộ phận của kính hiển vi'); return; }
              const [id, text] = qs[k]; env.say(`Thử tài ${k + 1}/3 · ${text}`); env.hint('Đọc câu ở trên rồi chạm vào ô tên đúng');
              const all = Object.values(boxes), off = () => all.forEach(x => K.freeTap(x, false));
              const arm = () => all.forEach(b => K.freeTap(b, true, () => {
                off();
                if (b._id === id) { flash(id); NL.audio.play('ting'); b._rect.setAttribute('stroke', '#2E9E5B'); setTimeout(() => b._rect.setAttribute('stroke', '#5BB4EA'), 900); k++; api.wait(0.7, one); }
                else { env.miss(); env.toast(`Đó là ${info[b._id].n.toLowerCase()}: ${info[b._id].f} Em chọn lại nhé.`); api.wait(0.4, arm); }
              }));
              arm();
              // bộ kiểm tự động: chạm đúng ô
              env.auto(() => { const b = boxes[id]; if (!b._ftOn) return false; b._ft(b); return 'tap'; });
            };
            one();
          };
          Object.values(boxes).forEach(b => env.tap(b, () => { reveal(b); seen++; if (seen >= 8) api.wait(1.6, () => { env.auto(null); quiz(); }); }));
        }
      },
      {
        n: 'Làm tiêu bản chữ «e»', short: 'Làm tiêu bản', label: 'Phần 2/3 · Tiêu bản', say: 'Kéo kéo tới tờ báo để cắt một chữ «e»', hint: 'Kéo cây kéo đang sáng tới chữ «e» được khoanh trên tờ báo',
        custom(api, g, env) {
          env.title(450, 38);
          // tờ báo
          const paper = api.g(g, 190, 186);
          const pg = api.g(paper, 0, 0); pg._extra = ' rotate(-4) scale(1.22)'; api.place(pg);
          api.el('rect', { x: -112, y: -84, width: 224, height: 168, rx: 4, fill: '#EFE8D6', stroke: '#BDB39A', 'stroke-width': 2.2 }, pg);
          api.el('rect', { x: -98, y: -72, width: 130, height: 13, fill: '#3A3836' }, pg);
          for (let r = 0; r < 7; r++) for (let cI = 0; cI < 2; cI++) { if (r === 3 && cI === 1) continue; api.el('rect', { x: -98 + cI * 102, y: -46 + r * 17, width: 90 - ((r * 7 + cI * 3) % 4) * 6, height: 6, rx: 2, fill: '#8C867A', opacity: .75 }, pg); }
          const eT = api.text(pg, 44, 16, 'e', 30, '#1D1B1A', 900); eT.setAttribute('font-family', "Georgia, 'Times New Roman', serif");
          const mark = api.el('rect', { x: 28, y: -12, width: 32, height: 34, fill: 'none', stroke: '#E5534B', 'stroke-width': 2.2, 'stroke-dasharray': '5 4' }, pg);
          api.text(g, 190, 322, 'Tờ báo', fs(15), '#4A6A8A', 800);
          const S = K.art.slide(api, g, 430, 412, 1.3);
          api.text(g, 430, 500, 'Lam kính', fs(15), '#4A6A8A', 800);
          api.el('rect', { x: 596, y: 250, width: 330, height: 9, rx: 4, fill: '#C99A6B' }, g);
          env.fit([30, 16, 936, 512], 'full');
          const sci = env.item(648, 209, d => { K.art.scissors(api, d); K.art.cap(api, d, 'Kéo', 54); }, 1.25);
          const bot = env.item(770, 196, d => K.art.bottle(api, d, 'Nước cất', 'rgba(150,210,245,.75)'), 1.35);
          const cov = env.item(882, 232, d => { K.art.coverItem(api, d); K.art.cap(api, d, 'Lamen', 35); }, 1.3);
          let piece = null;
          const sx = S.center[0], sy = S.center[1];
          K.steps(api, env, [
            {
              drag: sci, to: [244, 202], r: 78, snap: [262, 176], say: 'Kéo cây kéo tới chữ «e» được khoanh trên tờ báo để cắt', run(next, d) {
                NL.audio.play('click'); mark.remove(); eT.remove();
                api.el('rect', { x: 28, y: -12, width: 32, height: 34, fill: '#D9CDB4', stroke: '#A89C80', 'stroke-width': 1.5 }, pg);
                piece = env.item(244, 206, q => { api.el('rect', { x: -17, y: -18, width: 34, height: 36, fill: '#EFE8D6', stroke: '#BDB39A', 'stroke-width': 2 }, q); const t = api.text(q, 0, 10, 'e', 30, '#1D1B1A', 900); t.setAttribute('font-family', "Georgia, 'Times New Roman', serif"); }, 1.2);
                env.move(piece, 312, 300, 380); env.move(d, 648, 209, 420, next);
              }
            },
            {
              drag: () => piece, to: [sx, sy], r: 80, say: 'Kéo mẩu giấy có chữ «e» đặt vào giữa lam kính, chữ nằm xuôi như khi đọc', hint: 'Kéo mẩu giấy vừa cắt thả vào giữa lam kính', run(next, d) {
                d.style.display = 'none'; const p = S.P(S.cu, 0);
                api.el('polygon', { points: [[-22, 18], [22, 18], [39, -18], [-5, -18]].map(q => [p[0] + q[0] - 8, p[1] + q[1]].join(',')).join(' '), fill: '#EFE8D6', stroke: '#BDB39A', 'stroke-width': 1.6 }, S.lay);
                const t = api.text(S.lay, p[0], p[1] + 11, 'e', 30, '#1D1B1A', 900); t.setAttribute('font-family', "Georgia, 'Times New Roman', serif"); t.setAttribute('transform', `skewX(-25) translate(${(p[1] + 11) * 0.466},0)`);
                next();
              }
            },
            {
              drag: bot, to: [sx, sy - 70], r: 85, snap: [sx + 6, sy - 96], say: 'Kéo lọ nước cất tới phía trên mẩu giấy để nhỏ một giọt nước', run(next, d) {
                const p = S.P(S.cu, 0); A.drop(api, S.g, p[0], p[1] - 70, p[1] - 4, 'rgba(120,190,240,.9)', () => { S.drop('rgba(150,210,245,.42)', 46); NL.audio.play('pop'); env.move(d, 770, 196, 420, next); });
              }
            },
            {
              drag: cov, to: [sx, sy], r: 80, snap: [sx + 30, sy - 40], say: 'Kéo lamen tới đậy lên giọt nước', hint: 'Kéo lamen thả lên giọt nước trên lam kính', run(next, d) {
                d.style.display = 'none'; S.cover(900, () => { NL.audio.play('drop'); env.obs('Tiêu bản chữ «e»', 'Mẩu giấy có chữ «e» nằm trong giọt nước, dưới lamen'); api.wait(0.7, next); });
              }
            }
          ], () => env.finish('Tiêu bản chữ «e» đã làm xong'));
        }
      },
      {
        n: 'Soi chữ «e» ở ba vật kính', short: 'Soi chữ «e»', label: 'Phần 3/3 · Soi kính', say: 'Kéo tiêu bản đặt lên bàn kính', hint: 'Kéo tiêu bản đang sáng thả lên bàn kính, giữa hai kẹp',
        custom(api, g, env) {
          env.title(470, 68);
          const OX = 168, OY = 524, M = SC.art(api, g, OX, OY, 0.96);
          // ô «nhìn bằng mắt thường»
          const ins = api.g(g, 116, 82);
          api.el('rect', { x: -104, y: -50, width: 208, height: 100, rx: 12, fill: '#FFFFFF', stroke: '#C9D8E6', 'stroke-width': 2 }, ins);
          api.text(ins, 0, 40, 'Nhìn bằng mắt thường', fs(14), '#4A6A8A', 800);
          const insSl = api.g(ins, -4, -12); miniSlide(api, insSl, 1.3); insSl.style.display = 'none';
          const z = 46 + Math.round(Math.random() * 12);
          const V = SC.view(api, g, { cx: 470, cy: 306, R: 190, spec: specE(), obj: 10, coarse: 12, z, on: false });
          V.S.lock.pan = true;
          env.fit([10, 26, 676, 528], 'panel');
          const C = SC.controls(api, V, { objs: [4, 10, 40] });
          C.enable({ obj: false, coarse: false, fine: false, pad: false }); C.note('Chưa có tiêu bản trên bàn kính');
          let lastObj = 0;
          V.onChange(() => { if (V.S.obj !== lastObj) { lastObj = V.S.obj; M.setObj(lastObj); } M.setStage(V.S.coarse / 100); });
          M.setObj(10); M.setStage(0.12);
          const sl = env.item(112, 70, d => miniSlide(api, d, 1.3), 1);
          const rec = {};
          const formRow = (o, spec, done) => {
            C.show(false);
            K.form(api, env, spec, (vals, card) => { api.wait(0.9, () => { card.remove(); C.show(true); done(vals); }); });
          };
          const SEE = ['Cả chữ «e»', 'Chỉ một phần của chữ', 'Chỉ một mảng mực và sợi giấy'];
          const NOTE = 'Độ phóng đại của kính = độ phóng đại của thị kính × độ phóng đại của vật kính. Ví dụ: thị kính 10×, vật kính 100× thì kính phóng đại 10 × 100 = 1000 lần.';
          K.steps(api, env, [
            {
              drag: sl, to: [OX - 46, OY - 166], r: 75, say: 'Kéo tiêu bản đặt lên bàn kính, giữa hai kẹp giữ lam', run(next, d) {
                d.style.display = 'none'; insSl.style.display = ''; M.slide(true); V.set({ on: true }); NL.audio.play('drop'); C.note('Tiêu bản đã nằm trên bàn kính'); next();
              }
            },
            {
              ask: {
                n: 'Vật kính bắt đầu', q: 'Mâm xoay đang để ở vật kính 10×. Em bắt đầu tìm chữ «e» bằng vật kính nào?', o: [
                  { t: 'Vật kính 4×, nhỏ nhất', ok: true, good: 'Vật kính 4× cho vùng nhìn thấy rộng nhất nên dễ tìm chữ nhất. Tìm thấy rồi mới chuyển dần sang vật kính lớn hơn.' },
                  { t: 'Vật kính 40×, lớn nhất', bad: 'Ở vật kính 40×, vùng nhìn thấy hẹp hơn 10 lần so với ở vật kính 4×: trong thị trường chỉ có một mảng mực, em không biết chữ nằm ở đâu.', sub: 'Luôn bắt đầu bằng vật kính nhỏ nhất.' },
                  { t: 'Vật kính nào cũng được', bad: 'Vật kính càng lớn thì vùng nhìn thấy càng hẹp. Bắt đầu bằng vật kính lớn, em chỉ thấy một mảng mực và rất khó tìm ra chữ.', sub: 'Luôn bắt đầu bằng vật kính nhỏ nhất.' }]
              }
            },
            {
              run(next) {
                env.say('Chạm nút «4×» ở bảng bên phải để xoay vật kính 4× vào'); env.hint('Chạm nút 4× đang sáng ở bảng bên phải');
                C.enable({ obj: [4] }); C.glow('obj4'); C.note('Xoay mâm để đưa vật kính 4× vào');
                C.onObj = () => { C.onObj = null; C.glow(null); C.enable({ obj: false }); api.wait(0.35, next); };
                env.auto(() => { C.clickObj(4); return 'obj'; });
              }
            },
            {
              run(next) {
                env.say('Kéo thanh «Ốc chỉnh thô» tới khi chữ hiện rõ nét trong thị trường'); env.hint('Kéo thanh «Ốc chỉnh thô» ở bảng bên phải; ảnh nét dần rồi lại mờ nếu kéo quá');
                C.enable({ coarse: true, fine: true }); C.glow('coarse');
                env.auto(() => autoFocus(V, C));
                waitSharp(api, V, C, () => { C.glow(null); C.enable({ coarse: false, fine: false }); env.auto(null); NL.audio.play('ting'); api.wait(0.5, next); });
              }
            },
            {
              run(next) {
                env.say('So chữ trong thị trường với chữ trên lam kính'); env.hint('Trả lời câu hỏi ở khung bên phải');
                C.show(false);
                env.ask({
                  q: 'So với chữ «e» trên lam kính nhìn bằng mắt thường, chữ «e» trong thị trường nằm thế nào?', a: 0,
                  o: ['Quay 180°: vừa lộn trên xuống dưới, vừa đảo trái sang phải', 'Chỉ lộn trên xuống dưới', 'Chỉ đảo trái sang phải', 'Nằm y như cũ, chỉ to hơn'],
                  whys: ['', 'Em nhìn bụng của chữ «e»: trên lam kính nó mở về bên phải, trong thị trường nó mở về bên trái. Vậy ảnh còn bị đảo cả trái phải.', 'Em nhìn nét ngang của chữ «e»: trên lam kính nó nằm ở nửa trên, trong thị trường nó nằm ở nửa dưới. Vậy ảnh còn bị lộn cả trên dưới.', 'Em so hai hình: trong thị trường, chữ «e» nằm ngược hẳn so với chữ trên lam kính.'],
                  e: 'Ảnh trong kính hiển vi quay 180° so với vật.'
                }, '🔎 Quan sát', () => { rec.rot = true; env.obs('Chiều của ảnh', 'Quay 180° so với chữ trên lam kính'); C.show(true); next(); });
              }
            },
            {
              run(next) {
                formRow(4, { title: 'Ghi lần soi ở vật kính 4×', head: ['Vật kính', 'Thị kính', 'Độ phóng đại (lần)', 'Trong thị trường em thấy'], rows: [['4×', '10×', { num: 40, w: 58 }, { pick: SEE, a: 0 }]], note: NOTE, why: (r, c) => (c === 2 ? 'Em nhân độ phóng đại của thị kính (10) với độ phóng đại của vật kính (4).' : 'Em nhìn lại thị trường: cả chữ «e» nằm trọn trong vòng tròn hay chỉ thấy một phần?') }, () => { env.obs('Vật kính 4×', 'Phóng đại 40 lần · thấy cả chữ «e»'); next(); });
              }
            },
            {
              run(next) {
                let acc = 0; env.say('Giữ nút ▶ để đẩy lam kính sang phải, và nhìn xem chữ chạy về phía nào'); env.hint('Bấm hoặc giữ nút ▶ ở dòng «Đẩy lam»');
                C.enable({ pad: true }); C.glow('pad'); C.note('Đẩy lam kính sang phải (nút ▶)');
                C.onPush = (dir, s) => { if (dir !== 'r') { env.toast('Em bấm nút ▶ để đẩy lam sang phải nhé'); return; } acc += s; if (acc >= V.fov() * 0.2) { C.onPush = null; C.enable({ pad: false }); C.glow(null); env.auto(null); api.wait(0.4, next); } };
                env.auto(() => { C.press('r'); return 'push'; });
              }
            },
            {
              run(next) {
                C.show(false); env.say('Em vừa đẩy lam kính sang phải'); env.hint('Trả lời câu hỏi ở khung bên phải');
                env.ask({ q: 'Em vừa đẩy lam kính sang phải. Trong thị trường, chữ «e» đã chạy về phía nào?', a: 0, o: ['Sang trái', 'Sang phải', 'Không chạy'], whys: ['', 'Em nhớ lại: lúc đầu chữ nằm giữa thị trường; sau khi đẩy lam sang phải, chữ lệch về nửa bên trái.', 'Chữ không còn nằm giữa thị trường như lúc đầu: nó đã lệch sang một bên.'], e: 'Đẩy lam sang phải thì ảnh chạy sang trái.' }, '🔎 Quan sát', () => { env.obs('Đẩy lam sang phải', 'Ảnh chạy sang trái'); C.show(true); next(); });
              }
            },
            {
              run(next) {
                let acc = 0; env.say('Giữ nút ▲ để đẩy lam kính ra xa em, và nhìn xem chữ chạy về phía nào'); env.hint('Bấm hoặc giữ nút ▲ ở dòng «Đẩy lam»');
                C.enable({ pad: true }); C.glow('pad'); C.note('Đẩy lam kính ra xa (nút ▲)');
                C.onPush = (dir, s) => { if (dir !== 'u') { env.toast('Em bấm nút ▲ để đẩy lam ra xa nhé'); return; } acc += s; if (acc >= V.fov() * 0.16) { C.onPush = null; C.enable({ pad: false }); C.glow(null); env.auto(null); api.wait(0.4, next); } };
                env.auto(() => { C.press('u'); return 'push'; });
              }
            },
            {
              run(next) {
                C.show(false); env.say('Em vừa đẩy lam kính ra xa'); env.hint('Trả lời câu hỏi ở khung bên phải');
                env.ask({ q: 'Em vừa đẩy lam kính ra xa mình. Trong thị trường, chữ «e» đã chạy về phía nào?', a: 0, o: ['Về phía em (xuống dưới)', 'Ra xa em (lên trên)', 'Không chạy'], whys: ['', 'Em nhớ lại: sau khi đẩy lam ra xa, chữ lệch xuống nửa dưới của thị trường.', 'Chữ đã lệch khỏi chỗ cũ trong thị trường.'], e: 'Đẩy lam ra xa thì ảnh chạy về phía người soi: lần nào ảnh cũng chạy ngược chiều đẩy lam.' }, '🔎 Quan sát', () => { env.obs('Đẩy lam ra xa', 'Ảnh chạy về phía người soi'); C.show(true); next(); });
              }
            },
            {
              run(next) {
                env.say('Đưa chữ «e» trở lại giữa thị trường: bấm các nút «Đẩy lam» hoặc kéo ngay trên ảnh'); env.hint('Đưa chữ vào trong vòng tròn nét đứt ở giữa thị trường');
                V.S.lock.pan = false; C.enable({ pad: true }); C.glow('pad'); C.note('Đưa phần cần xem vào giữa rồi mới đổi vật kính');
                let fin = false;
                env.auto(() => { V.set({ x: 0, y: 0 }); return 'center'; });
                api.loop(() => { if (fin) return false; V.ringAt(V.S.x, V.S.y, V.fov() * 0.13, Math.hypot(V.S.x, V.S.y) < 330 ? '#2E9E5B' : '#FFD54A'); if (Math.hypot(V.S.x, V.S.y) < 330) { fin = true; env.auto(null); V.ringAt(null); C.glow(null); C.enable({ pad: false }); V.S.lock.pan = true; NL.audio.play('ting'); api.wait(0.4, next); return false; } });
              }
            },
            {
              run(next) {
                env.say('Chạm nút «10×» để chuyển sang vật kính 10×'); env.hint('Chạm nút 10× đang sáng');
                C.enable({ obj: [10] }); C.glow('obj10'); C.note('Chuyển sang vật kính 10×');
                C.onObj = () => { C.onObj = null; C.glow(null); C.enable({ obj: false }); api.wait(0.35, next); };
                env.auto(() => { C.clickObj(10); return 'obj'; });
              }
            },
            {
              run(next) {
                env.say('Ảnh hơi mờ sau khi đổi vật kính: kéo thanh «Ốc chỉnh tinh» cho thật nét'); env.hint('Kéo thanh «Ốc chỉnh tinh» từng chút một');
                C.enable({ fine: true }); C.glow('fine'); env.auto(() => autoFocus(V, C));
                waitSharp(api, V, C, () => { C.glow(null); C.enable({ fine: false }); env.auto(null); NL.audio.play('ting'); api.wait(0.5, next); });
              }
            },
            {
              run(next) {
                formRow(10, { title: 'Ghi lần soi ở vật kính 10×', head: ['Vật kính', 'Thị kính', 'Độ phóng đại (lần)', 'Trong thị trường em thấy'], rows: [['10×', '10×', { num: 100, w: 58 }, { pick: SEE, a: 1 }]], why: (r, c) => (c === 2 ? 'Em nhân độ phóng đại của thị kính (10) với độ phóng đại của vật kính (10).' : 'Em nhìn lại thị trường: chữ «e» còn nằm trọn trong vòng tròn không?') }, () => { env.obs('Vật kính 10×', 'Phóng đại 100 lần · chỉ thấy một phần của chữ'); next(); });
              }
            },
            {
              ask: {
                n: 'Ốc chỉnh ở vật kính 40×', q: 'Em sắp chuyển sang vật kính 40×. Ở vật kính này, em chỉnh nét bằng ốc nào?', o: [
                  { t: 'Chỉ dùng ốc chỉnh tinh', ok: true, good: 'Vật kính 40× nằm rất sát lamen. Ốc chỉnh tinh nâng hạ bàn kính từng chút một nên vật kính không chạm vào tiêu bản.' },
                  { t: 'Ốc chỉnh thô cho nhanh', bad: 'Ốc chỉnh thô nâng bàn kính lên từng nấc lớn. Vật kính 40× nằm rất sát lamen nên bị bàn kính đẩy chạm vào tiêu bản: lamen vỡ, vật kính cũng có thể bị hỏng.', sub: 'Ở vật kính lớn chỉ dùng ốc chỉnh tinh.' }]
              }
            },
            {
              run(next) {
                env.say('Chạm nút «40×» để chuyển sang vật kính 40×'); env.hint('Chạm nút 40× đang sáng');
                C.enable({ obj: [40] }); C.glow('obj40'); C.note('Chuyển sang vật kính 40×');
                C.onObj = () => { C.onObj = null; C.glow(null); C.enable({ obj: false }); api.wait(0.35, next); };
                env.auto(() => { C.clickObj(40); return 'obj'; });
              }
            },
            {
              run(next) {
                env.say('Kéo thanh «Ốc chỉnh tinh» cho ảnh thật nét. Ốc chỉnh thô đã khoá ở vật kính 40×'); env.hint('Kéo thanh «Ốc chỉnh tinh» từng chút một');
                C.enable({ fine: true, coarse: false }); C.glow('fine'); env.auto(() => autoFocus(V, C));
                waitSharp(api, V, C, () => { C.glow(null); C.enable({ fine: false }); env.auto(null); NL.audio.play('ting'); api.wait(0.5, next); });
              }
            },
            {
              run(next) {
                formRow(40, { title: 'Ghi lần soi ở vật kính 40×', head: ['Vật kính', 'Độ phóng đại (lần)', 'Trong thị trường em thấy', 'Thị trường so với lúc soi 4×'], rows: [['40×', { num: 400, w: 58 }, { pick: SEE, a: 2 }, { pick: ['Sáng hơn', 'Sáng như cũ', 'Tối hơn'], a: 2 }]], why: (r, c) => (c === 1 ? 'Em nhân độ phóng đại của thị kính (10) với độ phóng đại của vật kính (40).' : c === 2 ? 'Em nhìn lại thị trường: có còn nhận ra hình chữ «e» không?' : 'Em nhớ lại nền thị trường lúc soi 4× rồi so với bây giờ (đèn vẫn giữ nguyên).') }, () => { env.obs('Vật kính 40×', 'Phóng đại 400 lần · chỉ thấy một mảng mực và sợi giấy · thị trường tối hơn'); next(); });
              }
            },
            {
              run(next) {
                C.show(false); env.say('Từ ba lần soi, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                const f = {
                  q: 'Từ ba lần soi chữ «e» ở vật kính 4×, 10× và 40×, kết luận nào đúng?', a: 0,
                  o: ['Vật kính càng lớn thì ảnh càng to nhưng vùng nhìn thấy càng hẹp và thị trường càng tối', 'Vật kính càng lớn thì nhìn thấy được vùng càng rộng của tiêu bản', 'Đổi vật kính không làm thay đổi vùng nhìn thấy, chỉ làm ảnh nét hơn'],
                  whys: ['', 'Ở vật kính 4× em thấy cả chữ «e»; ở 40× chỉ còn một mảng mực. Vùng nhìn thấy đã hẹp lại chứ không rộng ra.', 'Ở vật kính 4× em thấy cả chữ «e», ở 10× chỉ thấy một phần, ở 40× chỉ còn một mảng mực: vùng nhìn thấy có thay đổi.'],
                  e: 'Phóng đại càng lớn thì càng nhìn rõ chi tiết, nhưng chỉ còn thấy một vùng nhỏ của tiêu bản.'
                };
                env.ask(f, '🧠 Kết luận', () => {
                  env.concl(f.o[0]);
                  env.card({ kicker: '🔬 Vì sao ảnh trong kính quay 180° so với vật?', text: 'Vật kính thu ánh sáng đi qua mẫu và tạo ra một ảnh đã phóng to nhưng ngược chiều với vật. Thị kính phóng to ảnh đó thêm 10 lần mà không lật lại. Vì thế mắt thấy ảnh quay 180°: chữ «e» lộn ngược, và đẩy lam về phía nào thì ảnh chạy về phía ngược lại.', sub: 'Khi soi, muốn đưa một chi tiết đang nằm lệch bên trái thị trường vào giữa thì đẩy lam kính sang trái.', btn: 'Đã hiểu ➜' }, next);
                });
              }
            }
          ], () => env.finish('Em đã soi xong chữ «e» ở ba vật kính'));
        }
      }
    ]
  });

  // =====================================================================================================
  // TB13 · QUAN SÁT TẾ BÀO BIỂU BÌ THỰC VẬT (vảy hành)
  // Nguồn: SGK Sinh học 10 Kết nối tri thức, bài 9, qua bản tóm tắt lí thuyết của VietJack (vảy hành hoặc lá thài lài tía; rạch ô vuông khoảng 1 cm × 1 cm
  //   ở mặt trong rồi tách lớp biểu bì; đặt lên giọt nước cất; xanh methylene; đậy lamen nghiêng 45° để hạn chế bọt khí; để 2–3 phút; soi 10× rồi 40×);
  //   phiếu thực hành của WJEC/Eduqas (tế bào hành có thành tế bào, màng, tế bào chất, nhân, không bào; hạ lamen bằng kim mũi mác; soi 10× rồi 40×);
  //   Wikipedia «Onion epidermal cell» (biểu bì một lớp tế bào, không có lục lạp vì củ hành dự trữ chứ không quang hợp; nhân nằm ở rìa, không bào lớn ở giữa);
  //   cách hút thuốc nhuộm qua dưới lamen bằng giấy thấm: SGK Kết nối tri thức bài 11 (qua Loigiaihay, đọc ở lượt soát 26/12).
  // Cỡ tế bào trong hình vẽ: xem js/lab-spec.js (onion).
  // =====================================================================================================
  const onionSpec = env => (env.store.onion = env.store.onion || NL.spec.onion({ seed: 7, bubbles: [[-330, 210, 118], [-548, 104, 64]] }));
  const onionTarget = spec => spec.near({ S: { x: 430, y: -250 }, fov: () => 450 });
  // vảy hành đã tách, mặt trong ngửa lên
  function onionScale(api, g, x, y) {
    const s = api.g(g, x, y);
    api.el('path', { d: 'M-150 -20 Q0 -92 150 -20 L132 62 Q0 2 -132 62 Z', fill: '#E9DFC6', stroke: '#B9A77C', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, s);
    api.el('path', { d: 'M-150 -20 Q0 -92 150 -20 Q0 -44 -150 -20 Z', fill: '#D7C8A6', stroke: '#B9A77C', 'stroke-width': 2 }, s);
    api.el('path', { d: 'M-132 62 Q0 2 132 62 Q0 30 -132 62 Z', fill: '#F6F0DF', stroke: '#C9B98F', 'stroke-width': 1.5 }, s);
    for (let i = -3; i <= 3; i++) api.el('path', { d: `M${i * 36} ${-56 + Math.abs(i) * 7} Q${i * 34} -6 ${i * 32} ${34 + Math.abs(i) * 4}`, fill: 'none', stroke: 'rgba(170,150,110,.5)', 'stroke-width': 1.3 }, s);
    return s;
  }
  D({
    id: 'TB13', code: 'TB 1.3', name: 'Quan sát tế bào biểu bì thực vật', short: 'Tế bào biểu bì vảy hành', icon: '🧅', grade: 'Sinh học 10 · Tế bào nhân thực (tế bào thực vật)',
    hook: 'Giữa hai vảy của củ hành có một lớp màng mỏng, trong suốt, chỉ dày một lớp tế bào. Đặt lớp màng ấy dưới kính hiển vi, em sẽ thấy từng tế bào thực vật.',
    goal: 'Em tự làm tiêu bản biểu bì vảy hành nhuộm xanh methylene, soi ở vật kính 10× rồi 40×, gắn nhãn bốn phần của tế bào và vẽ lại một tế bào.',
    predict: { q: 'Dưới kính hiển vi, các tế bào biểu bì vảy hành có hình dạng và cách xếp thế nào?', o: ['Hình chữ nhật dài, xếp sít nhau thành dãy', 'Hình tròn, nằm rời nhau', 'Không có hình nhất định, nằm chồng lên nhau'], a: 0 },
    truth: 'tế bào hình chữ nhật dài, xếp sít nhau thành dãy; mỗi tế bào có thành, nhân nằm sát thành và một không bào lớn.',
    param: 'Biểu bì mặt trong vảy hành · xanh methylene · kính hiển vi quang học, vật kính 4×, 10×, 40×',
    conclusion: 'Tế bào biểu bì vảy hành hình chữ nhật dài, xếp sít nhau thành dãy. Mỗi tế bào có thành tế bào bao ngoài, nhân nằm sát thành, tế bào chất là lớp mỏng sát thành và quanh nhân, còn không bào chiếm gần hết tế bào.',
    note: 'Mẫu trong thị trường là hình vẽ. Chiều dài và chiều rộng của từng tế bào là số minh hoạ, đặt sao cho diện tích trung bình của tế bào nằm trong khoảng 17 500–26 800 µm² mà Khoulali và cs. (2025) đo ở các vảy ngoài của củ hành. Thời gian nhuộm 2–3 phút theo SGK Sinh học 10 Kết nối tri thức.',
    tests: [
      {
        n: 'Làm tiêu bản biểu bì vảy hành', short: 'Làm tiêu bản', label: 'Phần 1/3 · Tiêu bản', say: 'Kéo lọ nước cất tới lam kính để nhỏ một giọt nước', hint: 'Kéo lọ nước cất đang sáng thả vào phía trên lam kính',
        custom(api, g, env) {
          onionSpec(env);
          const sc = onionScale(api, g, 196, 196);
          const mark = api.el('rect', { x: -26, y: -34, width: 52, height: 48, fill: 'none', stroke: '#E5534B', 'stroke-width': 2.4, 'stroke-dasharray': '6 4' }, sc);
          api.text(g, 196, 296, 'Vảy hành đã tách (mặt trong)', fs(17), '#4A6A8A', 800);
          const P = prepScene(api, g, env, { shelf: [{ id: 'nuoc', kind: 'bottle', n: 'Nước cất' }, { id: 'kim', kind: 'needle', n: 'Kim|mũi mác' }, { id: 'lamen', kind: 'cover', n: 'Lamen' }, { id: 'xanh', kind: 'bottle', n: 'Xanh|methylene', c: '#3D6FD6' }, { id: 'giay', kind: 'blot', n: 'Giấy thấm' }] });
          const S = P.S, c = P.c; let piece = null, film = null, stainDrop = null, flow = null;
          K.steps(api, env, [
            P.drop('nuoc', 'rgba(150,210,245,.5)', 'Kéo lọ nước cất tới lam kính để nhỏ một giọt nước', { dropColor: 'rgba(120,190,240,.9)', rx: 40 }),
            P.tool('kim', [196, 190], 'Kéo kim mũi mác tới ô vuông trên vảy hành: rạch rồi bóc lớp biểu bì mỏng', done => {
              NL.audio.play('click'); mark.setAttribute('stroke-dasharray', ''); mark.setAttribute('stroke', '#8C7A52');
              api.wait(0.45, () => {
                mark.setAttribute('fill', 'rgba(205,190,150,.55)');
                piece = env.item(196, 186, q => { api.el('polygon', { points: '-24,-20 26,-22 24,22 -26,20', fill: 'rgba(250,246,232,.82)', stroke: '#B9AE8E', 'stroke-width': 1.8, 'stroke-linejoin': 'round' }, q); api.el('line', { x1: -14, y1: -10, x2: 12, y2: -12, stroke: '#fff', 'stroke-width': 2, opacity: .8 }, q); K.art.cap(api, q, 'Mảnh biểu bì', 42); }, 1.15);
                env.move(piece, 262, 300, 420, done);
              });
            }, { snap: [214, 166] }),
            {
              drag: () => piece, to: c, r: 84, say: 'Kéo mảnh biểu bì thả vào giọt nước trên lam kính, trải cho phẳng', hint: 'Kéo mảnh biểu bì vừa bóc thả vào giọt nước', run(next, d) {
                d.style.display = 'none'; const q = [[S.cu - 26, -20], [S.cu + 26, -20], [S.cu + 26, 20], [S.cu - 26, 20]].map(p => S.P(p[0], p[1]).join(',')).join(' ');
                film = api.el('polygon', { points: q, fill: 'rgba(250,246,232,.8)', stroke: '#B9AE8E', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, S.lay); NL.audio.play('pop'); api.wait(0.4, next);
              }
            },
            {
              ask: {
                n: 'Cách đậy lamen', q: 'Mảnh biểu bì đã nằm trong giọt nước. Em đậy lamen thế nào?', o: [
                  { t: 'Đặt một cạnh lamen chạm giọt nước, nghiêng khoảng 45° rồi hạ từ từ', ok: true, good: 'Hạ nghiêng từ một cạnh thì nước dâng dần và đẩy không khí ra ngoài, nên dưới lamen ít bọt khí.' },
                  { t: 'Thả lamen rơi thẳng từ trên xuống', bad: 'Lamen rơi thẳng xuống nhốt không khí lại bên dưới. Trong thị trường hiện ra nhiều vòng tròn viền đen dày: đó là bọt khí, chúng che mất tế bào.', sub: 'Hạ lamen nghiêng từ một cạnh để đuổi không khí ra.', pic: () => SC.stillImg(NL.spec.onion({ seed: 3, w: 1600, h: 1400, bubbles: [[-120, 60, 150], [210, -130, 110], [160, 190, 80], [-300, -200, 95], [40, -330, 60]] }), { obj: 10, px: 300 }, 150) }]
              }
            },
            P.cover('lamen', 'Kéo lamen tới đậy lên mảnh biểu bì: lamen hạ nghiêng từ một cạnh'),
            {
              drag: P.it.xanh, to: [c[0] + 62, c[1] - 72], r: 86, snap: [c[0] + 72, c[1] - 104], say: 'Kéo lọ xanh methylene tới cạnh phải của lamen để nhỏ một giọt', run(next, d) {
                const p = S.P(S.cu + 57, 3); A.drop(api, S.g, p[0], p[1] - 72, p[1] - 3, '#2F62C9', () => { stainDrop = api.el('ellipse', { cx: p[0] + 3, cy: p[1], rx: 15, ry: 6.2, fill: 'rgba(47,98,201,.85)' }, S.top); NL.audio.play('pop'); P.back(d, next); });
              }
            },
            P.tool('giay', [c[0] - 92, c[1] + 4], 'Kéo giấy thấm áp vào cạnh trái của lamen để hút thuốc nhuộm sang', done => {
              const u0 = S.cu - 46, u1 = S.cu + 46, t0 = performance.now();
              flow = api.el('polygon', { points: '', fill: 'rgba(61,111,214,.3)' }, S.lay);
              api.loop((dt, now) => {
                const k = Math.min(1, (now - t0) / 1700), ua = u1 - (u1 - u0) * k;
                flow.setAttribute('points', [[ua, -34], [u1, -34], [u1, 34], [ua, 34]].map(p => S.P(p[0], p[1]).join(',')).join(' '));
                if (stainDrop) stainDrop.setAttribute('rx', 15 * (1 - 0.8 * k));
                if (k >= 1) { NL.audio.play('pop'); if (stainDrop) stainDrop.remove(); api.wait(0.3, done); return false; }
              });
            }, { snap: [c[0] - 104, c[1] + 8], hint: 'Kéo giấy thấm đang sáng tới cạnh trái của lamen' }),
            { wait: { label: 'Nhuộm', total: 180, unit: 'phút', ms: 4200, at: [320, 322], say: 'Chờ 3 phút cho thuốc nhuộm ngấm vào tế bào (đang tua nhanh)', tick(k) { if (film) film.setAttribute('fill', `rgba(${250 - 110 * k | 0},${246 - 70 * k | 0},${232 + 8 * k | 0},.85)`); } } }
          ], () => { env.obs('Tiêu bản biểu bì vảy hành', 'Mảnh biểu bì nằm phẳng dưới lamen, đã nhuộm xanh methylene 3 phút'); env.finish('Tiêu bản biểu bì vảy hành đã làm xong'); });
        }
      },
      {
        n: 'Soi biểu bì vảy hành', short: 'Soi kính', label: 'Phần 2/3 · Soi kính', say: 'Kéo tiêu bản đặt lên bàn kính', hint: 'Kéo tiêu bản đang sáng thả lên bàn kính, giữa hai kẹp',
        custom(api, g, env) {
          const spec = onionSpec(env), tg = onionTarget(spec);
          const T = scopeScene(api, g, env, { spec, objs: [4, 10, 40], startObj: 4, tint: 'rgba(90,135,215,.5)' }), C = T.C, V = T.V;
          K.steps(api, env, [
            T.place(),
            T.focus('Vật kính 4× đang ở vị trí soi. Kéo thanh «Ốc chỉnh thô» tới khi thấy rõ mảnh biểu bì'),
            T.center([-390, 180], 'Có hai vòng tròn viền đen trên mảnh biểu bì. Đưa chúng vào giữa thị trường', 330),
            T.obj(10), T.focus(),
            T.ask({
              q: 'Trong thị trường có vòng tròn viền đen dày, bên trong sáng trơn và không thấy nhân. Đó là gì?', a: 0,
              o: ['Bọt khí bị nhốt dưới lamen', 'Một tế bào hành rất lớn', 'Nhân của một tế bào', 'Một không bào'],
              whys: ['', 'Tế bào hành trong thị trường có hình chữ nhật dài và có nhân. Vòng tròn này tròn đều, viền đen dày, bên trong trống trơn.', 'Nhân nằm bên trong tế bào và nhỏ hơn tế bào nhiều lần. Vòng tròn này lớn hơn cả mấy tế bào gộp lại.', 'Không bào nằm bên trong tế bào, không có viền đen dày. Vòng tròn này đè lên nhiều tế bào.'],
              e: 'Bọt khí có viền đen dày vì ánh sáng bị bẻ lệch mạnh ở mép bọt. Khi soi, cần phân biệt bọt khí với tế bào.'
            }, '🔎 Quan sát', () => env.obs('Vòng tròn viền đen dày', 'Bọt khí dưới lamen, không phải tế bào')),
            T.center([tg.n.x, tg.n.y], 'Đưa vùng tế bào được khoanh vào giữa thị trường để soi kĩ hơn', 78),
            T.obj(40), T.focus(),
            T.label([{ k: 'wall', n: 'Thành tế bào' }, { k: 'nucleus', n: 'Nhân' }, { k: 'cyto', n: 'Tế bào chất' }, { k: 'vacuole', n: 'Không bào' }], {
              tip: { wall: 'Thành tế bào là đường viền bao quanh mỗi tế bào.', nucleus: 'Nhân là khối bầu dục bắt màu xanh đậm nhất.', cyto: 'Tế bào chất là lớp xanh nhạt, lấm tấm hạt, nằm sát thành và quanh nhân.', vacuole: 'Không bào là khoảng rộng, sáng, gần như không bắt màu ở giữa tế bào.' }
            }),
            formStep(api, env, C, {
              title: 'Tế bào vảy hành ở vật kính 40×', head: ['Đặc điểm', 'Em thấy'], rows: [
                ['Hình dạng', { pick: ['Hình tròn', 'Hình chữ nhật dài', 'Không có hình nhất định'], a: 1 }],
                ['Cách xếp', { pick: ['Sít nhau thành dãy', 'Nằm rời nhau', 'Chồng lên nhau lộn xộn'], a: 0 }],
                ['Vị trí của nhân', { pick: ['Chính giữa tế bào', 'Không thấy nhân', 'Sát thành tế bào'], a: 2 }],
                ['Phần rộng nhất', { pick: ['Nhân', 'Không bào', 'Thành tế bào'], a: 1 }]],
              why: r => ['Em nhìn đường viền của một tế bào: nó tròn hay kéo dài, có góc cạnh?', 'Em nhìn chỗ hai tế bào giáp nhau: có khe hở giữa chúng không?', 'Em nhìn nhãn «Nhân» vừa gắn: nó nằm giữa tế bào hay áp vào thành?', 'Em nhìn nhãn «Không bào» vừa gắn: vùng sáng ấy rộng thế nào so với cả tế bào?'][r]
            }, () => env.obs('Tế bào biểu bì vảy hành ở 40×', 'Hình chữ nhật dài · xếp sít nhau thành dãy · nhân sát thành · không bào chiếm gần hết tế bào')),
            {
              run(next) {
                C.show(false); env.say('Từ những gì vừa soi, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                const f = {
                  q: 'Từ tiêu bản vừa soi, phát biểu nào đúng về tế bào biểu bì vảy hành?', a: 0,
                  o: ['Mỗi tế bào có thành bao ngoài, nhân nằm sát thành và một không bào lớn ở giữa', 'Mỗi tế bào có nhân nằm chính giữa và không có thành tế bào', 'Các tế bào hình tròn, nằm rời nhau trong nước'],
                  whys: ['', 'Em xem lại hai nhãn «Thành tế bào» và «Nhân»: tế bào nào cũng có đường viền bao quanh, và nhân áp vào thành chứ không nằm giữa.', 'Trong thị trường, các tế bào hình chữ nhật dài và nằm sít nhau thành dãy, không có khe hở.'],
                  e: 'Không bào lớn chiếm gần hết tế bào nên tế bào chất và nhân nằm sát thành.'
                };
                env.ask(f, '🧠 Kết luận', () => { env.concl(f.o[0]); next(); });
              }
            },
            { run(next) { env.card({ kicker: '🔬 Vì sao phải nhuộm tiêu bản?', text: 'Tế bào biểu bì vảy hành gần như trong suốt: không nhuộm thì rất khó thấy nhân. Xanh methylene làm nhân bắt màu đậm hơn hẳn phần còn lại, nên nhân, tế bào chất và không bào tách bạch nhau.', sub: 'Biểu bì vảy hành không có lục lạp vì củ hành là nơi dự trữ, không quang hợp; vì thế em không thấy hạt màu lục nào trong tế bào.', btn: 'Đã hiểu ➜' }, next); } }
          ], () => env.finish('Em đã soi và gắn nhãn xong tế bào biểu bì vảy hành'));
        }
      },
      {
        n: 'Vẽ lại một tế bào', short: 'Vẽ tế bào', label: 'Phần 3/3 · Vẽ lại', say: 'Kéo nét vẽ khung chữ nhật vào giấy vẽ', hint: 'Kéo nét vẽ đang sáng thả vào tờ giấy vẽ',
        custom(api, g, env) {
          const spec = onionSpec(env), tg = onionTarget(spec);
          env.title(600, 44);
          // ảnh vừa soi (để nhìn mà vẽ)
          let url = ''; try { url = SC.still(spec, { obj: 40, x: tg.n.x, y: tg.n.y, px: 360 }).toDataURL('image/png'); } catch (e) { /* không có ảnh thì vẫn vẽ được */ }
          if (url) api.el('image', { href: url, x: 16, y: 84, width: 270, height: 270 }, g);
          api.text(g, 151, 380, 'Ảnh vừa soi ở vật kính 40×', fs(16.5), '#4A6A8A', 800);
          // giấy vẽ
          const PX = 612, PY = 214, paper = api.g(g, PX, PY);
          api.el('rect', { x: -300, y: -140, width: 600, height: 280, rx: 10, fill: '#FFFEF8', stroke: '#D9D2B8', 'stroke-width': 2.5 }, paper);
          api.text(paper, 0, -112, 'Hình vẽ của em', fs(17), '#8A7A4A', 800);
          const ghost = api.el('rect', { x: -200, y: -62, width: 400, height: 132, rx: 6, fill: 'none', stroke: '#D8D2BE', 'stroke-width': 2, 'stroke-dasharray': '7 6' }, paper);
          const lay = { vac: api.g(paper, 0, 0), cyt: api.g(paper, 0, 0), nuc: api.g(paper, 0, 0), wall: api.g(paper, 0, 0), lab: api.g(paper, 0, 0) };
          api.el('rect', { x: 312, y: 484, width: 600, height: 9, rx: 4, fill: '#C99A6B' }, g);
          api.text(g, 612, 516, 'Các nét vẽ', fs(15.5), '#4A6A8A', 800);
          env.fit([10, 18, 930, 528], 'full');
          const W1 = '#3E5B8C', CY = 'rgba(112,158,214,.6)', VA = '#DCE9F4', NU = '#3A66AE';
          const mk = (x, draw) => { const d = env.item(x, 438, draw, 1.55); d._rest = [x, 438]; return d; };
          const pWall = mk(392, d => { api.el('rect', { x: -44, y: -17, width: 88, height: 34, rx: 3, fill: 'rgba(255,255,255,.01)', stroke: W1, 'stroke-width': 4.5 }, d); });
          const pCyt = mk(548, d => { api.el('rect', { x: -40, y: -14, width: 80, height: 28, rx: 3, fill: 'rgba(255,255,255,.01)', stroke: CY, 'stroke-width': 7 }, d); });
          const pVac = mk(700, d => { api.el('rect', { x: -38, y: -12, width: 76, height: 24, rx: 9, fill: VA, stroke: '#B9CFE2', 'stroke-width': 1.5 }, d); });
          const pNuc = mk(840, d => { api.el('ellipse', { cx: 0, cy: 0, rx: 15, ry: 12.5, fill: NU, stroke: '#284C8C', 'stroke-width': 2 }, d); api.el('circle', { cx: -4, cy: 2, r: 2.6, fill: '#1E3A72' }, d); });
          const put = (d, fn) => (next) => { d.style.display = 'none'; fn(); NL.audio.play('pop'); api.wait(0.35, next); };
          const lead = (x1, y1, x2, y2, no) => { api.el('line', { x1, y1, x2, y2, stroke: '#5B7C99', 'stroke-width': 2 }, lay.lab); api.el('circle', { cx: x1, cy: y1, r: 3.5, fill: '#5B7C99' }, lay.lab); api.el('circle', { cx: x2, cy: y2, r: 14, fill: '#FFF7E0', stroke: '#E0B23A', 'stroke-width': 2.5 }, lay.lab); api.text(lay.lab, x2, y2 + 5.5, String(no), fs(15), '#8A5A00', 800); };
          const NAMES = ['Nhân', 'Thành tế bào', 'Không bào', 'Tế bào chất'];
          K.steps(api, env, [
            { drag: pWall, to: [PX, PY], r: 190, snap: [PX, PY], say: 'Kéo nét vẽ khung chữ nhật vào giấy vẽ', run: (next, d) => put(d, () => { ghost.remove(); api.el('rect', { x: -200, y: -62, width: 400, height: 132, rx: 5, fill: 'none', stroke: W1, 'stroke-width': 6 }, lay.wall); })(next) },
            { drag: pCyt, to: [PX, PY], r: 190, snap: [PX, PY], say: 'Kéo dải viền màu xanh nhạt vào giấy vẽ', run: (next, d) => put(d, () => { api.el('rect', { x: -190, y: -52, width: 380, height: 112, rx: 4, fill: 'none', stroke: CY, 'stroke-width': 13 }, lay.cyt); })(next) },
            { drag: pVac, to: [PX, PY], r: 190, snap: [PX, PY], say: 'Kéo mảng lớn màu rất nhạt vào giấy vẽ', run: (next, d) => put(d, () => { api.el('rect', { x: -182, y: -44, width: 364, height: 96, rx: 12, fill: VA }, lay.vac); })(next) },
            {
              ask: {
                n: 'Vị trí của nhân trong hình vẽ', q: 'Còn hạt tròn màu xanh đậm. Trong tế bào em vừa soi, hạt này nằm ở đâu?', o: [
                  { t: 'Sát thành tế bào, lệch về một bên', ok: true, good: 'Đúng với ảnh vừa soi: khối bầu dục xanh đậm áp vào thành tế bào.' },
                  { t: 'Chính giữa tế bào', bad: 'Em nhìn lại ảnh vừa soi ở bên trái: khối bầu dục xanh đậm không nằm giữa tế bào mà áp vào thành.', sub: 'Vẽ theo đúng điều nhìn thấy, không vẽ theo trí nhớ.' },
                  { t: 'Bên ngoài tế bào', bad: 'Trong ảnh vừa soi, khối bầu dục xanh đậm nằm bên trong đường viền của tế bào.', sub: 'Vẽ theo đúng điều nhìn thấy, không vẽ theo trí nhớ.' }]
              }
            },
            { drag: pNuc, to: [PX, PY], r: 190, snap: [PX + 96, PY - 26], say: 'Kéo hạt tròn màu xanh đậm vào đúng chỗ của nó trên giấy vẽ', run: (next, d) => put(d, () => { api.el('ellipse', { cx: 96, cy: -30, rx: 30, ry: 25, fill: CY }, lay.cyt); api.el('ellipse', { cx: 96, cy: -31, rx: 20, ry: 17, fill: NU, stroke: '#284C8C', 'stroke-width': 2.2 }, lay.nuc); api.el('circle', { cx: 90, cy: -28, r: 3.4, fill: '#1E3A72' }, lay.nuc); })(next) },
            {
              run(next) {
                lead(96, -31, 150, -96, 1); lead(-200, 20, -252, 60, 2); lead(-60, 10, -60, 100, 3); lead(170, 56, 236, 100, 4);
                env.say('Ghi chú thích cho bốn phần được đánh số trong hình vẽ'); env.hint('Chọn tên cho từng số ở bảng bên phải rồi bấm «Kiểm tra»'); env.refit('panel');
                K.form(api, env, {
                  title: 'Chú thích hình vẽ', head: ['Số', 'Tên phần'], rows: [['1', { pick: NAMES, a: 0 }], ['2', { pick: NAMES, a: 1 }], ['3', { pick: NAMES, a: 2 }], ['4', { pick: NAMES, a: 3 }]],
                  why: r => ['Số 1 chỉ vào khối bầu dục xanh đậm áp sát thành.', 'Số 2 chỉ vào đường viền ngoài cùng bao quanh tế bào.', 'Số 3 chỉ vào khoảng rộng, sáng ở giữa tế bào.', 'Số 4 chỉ vào lớp xanh nhạt nằm sát phía trong đường viền.'][r]
                }, (vals, card) => api.wait(0.9, () => { card.remove(); env.obs('Hình vẽ một tế bào', 'Ghép đủ bốn phần và chú thích đúng: nhân, thành tế bào, không bào, tế bào chất'); env.concl('Tế bào biểu bì vảy hành gồm thành tế bào, tế bào chất, nhân và không bào'); next(); }));
              }
            }
          ], () => env.finish('Em đã vẽ và chú thích xong một tế bào biểu bì vảy hành'));
        }
      }
    ]
  });

  // =====================================================================================================
  // TB14 · QUAN SÁT TẾ BÀO NIÊM MẠC MIỆNG
  // Nguồn: phiếu thực hành «Examination of animal and plant cells using a light microscope» của WJEC/Eduqas (giọt xanh methylene 0,1% trên lam; cọ nhẹ tăm bông
  //   vào mặt trong má; quệt đầu tăm vào giọt thuốc nhuộm; bỏ tăm vào cốc dung dịch sát khuẩn; hạ lamen bằng kim mũi mác; soi 10× rồi 40×; thấy màng tế bào,
  //   tế bào chất, nhân; bảng rủi ro: tế bào má có nguy cơ rất nhỏ lây virus nên chỉ cầm mẫu của chính mình, tăm bông và lam đã dùng bỏ vào dung dịch sát khuẩn).
  //   Thẻ kịch bản cho phết mẫu vào giọt nước rồi mới nhỏ xanh methylene; phiếu WJEC nhỏ thẳng thuốc nhuộm. Bài dựng theo thẻ, còn việc bỏ tăm bông vào cốc
  //   sát khuẩn thì làm ngay sau khi phết mẫu như phiếu WJEC.
  // Cỡ tế bào và nhân trong hình vẽ: Donald và cs. (2013), xem js/lab-spec.js (cheek).
  // =====================================================================================================
  const cheekSpec = env => (env.store.cheek = env.store.cheek || NL.spec.cheek({ seed: 21 }));
  const cheekTarget = spec => spec.near({ S: { x: 150, y: -90 } });
  function faceArt(api, g, x, y) {
    const f = api.g(g, x, y);
    api.el('path', { d: 'M-74 96 Q-86 150 -128 160 L128 160 Q86 150 74 96 Z', fill: '#7FB7E6', stroke: '#5B93C4', 'stroke-width': 2.5 }, f);
    api.el('circle', { cx: 0, cy: 0, r: 100, fill: '#F6D2B0', stroke: '#C9966B', 'stroke-width': 2.5 }, f);
    api.el('path', { d: 'M-100 -6 Q-106 -110 0 -110 Q106 -110 100 -6 Q72 -66 0 -70 Q-72 -66 -100 -6 Z', fill: '#3B2A20' }, f);
    [-36, 36].forEach(ex => { api.el('ellipse', { cx: ex, cy: -20, rx: 8.5, ry: 10.5, fill: '#2B2B2B' }, f); api.el('circle', { cx: ex + 2.6, cy: -23, r: 2.8, fill: '#fff' }, f); });
    api.el('ellipse', { cx: 0, cy: 46, rx: 50, ry: 34, fill: '#8E2F3A', stroke: '#D0606A', 'stroke-width': 6 }, f);
    api.el('path', { d: 'M-30 66 Q0 42 30 66 Q0 84 -30 66 Z', fill: '#E57F8B' }, f);
    api.el('path', { d: 'M20 22 Q47 28 47 48 Q41 64 22 68 Q34 48 20 22 Z', fill: '#F5B3B9', stroke: '#E08891', 'stroke-width': 1.2 }, f);
    api.el('rect', { x: -28, y: 14, width: 56, height: 9, rx: 3.5, fill: '#fff' }, f);
    return f;
  }
  function beakerArt(api, g, x, y, name) {
    const b = api.g(g, x, y);
    api.el('path', { d: 'M-40 -52 L-40 34 Q-40 46 -28 46 L28 46 Q40 46 40 34 L40 -52', fill: 'rgba(228,246,238,.6)', stroke: '#7FA6C4', 'stroke-width': 3.2, 'stroke-linejoin': 'round' }, b);
    api.el('path', { d: 'M-36.5 -8 L36.5 -8 L36.5 34 Q36.5 42.5 28 42.5 L-28 42.5 Q-36.5 42.5 -36.5 34 Z', fill: 'rgba(110,200,165,.5)' }, b);
    api.el('line', { x1: -40, y1: -52, x2: -47, y2: -57, stroke: '#7FA6C4', 'stroke-width': 3.2, 'stroke-linecap': 'round' }, b);
    b._in = api.g(b, 0, 0);
    const lf = fs(17.5); String(name).split('|').forEach((ln, k) => api.text(b, 0, 70 + k * (lf + 2), ln, lf, INK, 800));
    return b;
  }
  D({
    id: 'TB14', code: 'TB 1.4', name: 'Quan sát tế bào niêm mạc miệng', short: 'Tế bào niêm mạc miệng', icon: '👄', grade: 'Sinh học 10 · Tế bào nhân thực (tế bào động vật)',
    hook: 'Mỗi ngày mặt trong má của em bong ra rất nhiều tế bào. Chỉ cần cọ nhẹ một chiếc tăm bông là đã có đủ tế bào của chính mình để soi dưới kính hiển vi.',
    goal: 'Em lấy mẫu tế bào niêm mạc miệng đúng cách và an toàn, làm tiêu bản nhuộm xanh methylene, soi ở vật kính 10× rồi 40×, gắn nhãn ba phần của tế bào và so sánh với tế bào biểu bì vảy hành.',
    predict: { q: 'So với tế bào biểu bì vảy hành, tế bào niêm mạc miệng của người khác ở điểm nào dễ thấy nhất dưới kính hiển vi?', o: ['Không có thành tế bào nên hình dạng không đều', 'Không có nhân', 'Có thêm lục lạp màu lục'], a: 0 },
    truth: 'tế bào niêm mạc miệng không có thành tế bào, mép lượn không đều; nhân nhỏ nằm gần giữa và không có không bào lớn.',
    param: 'Tế bào niêm mạc miệng lấy bằng tăm bông · xanh methylene · kính hiển vi quang học, vật kính 4×, 10×, 40×',
    conclusion: 'Tế bào niêm mạc miệng là tế bào động vật: chỉ có màng tế bào bao ngoài, không có thành tế bào, nên hình dạng không đều. Nhân nhỏ nằm gần giữa tế bào, tế bào chất bắt màu xanh nhạt, không có không bào lớn. Tế bào biểu bì vảy hành thì có thành tế bào, hình chữ nhật dài, nhân nằm sát thành và có một không bào lớn.',
    note: 'Mẫu trong thị trường là hình vẽ. Cỡ tế bào (52–78 µm) và cỡ nhân (9–11 µm) lấy theo số đo trung bình của Donald và cs. (2013) trên tế bào niêm mạc má của 400 người. Cách lấy mẫu và các quy tắc an toàn theo phiếu thực hành của WJEC/Eduqas.',
    tests: [
      {
        n: 'Lấy mẫu và làm tiêu bản', short: 'Làm tiêu bản', label: 'Phần 1/3 · Tiêu bản', say: 'Em chọn dụng cụ lấy mẫu', hint: 'Chọn một cách làm ở bảng bên phải',
        custom(api, g, env) {
          cheekSpec(env);
          const face = faceArt(api, g, 190, 196), ring = api.el('circle', { cx: 34, cy: 46, r: 19, fill: 'none', stroke: '#FFD54A', 'stroke-width': 3.2, 'stroke-dasharray': '6 4' }, face);
          face._extra = ' scale(.86)'; api.place(face);
          api.text(g, 190, 352, 'Em (há miệng)', fs(17), '#4A6A8A', 800);
          api.el('rect', { x: 683, y: 445, width: 254, height: 9, rx: 4, fill: '#C99A6B' }, g);
          const bk = beakerArt(api, g, 810, 397, 'Cốc dung dịch|sát khuẩn'); bk._extra = ' scale(1.02)'; api.place(bk);
          const P = prepScene(api, g, env, { shelf: [{ id: 'tam', kind: 'swab', n: 'Tăm bông|mới' }, { id: 'nuoc', kind: 'bottle', n: 'Nước cất' }, { id: 'xanh', kind: 'bottle', n: 'Xanh|methylene', c: '#3D6FD6' }, { id: 'lamen', kind: 'cover', n: 'Lamen' }] });
          const S = P.S, c = P.c, tam = P.it.tam, CH = [190 + 34 * 0.86, 196 + 46 * 0.86];
          K.steps(api, env, [
            { ask: {
          n: 'Dụng cụ lấy mẫu', q: 'Em sắp lấy tế bào ở mặt trong má của chính mình. Em dùng gì để lấy mẫu?', o: [
            { t: 'Tăm bông mới, còn trong bao kín', ok: true, good: 'Tăm bông mới thì sạch, đầu bông mềm nên không làm xước niêm mạc. Mỗi người chỉ lấy mẫu của chính mình bằng tăm bông của riêng mình.' },
            { t: 'Tăm bông bạn bên cạnh vừa dùng xong', title: 'Dừng lại: nguy cơ lây bệnh', bad: 'Tăm bông đã dùng dính nước bọt của bạn. Mầm bệnh, kể cả virus, có thể đi theo nước bọt từ người này sang người khác.', sub: 'Không bao giờ dùng chung dụng cụ lấy mẫu. Mỗi người một tăm bông mới.' },
            { t: 'Đầu nhọn của kim mũi mác', bad: 'Đầu kim nhọn dễ làm xước niêm mạc miệng. Lấy tế bào niêm mạc chỉ cần cọ nhẹ bằng một vật mềm và sạch.', sub: 'Dùng tăm bông mới.' }]
        } },
            P.drop('nuoc', 'rgba(150,210,245,.5)', 'Kéo lọ nước cất tới lam kính để nhỏ một giọt nước', { dropColor: 'rgba(120,190,240,.9)', rx: 40 }),
            {
              drag: tam, to: CH, r: 78, snap: [CH[0] - 22, CH[1] + 20], say: 'Kéo tăm bông tới vòng tròn ở mặt trong má và cọ nhẹ', hint: 'Kéo tăm bông đang sáng tới vòng tròn nét đứt trong miệng', run(next, d) {
                const t0 = performance.now(), hx = d._hx, hy = d._hy, F = env.F;
                api.loop((dt, now) => { const k = (now - t0) / 1300; api.place(d, F.X(hx + Math.sin(k * 22) * 7), F.Y(hy + Math.cos(k * 22) * 4)); if (k >= 1) { api.place(d, F.X(hx), F.Y(hy)); ring.remove(); NL.audio.play('pop'); api.wait(0.25, next); return false; } });
              }
            },
            {
              drag: tam, to: c, r: 84, snap: [c[0] - 26, c[1] + 22], say: 'Kéo tăm bông tới giọt nước trên lam kính và phết đầu bông vào giọt nước', hint: 'Kéo tăm bông thả vào giọt nước trên lam kính', run(next) {
                const p = S.P(S.cu, 0);
                for (let i = 0; i < 16; i++) api.el('ellipse', { cx: p[0] - 26 + (i * 37 % 52), cy: p[1] - 8 + (i * 23 % 16), rx: 2.6, ry: 1.5, fill: 'rgba(120,140,170,.55)' }, S.lay);
                NL.audio.play('pop'); api.wait(0.5, next);
              }
            },
            {
              drag: tam, to: [810, 380], r: 84, snap: [806, 340], say: 'Kéo tăm bông đã dùng bỏ vào cốc dung dịch sát khuẩn', hint: 'Kéo tăm bông thả vào cốc dung dịch sát khuẩn', run(next, d) {
                d.style.display = 'none'; api.el('line', { x1: -14, y1: 34, x2: 20, y2: -66, stroke: '#E9DCC0', 'stroke-width': 5, 'stroke-linecap': 'round' }, bk._in); api.el('ellipse', { cx: -15, cy: 35, rx: 7, ry: 9, fill: '#FFFFFF', stroke: '#C9D3DC', 'stroke-width': 1.6 }, bk._in);
                NL.audio.play('drop'); api.wait(0.4, next);
              }
            },
            P.drop('xanh', 'rgba(61,111,214,.55)', 'Kéo lọ xanh methylene tới lam kính để nhỏ một giọt lên chỗ vừa phết', { dropColor: '#2F62C9', rx: 42 }),
            P.cover('lamen', 'Kéo lamen tới đậy lên giọt mẫu: lamen hạ nghiêng từ một cạnh')
          ], () => { env.obs('Tiêu bản tế bào niêm mạc miệng', 'Lấy mẫu bằng tăm bông mới · nhuộm xanh methylene · tăm bông đã dùng bỏ vào cốc sát khuẩn'); env.finish('Tiêu bản tế bào niêm mạc miệng đã làm xong'); });
        }
      },
      {
        n: 'Soi tế bào niêm mạc miệng', short: 'Soi kính', label: 'Phần 2/3 · Soi kính', say: 'Kéo tiêu bản đặt lên bàn kính', hint: 'Kéo tiêu bản đang sáng thả lên bàn kính, giữa hai kẹp',
        custom(api, g, env) {
          const spec = cheekSpec(env), tg = cheekTarget(spec);
          const T = scopeScene(api, g, env, { spec, objs: [4, 10, 40], startObj: 4, tint: 'rgba(90,135,215,.5)' }), C = T.C;
          K.steps(api, env, [
            T.place(),
            T.focus('Vật kính 4× đang ở vị trí soi. Kéo thanh «Ốc chỉnh thô» tới khi thấy rõ các chấm nhỏ màu xanh'),
            T.obj(10), T.focus(),
            T.ask({
              q: 'Ở vật kính 10×, các tế bào niêm mạc miệng nằm thế nào trên tiêu bản?', a: 0,
              o: ['Rời nhau, có chỗ vài tế bào chồng lên nhau', 'Sít nhau thành dãy như gạch xây', 'Nối đầu nhau thành sợi dài'],
              whys: ['', 'Xếp sít thành dãy là kiểu của biểu bì vảy hành. Ở đây giữa các tế bào có nhiều khoảng trống.', 'Trong thị trường không có sợi nào: mỗi tế bào là một mảng riêng, mép lượn.'],
              e: 'Tế bào niêm mạc miệng đã bong ra khỏi mô nên nằm rời nhau trong giọt nước.'
            }, '🔎 Quan sát', () => env.obs('Cách nằm của tế bào ở 10×', 'Rời nhau, có chỗ chồng lên nhau')),
            T.center([tg.x, tg.y], 'Đưa tế bào được khoanh vào giữa thị trường để soi kĩ hơn', 70),
            T.obj(40), T.focus(),
            T.label([{ k: 'membrane', n: 'Màng tế bào' }, { k: 'nucleus', n: 'Nhân' }, { k: 'cyto', n: 'Tế bào chất' }], {
              tip: { membrane: 'Màng tế bào là đường viền mảnh ở mép ngoài của tế bào.', nucleus: 'Nhân là hạt bầu dục nhỏ bắt màu xanh đậm nhất.', cyto: 'Tế bào chất là vùng xanh nhạt nằm giữa nhân và mép tế bào.' }
            }),
            formStep(api, env, C, {
              title: 'Tế bào niêm mạc miệng ở vật kính 40×', head: ['Đặc điểm', 'Em thấy'], rows: [
                ['Hình dạng', { pick: ['Chữ nhật dài', 'Không đều, mép lượn', 'Tròn như quả bóng'], a: 1 }],
                ['Vị trí của nhân', { pick: ['Gần giữa tế bào', 'Sát mép tế bào', 'Không thấy nhân'], a: 0 }],
                ['Bao ngoài cùng', { pick: ['Đường viền dày, thẳng', 'Đường viền mảnh, lượn'], a: 1 }]],
              why: r => ['Em nhìn mép của tế bào vừa gắn nhãn: nó thẳng, có góc cạnh hay lượn cong?', 'Em nhìn nhãn «Nhân» vừa gắn: hạt xanh đậm nằm ở đâu so với mép tế bào?', 'Em nhìn nhãn «Màng tế bào»: đường viền ngoài cùng dày và thẳng, hay mảnh và lượn?'][r]
            }, () => env.obs('Tế bào niêm mạc miệng ở 40×', 'Hình không đều, mép lượn · nhân nhỏ gần giữa · chỉ có đường viền mảnh bao ngoài')),
            {
              ask: {
                n: 'Lam kính đã dùng', q: 'Em đã soi xong. Lam kính có mẫu tế bào của em thì để ở đâu?', o: [
                  { t: 'Bỏ vào cốc dung dịch sát khuẩn', ok: true, good: 'Lam kính và tăm bông đã chạm vào nước bọt đều phải bỏ vào dung dịch sát khuẩn trước khi rửa hay bỏ đi.' },
                  { t: 'Để lại trên bàn kính cho bạn sau soi tiếp', bad: 'Lam kính dính nước bọt của em. Bạn khác chạm vào có thể bị lây bệnh, vì mỗi người chỉ được cầm mẫu của chính mình.', sub: 'Bỏ lam kính đã dùng vào cốc dung dịch sát khuẩn.' },
                  { t: 'Lau khô bằng khăn giấy rồi cất vào hộp lam sạch', bad: 'Lau khô không diệt được mầm bệnh có thể có trong nước bọt, lại làm bẩn cả hộp lam sạch.', sub: 'Bỏ lam kính đã dùng vào cốc dung dịch sát khuẩn.' }]
              }
            }
          ], () => env.finish('Em đã soi và gắn nhãn xong tế bào niêm mạc miệng'));
        }
      },
      {
        n: 'So sánh với tế bào biểu bì vảy hành', short: 'So sánh', label: 'Phần 3/3 · So sánh', say: 'So hai ảnh rồi điền bảng so sánh ở khung bên phải', hint: 'Chọn từng ô trong bảng rồi bấm «Kiểm tra»',
        custom(api, g, env) {
          const spec = cheekSpec(env), tg = cheekTarget(spec), on = NL.spec.onion({ seed: 7 }), ot = onionTarget(on);
          env.title(292, 46);
          const img = (sp, o, x, cap1, cap2) => {
            let url = ''; try { url = SC.still(sp, o).toDataURL('image/png'); } catch (e) { /* thiếu ảnh thì vẫn so sánh bằng trí nhớ được */ }
            if (url) api.el('image', { href: url, x: x - 136, y: 80, width: 272, height: 272 }, g);
            api.text(g, x, 382, cap1, fs(17), INK, 800); api.text(g, x, 407, cap2, fs(14.5), '#4A6A8A', 800);
          };
          img(on, { obj: 40, x: ot.n.x, y: ot.n.y, px: 380 }, 148, 'Biểu bì vảy hành', 'bài TB 1\u20243 · vật kính 40×');
          img(spec, { obj: 40, x: tg.x, y: tg.y, px: 380 }, 436, 'Niêm mạc miệng', 'vừa soi · vật kính 40×');
          env.fit([6, 22, 578, 424], 'panel');
          const YN = ['Có', 'Không'], SH = ['Chữ nhật dài', 'Không đều'], PO = ['Sát thành', 'Gần giữa'];
          api.wait(0.05, () => env.refit('panel', true));   // bảng so sánh rộng hơn bảng thường: căn lại cảnh theo bề rộng thật của bảng
          K.form(api, env, {
            title: 'So sánh hai loại tế bào', head: ['Đặc điểm', 'Vảy hành', 'Niêm mạc miệng'], rows: [
              ['Thành tế bào', { pick: YN, a: 0 }, { pick: YN, a: 1 }], ['Hình dạng', { pick: SH, a: 0 }, { pick: SH, a: 1 }],
              ['Vị trí của nhân', { pick: PO, a: 0 }, { pick: PO, a: 1 }], ['Không bào lớn', { pick: YN, a: 0 }, { pick: YN, a: 1 }]],
            why: (r, k) => (k === 1 ? ['Em nhìn ảnh vảy hành: quanh mỗi tế bào có đường viền dày, thẳng không?', 'Em nhìn đường viền của một tế bào vảy hành.', 'Em tìm hạt xanh đậm trong tế bào vảy hành: nó nằm giữa hay áp vào thành?', 'Em nhìn khoảng sáng rộng ở giữa mỗi tế bào vảy hành.'] : ['Em nhìn ảnh niêm mạc miệng: mép tế bào là một đường mảnh, lượn; không có lớp viền dày bao ngoài.', 'Em nhìn mép của một tế bào niêm mạc miệng.', 'Em tìm hạt xanh đậm trong tế bào niêm mạc miệng.', 'Trong tế bào niêm mạc miệng, màu xanh nhạt trải khắp tế bào; không có khoảng sáng rộng nào.'])[r]
          }, (vals, card) => api.wait(0.9, () => {
            card.remove(); env.obs('So sánh', 'Vảy hành: có thành, chữ nhật dài, nhân sát thành, có không bào lớn · Niêm mạc miệng: không có thành, hình không đều, nhân gần giữa, không có không bào lớn');
            env.say('Từ bảng so sánh, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
            const f = {
              q: 'Vì sao tế bào niêm mạc miệng có hình không đều, còn tế bào biểu bì vảy hành đều có hình chữ nhật?', a: 0,
              o: ['Vì tế bào niêm mạc miệng không có thành tế bào, còn tế bào vảy hành có', 'Vì tế bào niêm mạc miệng không có nhân, còn tế bào vảy hành có', 'Vì tế bào niêm mạc miệng nhuộm xanh methylene, còn tế bào vảy hành thì không'],
              whys: ['', 'Cả hai loại tế bào đều có nhân: em đã gắn nhãn «Nhân» ở cả hai bài.', 'Cả hai tiêu bản đều nhuộm xanh methylene, nên thuốc nhuộm không phải là lí do.'],
              e: 'Thành tế bào cứng giữ cho tế bào thực vật một hình dạng cố định. Tế bào động vật chỉ có màng mềm bao ngoài.'
            };
            env.ask(f, '🧠 Kết luận', () => {
              env.concl(f.o[0]);
              env.card({ kicker: '🔬 Tế bào thực vật và tế bào động vật', text: 'Cả hai đều là tế bào nhân thực: có màng tế bào, tế bào chất và nhân. Tế bào thực vật có thêm thành tế bào bao ngoài màng và một không bào lớn; tế bào niêm mạc miệng không có hai phần này.', sub: 'Vì không bào lớn chiếm gần hết tế bào vảy hành nên nhân bị ép sát thành; ở tế bào niêm mạc miệng, nhân nằm gần giữa.', btn: 'Đã hiểu ➜' }, () => env.finish('Em đã so sánh xong hai loại tế bào'));
            });
          }));
        }
      }
    ]
  });

  // =====================================================================================================
  // TB15 · ĐO KÍCH THƯỚC TẾ BÀO
  // Nguồn: tài liệu «Improving microscopy skills» của Eduqas (thước vật kính là một vạch dài 1 mm chia 100 khoảng, mỗi khoảng 0,01 mm = 10 µm; thước thị kính có
  //   100 vạch; đặt hai vạch số 0 trùng nhau, hai thước song song, rồi tìm chỗ hai thước trùng vạch lần nữa; thước thị kính phải hiệu chuẩn riêng cho từng vật kính;
  //   ví dụ của tài liệu: vật kính ×4, 27 vạch thị kính = 100 khoảng → 37,0 µm; vật kính ×40, 80 vạch = 20 khoảng; kích thước thật = số vạch × số micromet một vạch).
  // Kính ảo của Nhà Láp: thước thị kính 8 mm chia 100 vạch → 10×: 5 vạch thị kính trùng 4 khoảng (8 µm mỗi vạch); 40×: 5 vạch trùng 1 khoảng (2 µm mỗi vạch).
  //   Đây là thông số của kính mô phỏng (số tính), không phải số của tài liệu.
  // Tế bào vảy hành để đo: hình vẽ, chiều dài là bội số của 8 µm (xem js/lab-spec.js, onion với step = 8).
  // =====================================================================================================
  const microSlide = (api, d) => {
    const e = (tag, at) => api.el(tag, at, d), k = 1.3;
    e('polygon', { points: [[-58, 15], [50, 15], [62, -15], [-46, -15]].map(p => p.map(v => v * k).join(',')).join(' '), fill: 'rgba(222,240,252,.92)', stroke: '#7FA6C4', 'stroke-width': 2.2, 'stroke-linejoin': 'round' });
    e('ellipse', { cx: 6 * k, cy: 0, rx: 12 * k, ry: 7 * k, fill: 'none', stroke: '#2A2F33', 'stroke-width': 1.6 });
    e('line', { x1: 0, y1: 0, x2: 12 * k, y2: 0, stroke: '#15191D', 'stroke-width': 2.2 });
    K.art.cap(api, d, 'Thước vật kính', 40);
  };
  const TB15_CAL = (api, env, M, ob, um, pre) => {
    const V = M.V;
    return {
      run(next) {
        env.say(`Tìm một cặp vạch trùng nhau của hai thước, càng xa vạch 0 càng tốt, rồi điền bảng`); env.hint('Vạch của thước thị kính ở phía trên, vạch của thước vật kính ở phía dưới; tìm chỗ hai vạch thẳng hàng');
        K.form(api, env, {
          title: `Hiệu chuẩn ở vật kính ${ob}×`, head: ['Số vạch thị kính', 'trùng số khoảng vật kính', 'µm mỗi vạch thị kính'],
          rows: [[{ num: 50, any: true, w: 54 }, { num: 50 * um / 10, any: true, w: 54 }, { num: um, any: true, w: 54 }]],
          note: 'Thước vật kính: 1 mm chia 100 khoảng, mỗi khoảng 10 µm. Cách tính: số khoảng × 10 µm ÷ số vạch thị kính.',
          check(get) {
            const ne = get(0, 0), ns = get(0, 1), v = get(0, 2);
            if (ne !== Math.round(ne) || ne < 5 || ne > 100) return { cells: [[0, 0]], msg: 'Số vạch thước thị kính là một số nguyên từ 5 đến 100: em đọc số ghi phía trên thước.' };
            if (ns !== Math.round(ns) || ns < 1 || ns > 100) return { cells: [[0, 1]], msg: 'Số khoảng thước vật kính là một số nguyên: em đọc số ghi phía dưới thước rồi đếm thêm các vạch nhỏ.' };
            if (Math.abs(ns * 10 - ne * um) > 1e-6) return { cells: [[0, 0], [0, 1]], msg: `Vạch ${ne} của thước thị kính chưa thẳng hàng với vạch ${ns} của thước vật kính. Em tìm chỗ hai vạch nối liền thành một đường thẳng.` };
            if (Math.abs(v - ns * 10 / ne) > 0.051) return { cells: [[0, 2]], msg: `Em lấy ${ns} khoảng × 10 µm rồi chia cho ${ne} vạch.` };
            return null;
          }
        }, (vals, card) => api.wait(0.9, () => { card.remove(); env.store['cal' + ob] = um; env.obs(`Hiệu chuẩn ở vật kính ${ob}×`, `${vals[0][0]} vạch thị kính trùng ${vals[0][1]} khoảng thước vật kính → một vạch thị kính ứng với ${vn(um)} µm`); if (pre) pre(); next(); }));
      }
    };
  };
  D({
    id: 'TB15', code: 'TB 1.5', name: 'Đo kích thước tế bào', icon: '📏', grade: 'Sinh học 10 · Kĩ năng đo kích thước tế bào bằng kính hiển vi',
    hook: 'Qua kính hiển vi, tế bào trông «to», nhưng to bao nhiêu micromet? Không đặt được thước kẻ lên tế bào, nên người ta dùng một chiếc thước nằm ngay trong thị kính.',
    goal: 'Em lắp thước thị kính và thước vật kính, hiệu chuẩn thước thị kính ở vật kính 10× rồi 40×, sau đó đo chiều dài 5 tế bào biểu bì vảy hành và tính trung bình.',
    predict: { q: 'Một vạch của thước thị kính ứng với một đoạn dài bao nhiêu trên mẫu. Khi đổi từ vật kính 10× sang vật kính 40×, đoạn ấy thay đổi thế nào?', o: ['Ngắn đi', 'Giữ nguyên, vì thước thị kính vẫn là thước cũ', 'Dài ra'], a: 0 },
    truth: 'đoạn ấy ngắn đi: ở kính trong bài, một vạch ứng với 8 µm ở vật kính 10× và chỉ còn 2 µm ở vật kính 40×.',
    param: 'Thước thị kính 100 vạch · thước vật kính 1 mm chia 100 khoảng (mỗi khoảng 10 µm) · tiêu bản biểu bì vảy hành',
    conclusion: 'Thước thị kính chỉ cho số vạch. Muốn đổi ra micromet phải hiệu chuẩn nó với thước vật kính, và phải hiệu chuẩn riêng cho từng vật kính. Kích thước thật = số vạch đo được × số micromet của một vạch ở vật kính đang dùng.',
    note: 'Kính trong bài là kính mô phỏng: thước thị kính của nó dài 8 mm chia 100 vạch, nên một vạch ứng với 8 µm ở vật kính 10× và 2 µm ở vật kính 40× (số tính). Kính thật cho con số khác và phải tự hiệu chuẩn. Thước vật kính 1 mm chia 100 khoảng và cách hiệu chuẩn theo tài liệu «Improving microscopy skills» của Eduqas. Tế bào vảy hành là hình vẽ; chiều dài từng tế bào là số minh hoạ.',
    resultChart: st => (st.lens && st.lens.length ? { labels: st.lens.map((_, i) => 'Tế bào ' + (i + 1)).concat(['Trung bình']), series: [{ name: 'Chiều dài (µm)', color: '#5BB4EA', values: st.lens.concat([Math.round(st.lens.reduce((a, b) => a + b, 0) / st.lens.length)]) }], yLabel: 'Chiều dài tế bào (µm)', legend: false, max: 500 } : null),
    tests: [
      {
        n: 'Lắp hai thước', short: 'Lắp thước', label: 'Phần 1/4 · Lắp thước', say: 'Kéo thước thị kính lắp vào thị kính', hint: 'Kéo chiếc đĩa có vạch chia đang sáng tới thị kính (đầu trên của kính hiển vi)',
        custom(api, g, env) {
          const spec = NL.spec.micrometer();
          const T = scopeScene(api, g, env, { spec, objs: [4, 10, 40], startObj: 4, slideDraw: microSlide }), C = T.C, V = T.V;
          V.set({ x: 620, y: -430 });
          const disc = env.item(256, 64, d => {
            api.el('circle', { cx: 0, cy: 0, r: 24, fill: 'rgba(225,240,250,.9)', stroke: '#7FA6C4', 'stroke-width': 2.5 }, d);
            api.el('line', { x1: -15, y1: 2, x2: 15, y2: 2, stroke: '#15191D', 'stroke-width': 1.4 }, d);
            for (let i = 0; i <= 10; i++) api.el('line', { x1: -15 + i * 3, y1: 2, x2: -15 + i * 3, y2: i % 5 === 0 ? -6 : -2.5, stroke: '#15191D', 'stroke-width': 1 }, d);
            K.art.cap(api, d, 'Thước thị kính', 42);
          }, 1.05);
          K.steps(api, env, [
            { drag: disc, to: [62, 163], r: 80, snap: [62, 150], say: 'Kéo thước thị kính lắp vào thị kính', run(next, d) { d.style.display = 'none'; V.set({ grat: true }); NL.audio.play('drop'); C.note('Thước thị kính đã nằm trong thị kính'); api.wait(0.5, next); } },
            T.place('Kéo thước vật kính đặt lên bàn kính, giữa hai kẹp giữ lam'),
            T.focus('Vật kính 4× đang ở vị trí soi. Kéo thanh «Ốc chỉnh thô» tới khi thấy rõ vòng tròn khắc trên thước vật kính'),
            T.center([0, 0], 'Thước vật kính là vạch đen nhỏ nằm trong vòng tròn. Đưa nó vào giữa thị trường', 300),
            T.obj(10), T.focus(),
            {
              run(next) {
                let acc = 0; env.say('Giữ nút ▶ để đẩy lam kính sang phải và nhìn xem thước nào chạy'); env.hint('Bấm hoặc giữ nút ▶ ở dòng «Đẩy lam»');
                C.enable({ pad: true }); C.glow('pad'); C.note('Đẩy lam kính sang phải (nút ▶)');
                C.onPush = (dir, s) => { if (dir !== 'r') { env.toast('Em bấm nút ▶ để đẩy lam sang phải nhé'); return; } acc += s; if (acc >= V.fov() * 0.13) { C.onPush = null; C.enable({ pad: false }); C.glow(null); env.auto(null); api.wait(0.4, next); } };
                env.auto(() => { C.press('r'); return 'push'; });
              }
            },
            T.ask({
              q: 'Em vừa đẩy lam kính. Trong thị trường, thước nào đã chạy?', a: 0,
              o: ['Thước vật kính, vì nó nằm trên lam kính', 'Thước thị kính, vì nó nằm trong thị kính', 'Cả hai thước cùng chạy'],
              whys: ['', 'Thước thị kính nằm trong thị kính, không nằm trên lam, nên đẩy lam thì nó vẫn đứng yên giữa thị trường.', 'Em nhìn lại: thước có số ghi phía trên vẫn nằm giữa thị trường, chỉ thước có số ghi phía dưới là lệch đi.'],
              e: 'Thước thị kính luôn đứng yên giữa thị trường; thước vật kính nằm trên lam nên chạy theo lam.'
            }, '🔎 Quan sát', () => env.obs('Đẩy lam kính', 'Thước vật kính chạy theo lam · thước thị kính đứng yên')),
            { run(next) { env.card({ kicker: '📏 Hai chiếc thước, hai việc khác nhau', text: 'Thước thị kính nằm trong thị kính: nó luôn đứng yên và to như nhau ở mọi vật kính, nhưng chỉ có vạch chứ chưa có đơn vị. Thước vật kính nằm trên lam: vạch của nó dài đúng 1 mm, chia 100 khoảng, mỗi khoảng 10 µm.', sub: 'Đem hai thước so với nhau để biết một vạch thị kính ứng với bao nhiêu micromet: việc đó gọi là hiệu chuẩn.', btn: 'Đã hiểu ➜' }, next); } }
          ], () => env.finish('Hai thước đã lắp xong'));
        }
      },
      {
        n: 'Hiệu chuẩn ở vật kính 10×', short: 'Hiệu chuẩn 10×', label: 'Phần 2/4 · Vật kính 10×', say: 'Kéo trong khung cho vạch 0 của hai thước trùng nhau', hint: 'Kéo ngay trong khung phóng to: thước vật kính (số ghi phía dưới) đi theo ngón tay',
        custom(api, g, env) {
          const M = measureScene(api, g, env, { spec: NL.spec.micrometer(), obj: 10, x: 500 + (7.6 - 50) * 8, y: 15, mode: 'full' });
          K.steps(api, env, [
            { run(next) { env.card({ kicker: '🔍 Vì sao có hai khung?', text: 'Trên màn hình, thị trường tròn quá nhỏ để đọc 100 vạch. Vì thế web phóng to dải giữa của thị trường và cắt làm hai khung: khung trên là đoạn thước thị kính từ vạch 0 đến vạch 50, khung dưới là đoạn từ vạch 50 đến vạch 100.', sub: 'Số ghi phía trên đường ngang là của thước thị kính. Số ghi phía dưới là của thước vật kính (đếm theo khoảng, mỗi khoảng 10 µm). Kính đang ở vật kính 10× và đã chỉnh nét sẵn.', btn: 'Đã hiểu ➜' }, next); } },
            M.align(500, 0, 'Kéo trong khung cho vạch 0 của thước vật kính (dưới) trùng vạch 0 của thước thị kính (trên)'),
            TB15_CAL(api, env, M, 10, 8)
          ], () => { env.concl('Ở vật kính 10×, một vạch thước thị kính ứng với 8 µm'); env.finish('Đã hiệu chuẩn xong ở vật kính 10×'); });
        }
      },
      {
        n: 'Hiệu chuẩn lại ở vật kính 40×', short: 'Hiệu chuẩn 40×', label: 'Phần 3/4 · Vật kính 40×', say: 'Em quyết định có hiệu chuẩn lại hay không', hint: 'Chọn một cách làm ở bảng bên phải',
        custom(api, g, env) {
          const M = measureScene(api, g, env, { spec: NL.spec.micrometer(), obj: 10, x: 100, y: 0 }), V = M.V;
          const C = SC.controls(api, V, { objs: [10, 40], rows: [] }); C.enable({ obj: false }); C.note('Kính đang ở vật kính 10×');
          K.steps(api, env, [
            {
              ask: {
                n: 'Hệ số khi đổi vật kính', q: 'Ở vật kính 10×, một vạch thị kính ứng với 8 µm. Em sắp đổi sang vật kính 40×: hệ số 8 µm ấy có dùng tiếp được không?', o: [
                  { t: 'Không. Phải hiệu chuẩn lại ở vật kính 40×', ok: true, good: 'Thước thị kính không đổi, nhưng ở vật kính 40× ảnh của mẫu to gấp 4 lần so với ở vật kính 10×. Mỗi vạch thị kính vì thế ứng với một đoạn ngắn hơn trên mẫu.' },
                  { t: 'Có. Thước thị kính vẫn là thước cũ nên hệ số không đổi', bad: 'Thước thị kính vẫn thế, nhưng ảnh của mẫu ở vật kính 40× to gấp 4 lần so với ở vật kính 10×. Dùng hệ số cũ thì mọi số đo ở vật kính 40× đều lớn gấp 4 lần giá trị thật.', sub: 'Mỗi vật kính phải có một hệ số riêng.' }]
              }
            },
            {
              run(next) {
                env.say('Chạm nút «40×» để chuyển sang vật kính 40×'); env.hint('Chạm nút 40× đang sáng ở bảng bên phải');
                C.enable({ obj: [40] }); C.glow('obj40');
                C.onObj = () => { C.onObj = null; C.glow(null); C.enable({ obj: false }); C.note('Kính đang ở vật kính 40×, đã chỉnh nét'); api.wait(0.5, () => { V.tween({ x: 500 + (4.3 - 50) * 2, y: 5 }, 500, () => { env.toast('Thước vật kính vừa được đưa lại gần vạch 0'); api.wait(0.5, next); }); }); };
                env.auto(() => { C.clickObj(40); return 'obj'; });
              }
            },
            M.align(500, 0, 'Vạch của thước vật kính giờ thưa hơn hẳn. Kéo cho vạch 0 của hai thước trùng nhau'),
            TB15_CAL(api, env, M, 40, 2),
            { run(next) { C.show(false); env.card({ kicker: '📏 Hai hệ số, hai kết quả', text: 'Giả sử một tế bào dài 30 vạch thị kính khi soi ở vật kính 40×. Tính bằng hệ số của vật kính 40×: 30 × 2 = 60 µm. Tính nhầm bằng hệ số của vật kính 10×: 30 × 8 = 240 µm, lớn gấp 4 lần giá trị thật.', sub: 'Trước khi đo, luôn hỏi: mình đang soi ở vật kính nào, và hệ số của vật kính đó là bao nhiêu?', btn: 'Đã hiểu ➜' }, next); } }
          ], () => { env.concl('Ở vật kính 40×, một vạch thước thị kính ứng với 2 µm; mỗi vật kính có một hệ số riêng'); env.finish('Đã hiệu chuẩn xong ở vật kính 40×'); });
        }
      },
      {
        n: 'Đo tế bào biểu bì vảy hành', short: 'Đo tế bào', label: 'Phần 4/4 · Đo tế bào', say: 'Đọc hai đầu của tế bào được tô vàng trên thước thị kính', hint: 'Đầu trái của tế bào đã đặt ở một vạch tròn số; em đọc vạch ở đầu phải',
        custom(api, g, env) {
          const spec = NL.spec.onion({ seed: 15, step: 8 }), M = measureScene(api, g, env, { spec, obj: 10 }), V = M.V, B = M.B1;
          // 5 tế bào ở năm dãy khác nhau gần giữa mảnh biểu bì, chiều dài khác nhau
          const mid = Math.floor(spec.rows.length / 2), picks = [], used = {};
          [-6, -3, 0, 3, 6].forEach((dr, i) => { const r = spec.rows[mid + dr], cs = r.cells.filter(c => c.x0 > -900 && c.x1 < 900 && !used[c.x1 - c.x0]); const c = cs[(i * 2 + 1) % cs.length]; used[c.x1 - c.x0] = 1; picks.push({ r, c, L: c.x1 - c.x0 }); });
          const T0 = [10, 20, 5, 15, 10], lens = [];
          const go = (i, done) => { const p = picks[i]; V.boxAt(p.c.x0, p.r.y0, p.c.x1, p.r.y1, '#E8A300'); V.tween({ x: B.xAtTick(p.c.x1, T0[i]), y: (p.r.y0 + p.r.y1) / 2 }, 650, done); };
          V.set({ x: B.xAtTick(picks[0].c.x1, T0[0]) + 260, y: (picks[0].r.y0 + picks[0].r.y1) / 2 - 90 });
          const one = i => ({
            run(next) {
              const p = picks[i], t0 = T0[i];
              go(i, () => {
                env.say(`Tế bào ${i + 1}/5 · Đầu trái ở vạch ${t0}. Đọc vạch ở đầu phải rồi tính chiều dài`); env.hint('Đầu phải của tế bào là vách ngang ở mép phải vùng tô vàng; đọc số vạch thị kính tại đó');
                K.form(api, env, {
                  title: `Tế bào ${i + 1} · vật kính 10× (8 µm mỗi vạch)`, head: ['Đầu trái (vạch)', 'Đầu phải (vạch)', 'Chiều dài (µm)'],
                  rows: [[String(t0), { num: t0 + p.L / 8, tol: 0.5, w: 54 }, { num: p.L, any: true, w: 60 }]],
                  why: () => 'Em nhìn vách ngang ở đầu phải của tế bào được tô vàng: nó nằm ở vạch thứ mấy của thước thị kính? Nhớ xem cả khung dưới nếu tế bào dài quá vạch 50.',
                  check(get) { const tr = get(0, 1), v = get(0, 2); return Math.abs(v - (tr - t0) * 8) > 0.6 ? { cells: [[0, 2]], msg: `Chiều dài = (vạch đầu phải − vạch đầu trái) × 8 µm = (${vn(tr)} − ${t0}) × 8.` } : null; }
                }, (vals, card) => api.wait(0.8, () => { card.remove(); const v = parseFloat(String(vals[0][2]).replace(',', '.')); lens.push(v); env.obs(`Tế bào ${i + 1}`, `từ vạch ${t0} đến vạch ${vals[0][1]} → dài ${vn(v)} µm`); next(); }));
              });
            }
          });
          K.steps(api, env, [0, 1, 2, 3, 4].map(one).concat([
            {
              run(next) {
                V.boxAt(null); const mean = lens.reduce((a, b) => a + b, 0) / lens.length;
                env.say('Tính chiều dài trung bình của 5 tế bào'); env.hint('Cộng 5 chiều dài rồi chia cho 5');
                K.form(api, env, {
                  title: 'Chiều dài trung bình', head: ['5 chiều dài em đo (µm)', 'Trung bình (µm)'], rows: [[lens.map(v => vn(v)).join(' · '), { num: mean, tol: 0.6, w: 64 }]],
                  why: () => 'Em cộng 5 số ở cột bên trái rồi chia cho 5.'
                }, (vals, card) => api.wait(0.8, () => { card.remove(); env.store.lens = lens.slice(); env.calc('Chiều dài trung bình của 5 tế bào', vn(Math.round(mean * 10) / 10) + ' µm'); next(); }));
              }
            },
            {
              run(next) {
                env.say('Từ cả bài, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                const f = {
                  q: 'Muốn biết kích thước thật của một tế bào từ số vạch đọc trên thước thị kính, em làm thế nào?', a: 0,
                  o: ['Nhân số vạch với số micromet của một vạch ở đúng vật kính đang dùng', 'Nhân số vạch với độ phóng đại của kính', 'Lấy luôn số vạch làm số micromet, vì mỗi vạch là 1 µm'],
                  whys: ['', 'Độ phóng đại cho biết ảnh to gấp bao nhiêu lần vật, không cho biết một vạch thị kính ứng với bao nhiêu micromet. Em nhớ lại phép tính vừa làm với 5 tế bào.', 'Ở kính trong bài, một vạch ứng với 8 µm ở vật kính 10× và 2 µm ở vật kính 40×, không phải 1 µm.'],
                  e: 'Kích thước thật = số vạch đo được × số micromet của một vạch ở vật kính đang dùng.'
                };
                env.ask(f, '🧠 Kết luận', () => { env.concl(f.o[0]); next(); });
              }
            }
          ]), () => env.finish('Em đã đo xong 5 tế bào biểu bì vảy hành'));
        }
      }
    ]
  });

  // =====================================================================================================
  // TB16 · QUAN SÁT HẠT PHẤN
  // Nguồn: Konzmann, Koethe & Lunau (2019, Sci. Rep. 9: 4705): hạt phấn bí ngô Cucurbita pepo đường kính 139,42 ± 15,41 µm, gai dài 5,98 ± 0,96 µm; hạt phấn bám vào
  //   con vật đến hoa nhờ lớp chất dính (pollenkitt) và bề mặt có gai; ong nghệ Bombus terrestris không gom được hạt phấn của 3 loài họ Bông (Alcea ficifolia, Lavatera thuringiaca,
  //   Malva sylvestris), với bí ngô chỉ 4 trong 10 ong gom được; gai không phải nguyên nhân duy nhất, lớp chất dính cũng góp phần; bài không thử loài dâm bụt;
  //   PalDat, bản ghi Cucurbita pepo (Halbritter & Hesse 2005): rất lớn (trên 100 µm), hình cầu, hơn 6 lỗ có nắp, vỏ có gai, phủ chất dính;
  //   El Naggar (2004, Turk. J. Bot. 28: 227–240): hạt phấn dâm bụt Hibiscus rosa-sinensis hình cầu, 73–75 µm, 22–45 lỗ, gai khoảng 11,5 µm chân phình (đo trên phấn khô);
  //   Carolina, «How to Use a Student Compound Microscope»: mỗi tiêu bản bắt đầu soi từ vật kính 4×; ở vật kính lớn chỉ dùng ốc chỉnh tinh.
  // Cách làm tiêu bản (kẹp lấy bao phấn, gõ nhẹ cho hạt phấn rơi lên giọt nước, đậy lamen) theo thẻ kịch bản; em chưa tìm được bài SGK có thí nghiệm này.
  // =====================================================================================================
  const POL_NAME = { bi: 'bí ngô', dambut: 'dâm bụt' }, POL_TINT = { bi: 'rgba(233,169,30,.6)', dambut: 'rgba(235,217,138,.75)' };
  const pollenSpec = (env, kind) => (env.store['pollen-' + kind] = env.store['pollen-' + kind] || NL.spec.pollen({ kind, seed: kind === 'bi' ? 5 : 12, step: 2 }));
  const pollenPicks = spec => spec.grains.slice().sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y)).slice(0, 5);
  function pumpkinFlower(api, g, x, y, s) {
    const f = api.g(g, x, y); if (s) { f._extra = ` scale(${s})`; api.place(f); }
    api.el('path', { d: 'M-8 70 Q-13 100 -5 126 L9 126 Q4 100 8 70 Z', fill: '#6FA84A', stroke: '#4E8532', 'stroke-width': 2 }, f);
    let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 50 : 92; d += (i ? ' L' : 'M') + (Math.cos(a) * r).toFixed(1) + ' ' + (Math.sin(a) * r).toFixed(1); }
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i + 0.5) * Math.PI * 2 / 5; api.el('path', { d: `M0 0 L${(Math.cos(a - 0.2) * 66).toFixed(1)} ${(Math.sin(a - 0.2) * 66).toFixed(1)} L${(Math.cos(a) * 82).toFixed(1)} ${(Math.sin(a) * 82).toFixed(1)} L${(Math.cos(a + 0.2) * 66).toFixed(1)} ${(Math.sin(a + 0.2) * 66).toFixed(1)} Z`, fill: '#6FA84A' }, f); }
    api.el('path', { d: d + ' Z', fill: '#F8B927', stroke: '#D68D0B', 'stroke-width': 3, 'stroke-linejoin': 'round' }, f);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; api.el('line', { x1: Math.cos(a) * 24, y1: Math.sin(a) * 24, x2: Math.cos(a) * 84, y2: Math.sin(a) * 84, stroke: '#E09A12', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, f); }
    api.el('circle', { cx: 0, cy: 0, r: 27, fill: '#F7D774', stroke: '#D9A322', 'stroke-width': 2 }, f);
    api.el('ellipse', { cx: 0, cy: 0, rx: 12, ry: 17, fill: '#E48A0C', stroke: '#B8690A', 'stroke-width': 2 }, f);
    [-8, -2, 4, 10].forEach(v => api.el('path', { d: `M-8 ${v} Q0 ${v - 5} 8 ${v}`, fill: 'none', stroke: '#FCE08A', 'stroke-width': 1.8 }, f));
    return f;
  }
  function hibiscusFlower(api, g, x, y, s) {
    const f = api.g(g, x, y); if (s) { f._extra = ` scale(${s})`; api.place(f); }
    api.el('path', { d: 'M-6 60 Q-11 96 -3 124 L9 124 Q4 96 6 60 Z', fill: '#6FA84A', stroke: '#4E8532', 'stroke-width': 2 }, f);
    for (let i = 0; i < 5; i++) { const a = -90 + i * 72; api.el('ellipse', { cx: 0, cy: -48, rx: 36, ry: 50, fill: '#E23B4E', stroke: '#B01E33', 'stroke-width': 2.4, transform: `rotate(${a})` }, f); }
    for (let i = 0; i < 5; i++) { const a = -90 + i * 72; api.el('path', { d: 'M0 -12 Q4 -40 0 -78', fill: 'none', stroke: '#C22C40', 'stroke-width': 1.6, transform: `rotate(${a})` }, f); }
    api.el('circle', { cx: 0, cy: 0, r: 15, fill: '#8E1226' }, f);
    api.el('path', { d: 'M0 0 Q24 -34 58 -62', fill: 'none', stroke: '#F3C6CD', 'stroke-width': 6, 'stroke-linecap': 'round' }, f);
    [[24, -30], [30, -24], [32, -40], [39, -35], [40, -50], [47, -44], [50, -58], [44, -56]].forEach(p => api.el('circle', { cx: p[0], cy: p[1], r: 4.2, fill: '#F6D34A', stroke: '#C99A12', 'stroke-width': 1.2 }, f));
    [[62, -70], [68, -62], [56, -72], [70, -70], [64, -58]].forEach(p => api.el('circle', { cx: p[0], cy: p[1], r: 3.4, fill: '#C2182F' }, f));
    return f;
  }
  const POL_FORM = who => ({
    title: `Hạt phấn ${who} ở vật kính 40×`, head: ['Đặc điểm', 'Em thấy'], rows: [
      ['Hình dạng', { pick: ['Hình que dài', 'Hình cầu', 'Hình sao dẹt'], a: 1 }],
      ['Bề mặt', { pick: ['Nhẵn bóng', 'Phủ lông tơ dài', 'Nhiều gai nhọn'], a: 2 }]],
    why: r => ['Em nhìn đường viền của một hạt phấn: nó tròn đều hay kéo dài?', 'Em nhìn mép ngoài của hạt phấn: có những mũi nhọn chĩa ra không?'][r]
  });
  // Phần soi một tiêu bản hạt phấn. Tiêu bản thứ hai (dâm bụt): kính còn ở vật kính 40× của tiêu bản trước, học sinh phải quyết định xoay về 4× rồi mới đặt lam.
  const pollenView = (kind, part) => ({
    n: `Soi hạt phấn ${POL_NAME[kind]}`, short: `Soi ${POL_NAME[kind]}`, label: `Phần ${part}/6 · Soi ${POL_NAME[kind]}`,
    say: kind === 'bi' ? 'Kéo tiêu bản hạt phấn bí ngô đặt lên bàn kính' : 'Kính đang ở vật kính 40×. Trước khi đặt tiêu bản dâm bụt, em làm gì?', hint: kind === 'bi' ? 'Kéo tiêu bản đang sáng thả lên bàn kính, giữa hai kẹp' : 'Chọn một phương án ở khung bên phải',
    custom(api, g, env) {
      const spec = pollenSpec(env, kind), tg = pollenPicks(spec)[0], who = POL_NAME[kind];
      const T = scopeScene(api, g, env, { spec, objs: [4, 10, 40], startObj: kind === 'bi' ? 4 : 40, tint: POL_TINT[kind] }), C = T.C;
      T.V.set({ x: tg.x + 250, y: tg.y - 160 });   // hạt cần soi nằm lệch tâm, để ở vật kính 10× học sinh phải tự đẩy lam đưa nó vào giữa
      const first = kind === 'bi' ? [] : [
        { run(next) { C.show(false); env.decide({
          n: 'Vật kính khi đổi tiêu bản', q: 'Kính đang ở vật kính 40×. Trước khi đặt tiêu bản dâm bụt, em làm gì?', o: [
            { t: 'Xoay về vật kính 4× rồi mới đặt tiêu bản', ok: true, good: 'Mỗi tiêu bản mới đều bắt đầu từ vật kính nhỏ nhất: thị trường ở 4× rộng nhất nên dễ tìm hạt phấn, và ở vật kính này em được dùng ốc chỉnh thô.' },
            { t: 'Giữ vật kính 40× và đặt tiêu bản lên luôn', bad: 'Ở vật kính 40× thị trường rất hẹp nên khó tìm hạt phấn. Nếu phải vặn ốc chỉnh thô để tìm ảnh ở vật kính này, vật kính có thể chạm vào tiêu bản làm vỡ lamen.', sub: 'Xoay về vật kính 4× trước khi đặt tiêu bản mới.' },
            { t: 'Tháo vật kính 40× ra khỏi kính', bad: 'Không cần tháo vật kính nào cả. Các vật kính gắn sẵn trên mâm quay: muốn đổi vật kính, em chỉ cần xoay mâm quay.', sub: 'Xoay về vật kính 4× trước khi đặt tiêu bản mới.' }]
        }, () => { C.show(true); next(); }); } },
        T.obj(4, 'Chạm nút «4×» để xoay về vật kính nhỏ nhất')
      ];
      K.steps(api, env, first.concat([
        T.place(`Kéo tiêu bản hạt phấn ${who} đặt lên bàn kính, giữa hai kẹp giữ lam`),
        T.focus('Vật kính 4× đang ở vị trí soi. Kéo thanh «Ốc chỉnh thô» tới khi thấy rõ các chấm vàng'),
        T.obj(10), T.focus(),
        T.center([tg.x, tg.y], 'Đưa hạt phấn được khoanh vào giữa thị trường để soi kĩ hơn', 60),
        T.obj(40), T.focus(),
        formStep(api, env, C, POL_FORM(who), () => env.obs(`Hạt phấn ${who} ở 40×`, 'Hình cầu · bề mặt có nhiều gai nhọn'))
      ]), () => env.finish(`Em đã soi xong hạt phấn ${who}`));
    }
  });
  // Phần đo 5 hạt phấn của một loài bằng thước thị kính ở vật kính 40× (2 µm mỗi vạch) rồi tính trung bình.
  const pollenMeasure = (kind, part) => ({
    n: `Đo hạt phấn ${POL_NAME[kind]}`, short: `Đo ${POL_NAME[kind]}`, label: `Phần ${part}/6 · Đo ${POL_NAME[kind]}`,
    say: 'Đo đường kính của hạt phấn được khoanh trong thị trường', hint: 'Mép trái của thân hạt đã đặt ở một vạch tròn số; em đọc vạch ở mép phải',
    custom(api, g, env) {
      const who = POL_NAME[kind], spec = pollenSpec(env, kind), picks = pollenPicks(spec), big = kind === 'bi';
      const M = measureScene(api, g, env, { spec, obj: 40, round: true, x: picks[0].x, y: picks[0].y }), T0 = big ? [10, 5, 15, 10, 5] : [10, 20, 30, 15, 40], ds = [];
      const items = picks.map((gr, i) => ({ a: gr.x + gr.d / 2, b: gr.x - gr.d / 2, y: gr.y, box: [gr.x - gr.d / 2, gr.y - gr.d / 2, gr.x + gr.d / 2, gr.y + gr.d / 2], t0: T0[i] }));
      const intro = big ? [{
        run(next) {
          env.card({ kicker: '📏 Thước thị kính ở vật kính 40×', text: 'Ở bài TB 1\u20245 em đã hiệu chuẩn: ở vật kính 40× của kính này, mỗi vạch thước thị kính ứng với 2 µm. Thị trường tròn bên trái cho thấy cả hạt phấn; hai khung bên phải phóng to dải giữa thị trường để em đọc thước.', sub: 'Đường kính = (vạch mép phải − vạch mép trái) × 2 µm. Đọc ở mép của thân hạt, không tính gai.', btn: 'Đã hiểu ➜' }, next);
        }
      }] : [];
      K.steps(api, env, intro.concat(measureSteps(api, env, M, items, {
        um: 2, what: 'Đường kính', title: i => `Hạt ${who} ${i + 1} · 2 µm mỗi vạch`,
        say: (i, t0) => `Hạt ${i + 1}/5 · Mép trái của thân hạt ở vạch ${t0}. Đọc vạch ở mép phải rồi tính đường kính`, hint: big ? 'Đọc ở mép của thân hạt (chân gai), không tính gai. Hạt lớn nên mép phải nằm ở khung dưới' : 'Đọc ở mép của thân hạt (chân gai), không tính gai',
        why: big ? 'Em nhìn mép phải của thân hạt phấn (chỗ chân gai) trong khung phóng to: nó nằm ở vạch thứ mấy? Hạt lớn nên mép phải nằm ở khung dưới.' : 'Em nhìn mép phải của thân hạt phấn (chỗ chân gai) trong khung phóng to: nó nằm ở vạch thứ mấy? Đừng tính phần gai chĩa ra ngoài.',
        got: (i, t0, tr, v) => { ds.push(v); env.obs(`Hạt ${who} ${i + 1}`, `từ vạch ${t0} đến vạch ${tr} → đường kính ${vn(v)} µm`); }
      })).concat([meanStep(api, env, M, () => ds, {
        say: `Tính đường kính trung bình của 5 hạt phấn ${who}`, title: `Hạt phấn ${who}`, col: '5 đường kính em đo (µm)',
        got: m => { env.store.polMean = Object.assign(env.store.polMean || {}, { [kind]: m }); env.calc(`Đường kính trung bình của hạt phấn ${who}`, vn(m) + ' µm'); }
      })]), () => env.finish(`Em đã đo xong 5 hạt phấn ${who}`));
    }
  });
  D({
    id: 'TB16', code: 'TB 1.6', name: 'Quan sát hạt phấn', icon: '🌼', grade: 'Sinh học 10 · Quan sát tế bào thực vật (hạt phấn)',
    hook: 'Chạm tay vào nhị hoa dâm bụt hay hoa bí ngô, đầu ngón tay dính một lớp bột vàng. Mỗi hạt bột ấy là một hạt phấn, và dưới kính hiển vi nó có hình dạng rất riêng.',
    goal: 'Em làm tiêu bản hạt phấn của hoa bí ngô và hoa dâm bụt, soi ở vật kính 10× rồi 40×, ghi hình dạng và bề mặt, rồi dùng thước thị kính đo đường kính 5 hạt của mỗi loài.',
    predict: { q: 'Hoa bí ngô thụ phấn nhờ ong. Em dự đoán bề mặt hạt phấn bí ngô trông thế nào dưới kính hiển vi?', o: ['Có nhiều gai nhọn', 'Nhẵn bóng như viên bi', 'Phủ lông tơ dài'], a: 0 },
    truth: 'hạt phấn bí ngô hình cầu, vỏ ngoài có nhiều gai nhọn; hạt phấn dâm bụt cũng vậy.',
    param: 'Hạt phấn hoa bí ngô và hoa dâm bụt trong giọt nước · thước thị kính (vật kính 40×: 2 µm mỗi vạch)',
    conclusion: 'Hạt phấn bí ngô và hạt phấn dâm bụt đều hình cầu, vỏ ngoài có nhiều gai. Hạt phấn bí ngô rất lớn, đường kính trên 100 µm; hạt phấn dâm bụt trong bài nhỏ hơn nhưng gai dài hơn. Gai cùng lớp chất dính phủ ngoài giúp hạt phấn bám vào cơ thể con vật đến hoa, như ong.',
    note: 'Hạt phấn trong thị trường là hình vẽ. Đường kính hạt phấn bí ngô lấy theo Konzmann và cs. (2019): 139 ± 15 µm, gai dài khoảng 6 µm; nguồn khác ghi trục cực 106 µm (Alhomaidi 2024). Đường kính hạt phấn dâm bụt lấy theo El Naggar (2004): 73–75 µm, gai khoảng 11,5 µm, đo trên phấn khô; nguồn khác ghi 116 và 130 µm ở hai giống dâm bụt. Số gai vẽ quanh mỗi hạt là số minh hoạ. Đường kính trong bài là đường kính thân hạt, không tính gai.',
    resultChart: st => (st.polMean && st.polMean.bi && st.polMean.dambut ? { labels: ['Bí ngô', 'Dâm bụt'], series: [{ name: 'Đường kính trung bình (µm)', color: '#F0B53A', values: [Math.round(st.polMean.bi), Math.round(st.polMean.dambut)] }], yLabel: 'Đường kính hạt phấn (µm)', legend: false, max: 200 } : null),
    tests: [
      {
        n: 'Làm hai tiêu bản hạt phấn', short: 'Làm tiêu bản', label: 'Phần 1/6 · Tiêu bản', say: 'Kéo lọ nước cất tới lam kính để nhỏ một giọt nước', hint: 'Kéo lọ nước cất đang sáng thả vào phía trên lam kính',
        custom(api, g, env) {
          pumpkinFlower(api, g, 132, 176, 0.92); hibiscusFlower(api, g, 388, 196, 0.86);
          api.text(g, 132, 330, 'Hoa đực của cây bí ngô', fs(16), '#4A6A8A', 800); api.text(g, 398, 330, 'Hoa dâm bụt', fs(16), '#4A6A8A', 800);
          // khay để tiêu bản đã làm xong (góc dưới bên phải, cho bố cục cân)
          api.el('rect', { x: 672, y: 445, width: 276, height: 9, rx: 4, fill: '#C99A6B' }, g);
          api.text(g, 810, 502, 'Khay để tiêu bản đã làm xong', fs(15.5), '#4A6A8A', 800);
          const P = prepScene(api, g, env, { shelf: [{ id: 'nuoc', kind: 'bottle', n: 'Nước cất' }, { id: 'kep', kind: 'forceps', n: 'Kẹp' }, { id: 'lamen', kind: 'cover', n: 'Lamen' }] });
          const S = P.S, c = P.c, kep = P.it.kep;
          const AN = { bi: [132, 176], dambut: [388 + 42 * 0.86, 196 - 46 * 0.86] }, COL = { bi: '#E9A91E', dambut: '#EBD98A' };
          const round = (kind, k) => {
            let an = null;
            return [
              P.drop('nuoc', 'rgba(150,210,245,.5)', k ? 'Lam kính mới cho dâm bụt: kéo lọ nước cất tới nhỏ một giọt nước' : 'Kéo lọ nước cất tới lam kính để nhỏ một giọt nước', { dropColor: 'rgba(120,190,240,.9)', rx: 40 }),
              {
                drag: kep, to: AN[kind], r: 76, snap: [AN[kind][0] - 32, AN[kind][1] + 37], say: `Kéo kẹp tới nhị của hoa ${POL_NAME[kind]} để lấy một bao phấn`, hint: `Kéo kẹp đang sáng tới phần nhị ở giữa hoa ${POL_NAME[kind]}`, run(next, d) {
                  an = api.el('ellipse', { cx: 27, cy: -32, rx: 5.5, ry: 9, fill: kind === 'bi' ? '#E48A0C' : '#F6D34A', stroke: '#B8690A', 'stroke-width': 1.4, transform: 'rotate(40 27 -32)' }, d); NL.audio.play('pop'); api.wait(0.3, next);
                }
              },
              {
                drag: kep, to: [c[0], c[1] - 50], r: 86, snap: [c[0] - 32, c[1] - 26], say: 'Kéo kẹp tới phía trên giọt nước và gõ nhẹ cho hạt phấn rơi xuống', hint: 'Kéo kẹp đang giữ bao phấn thả vào phía trên giọt nước', run(next, d) {
                  const F = env.F, hx = d._hx, hy = d._hy, t0 = performance.now(), p = S.P(S.cu, 0); let n = 0;
                  api.loop((dt, now) => {
                    const u = (now - t0) / 1200; api.place(d, F.X(hx), F.Y(hy + Math.abs(Math.sin(u * 18)) * 7));
                    if (n < u * 22 && n < 22) { api.el('circle', { cx: p[0] - 28 + (n * 37 % 56), cy: p[1] - 9 + (n * 23 % 18), r: kind === 'bi' ? 2.1 : 1.5, fill: COL[kind], stroke: 'rgba(120,80,10,.5)', 'stroke-width': 0.5 }, S.lay); n++; }
                    if (u >= 1) { api.place(d, F.X(hx), F.Y(hy)); if (an) an.remove(); NL.audio.play('pop'); P.back(d, next); return false; }
                  });
                }
              },
              P.cover('lamen', 'Kéo lamen tới đậy lên giọt nước có hạt phấn', nx => {
                env.obs(`Tiêu bản hạt phấn ${POL_NAME[kind]}`, 'Hạt phấn rơi từ bao phấn vào giọt nước, dưới lamen');
                api.wait(0.7, () => {
                  // cất tiêu bản vừa làm sang khay rồi lấy lam mới
                  const m = env.item(c[0], c[1], e => plainSlide(api, e, POL_TINT[kind]), 0.8);
                  S.lay.innerHTML = ''; S.top.innerHTML = '';
                  const lm = P.it.lamen; if (!k) { lm.style.display = ''; env.move(lm, lm._rest[0], lm._rest[1], 10); }
                  NL.audio.play('drop'); env.move(m, 742 + k * 136, 421, 520, () => { api.text(g, 742 + k * 136, 478, kind === 'bi' ? 'Bí ngô' : 'Dâm bụt', fs(16), INK, 800); nx(); });
                });
              })
            ];
          };
          K.steps(api, env, round('bi', 0).concat(round('dambut', 1)), () => env.finish('Hai tiêu bản hạt phấn đã làm xong'));
        }
      },
      pollenView('bi', 2),
      pollenView('dambut', 3),
      pollenMeasure('bi', 4),
      pollenMeasure('dambut', 5),
      {
        n: 'So sánh hạt phấn hai loài', short: 'So sánh', label: 'Phần 6/6 · So sánh', say: 'So hai ảnh và hai số đo rồi điền bảng ở khung bên phải', hint: 'Chọn từng ô trong bảng rồi bấm «Kiểm tra»',
        custom(api, g, env) {
          const sb = pollenSpec(env, 'bi'), sd = pollenSpec(env, 'dambut'), gb = pollenPicks(sb), gd = pollenPicks(sd);
          const avg = a => Math.round(a.reduce((s, q) => s + q.d, 0) / a.length * 10) / 10, pm = env.store.polMean || {}, mb = pm.bi || avg(gb), md = pm.dambut || avg(gd);
          env.title(292, 46);
          const img = (sp, o, x, cap1, cap2) => {
            let url = ''; try { url = SC.still(sp, o).toDataURL('image/png'); } catch (e) { /* thiếu ảnh thì vẫn so sánh bằng số đo được */ }
            if (url) api.el('image', { href: url, x: x - 136, y: 80, width: 272, height: 272 }, g);
            api.text(g, x, 382, cap1, fs(17), INK, 800); api.text(g, x, 407, cap2, fs(14.5), '#4A6A8A', 800);
          };
          img(sb, { obj: 40, x: gb[0].x, y: gb[0].y, px: 380 }, 148, 'Hạt phấn bí ngô', 'vật kính 40×');
          img(sd, { obj: 40, x: gd[0].x, y: gd[0].y, px: 380 }, 436, 'Hạt phấn dâm bụt', 'vật kính 40×');
          env.fit([6, 22, 578, 424], 'panel');
          const SZ = ['Lớn hơn', 'Nhỏ hơn'], SP = ['Ngắn hơn', 'Dài hơn'];
          api.wait(0.05, () => env.refit('panel', true));
          K.form(api, env, {
            title: 'So sánh hạt phấn hai loài', head: ['Đặc điểm', 'Bí ngô', 'Dâm bụt'], rows: [
              ['Đường kính trung bình', vn(mb) + ' µm', vn(md) + ' µm'],
              ['Kích thước hạt', { pick: SZ, a: 0 }, { pick: SZ, a: 1 }],
              ['Gai', { pick: SP, a: 0 }, { pick: SP, a: 1 }]],
            why: r => (r === 1 ? 'Em so hai đường kính trung bình ở dòng trên: số nào lớn hơn?' : 'Hai ảnh chụp ở cùng một vật kính. Em nhìn mép của mỗi hạt: gai của hạt nào nhô ra xa hơn?')
          }, (vals, card) => api.wait(0.9, () => {
            card.remove(); env.obs('So sánh hai loài', `Bí ngô: hạt lớn hơn (${vn(mb)} µm), gai ngắn hơn · Dâm bụt: hạt nhỏ hơn (${vn(md)} µm), gai dài hơn`);
            env.say('Từ hai tiêu bản, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
            const f = {
              q: 'Hạt phấn của cả hai loài đều có vỏ nhiều gai và phủ một lớp chất dính. Hai đặc điểm này giúp hạt phấn điều gì?', a: 0,
              o: ['Bám vào cơ thể con vật đến hoa, như ong', 'Tự bơi trong giọt nước tới nhuỵ hoa', 'Hấp thụ ánh sáng để quang hợp'],
              whys: ['', 'Hạt phấn không tự di chuyển được: trong thị trường, các hạt nằm yên trong giọt nước.', 'Hạt phấn trong bài có màu vàng, không có lục lạp; nó không quang hợp.'],
              e: 'Bề mặt có gai và lớp chất dính làm hạt phấn bám vào lông trên cơ thể con vật đến hoa, nhờ đó hạt phấn được mang sang hoa khác.'
            };
            env.ask(f, '🧠 Kết luận', () => {
              env.concl(f.o[0]);
              env.card({ kicker: '🐝 Hạt phấn to, nhiều gai và những con ong', text: 'Hạt phấn của hoa thụ phấn nhờ động vật phủ một lớp chất dính; cùng với bề mặt nhiều gai, lớp này làm hạt phấn bám vào cơ thể con vật đến hoa. Trong một thí nghiệm với ong nghệ, ong không vo được hạt phấn của ba loài cây họ Bông thành viên phấn để mang về tổ; với hạt phấn bí ngô, chỉ 4 trong 10 con ong làm được.', sub: `Dâm bụt cũng thuộc họ Bông nhưng chưa được thử trong thí nghiệm đó. Kết quả đo của em: hạt phấn bí ngô ${vn(mb)} µm, hạt phấn dâm bụt ${vn(md)} µm.`, btn: 'Đã hiểu ➜' }, () => env.finish('Em đã so sánh xong hạt phấn của hai loài'));
            });
          }));
        }
      }
    ]
  });

  // =====================================================================================================
  // TB12 · QUAN SÁT TẾ BÀO VI KHUẨN
  // Nguồn. Cách làm vết bôi: SGK Sinh học 10 Kết nối tri thức, bài 9 (bản tóm tắt trên VietJack): 1 giọt nước cất + 1 giọt nước dưa, dàn mỏng, để khô hoặc hơ nhẹ
  //   2–3 lượt, nhuộm 1–2 giọt xanh methylene trong 1–2 phút, rửa tới hết màu, soi 10× rồi 40×. Thẻ kịch bản thêm vật kính dầu 100×.
  //   Cố định vết bôi: giáo trình thực hành vi sinh NCSU MB352, mục 4.3 (LibreTexts): hơ làm tế bào chết và dính vào lam; không hơ đúng thì tế bào bị rửa trôi; đừng hơ quá nóng.
  //   Giáo trình vi sinh ĐH Wisconsin–Madison, mục 3-6: để vết bôi khô hẳn rồi mới hơ; hơ thiếu thì vết bôi trôi, hơ quá thì tế bào vỡ hoặc biến dạng; hơ xong lam chỉ ấm tay.
  //   Dầu soi: sách mở Maricopa «The Microscope»: dầu soi có chiết suất bằng thuỷ tinh, giảm ánh sáng bị khúc xạ và mất đi; vật kính 100× phải nhúng trong giọt dầu mới
  //   cho ảnh rõ; dầu dính vào vật kính khác làm ảnh mờ, méo.
  //   Hình dạng, cách xếp, kích thước của từng loài: xem đầu mục «VI SINH VẬT» trong js/lab-spec.js (NCSU MB352 mục 3.2, Wikipedia, MicrobeWiki, Siemensma).
  //   Dưa cải muối: về cuối quá trình lên men, Lactobacillus chiếm trên 70% (Yu và cs. 2022, Front. Microbiol. 13: 824644, theo PubMed).
  // Kính ảo: thước thị kính 8 mm chia 100 vạch → 8 µm mỗi vạch ở 10×, 2 µm ở 40×, 0,8 µm ở 100× (số tính của kính mô phỏng).
  // Khung «vùng giữa thị trường, phóng to»: màn hình không đủ lớn để thấy rõ vi khuẩn khi vẽ cả thị trường 0,18 mm, nên phần giữa thị trường được vẽ to thêm ở khung bên cạnh.
  // =====================================================================================================
  const microSpec = (env, kind) => (env.store['mb-' + kind] = env.store['mb-' + kind] || NL.spec.microbe({ kind }));
  // Cảnh xem kĩ: thị trường tròn nhỏ bên trái, bên phải là vùng giữa thị trường vẽ to (khoảng 53 vạch thước thị kính bề ngang). Kéo trong khung để đẩy lam.
  function zoomScene(api, g, env, o) {
    const phone = window.innerHeight < 500, RR = phone ? 92 : 118, bx = 2 * RR + 26, bw = 690 - bx, Y1 = 50;
    let ar = 0.6; try { const Rf = env.region('full'), upp = (Rf.xR - Rf.xL) / Math.max(1, window.innerWidth - (phone ? 10 : 24) - 8); ar = (Rf.yB - Rf.yT) / (Math.max(200, window.innerWidth - (phone ? 262 : 300) - 8) * upp); } catch (e) { /* giữ tỉ lệ mặc định */ }
    const ZH = Math.max(2 * RR + 8, Math.min(354, Math.round(700 * ar - 44)));
    const V = SC.view(api, g, { cx: RR + 8, cy: Y1 + ZH / 2 - 8, R: RR, spec: o.spec, obj: o.obj || 100, x: o.x || 0, y: o.y || 0, on: true });
    V.S.af = true; V.S.lampK = 1.5; V.S.lock.pan = true; V.S.dark = !!o.dark; V.S.hideMarks = true;   // ở vật kính lớn phải tăng sáng: đèn để sáng hơn các cảnh khác
    const ph = api.el('rect', { x: bx, y: Y1, width: bw, height: ZH, rx: 10, fill: '#07090B' }, g);
    const t1 = api.text(g, bx + 4, Y1 - 10, 'Vùng trong ô nét đứt, phóng to', fs(15), INK, 800); t1.setAttribute('text-anchor', 'start');
    const cap = api.text(g, RR + 8, Y1 + ZH / 2 - 8 + RR + 26, '', fs(15), INK, 800);
    env.formFit = 'form'; env.fit([0, 18, 700, Y1 + ZH + 8], o.mode || 'form');
    const B = SC.band(api, V, ph, { from: 23.5, to: 76.5 });
    const Z = {
      V, B, cap,
      sync() { const um = 53 * V.gratUm(); V.S.zbox = { w: um, h: um * ZH / bw }; cap.textContent = V.S.dark ? `Nền đen · ${V.S.obj}×` : phone ? `Thị trường · ${V.S.obj}×` : `Toàn thị trường · ${V.S.obj}×`; V.redraw(); B.redraw(); },
      show(spec, obj, x, y, dark) { V.S.marks.length = 0; V.set({ spec, obj, x: x || 0, y: y || 0, dark: !!dark }); Z.sync(); }
    };
    Z.sync(); NL._zoom = Z;   // để bộ kiểm thử chạm thật vào khung
    return Z;
  }
  function pickleJar(api, g, x, y) {
    const f = api.g(g, x, y), e = (t, a) => api.el(t, a, f);
    e('ellipse', { cx: 0, cy: 86, rx: 74, ry: 9, fill: 'rgba(60,50,30,.14)' });
    e('path', { d: 'M-58 -52 Q-66 -44 -66 -30 L-66 66 Q-66 82 -50 82 L50 82 Q66 82 66 66 L66 -30 Q66 -44 58 -52 Z', fill: 'rgba(226,240,246,.7)', stroke: '#7FA6C4', 'stroke-width': 3 });
    e('path', { d: 'M-62 -24 L62 -24 L62 66 Q62 78 50 78 L-50 78 Q-62 78 -62 66 Z', fill: 'rgba(214,202,120,.6)' });
    [[-36, 8, 46, -22], [4, 22, 54, 16], [30, -2, 40, -34], [-14, 44, 60, 8], [-44, 50, 34, 30], [36, 46, 38, -14]].forEach((q, i) => e('ellipse', { cx: q[0], cy: q[1], rx: q[2] / 2, ry: 9, fill: i % 2 ? '#B9B24A' : '#A6A63E', stroke: '#7E8430', 'stroke-width': 1.6, transform: `rotate(${q[3]} ${q[0]} ${q[1]})` }));
    [[-30, 6], [10, 24], [32, -4], [-8, 46]].forEach(q => e('path', { d: `M${q[0] - 14} ${q[1]} Q${q[0]} ${q[1] - 5} ${q[0] + 14} ${q[1] + 1}`, fill: 'none', stroke: '#DAD890', 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
    e('rect', { x: -64, y: -72, width: 128, height: 22, rx: 6, fill: '#C7653F', stroke: '#8E4226', 'stroke-width': 2.5 });
    e('line', { x1: -48, y1: -36, x2: -48, y2: 54, stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .55 });
    return f;
  }
  const MB_EMPTY = { w: 400, h: 400, bg: '#F3F5F1', draw(c, v) { SC.speck(c, v, 17, 1, 'rgba(90,100,110,.16)'); } };
  const MB_SH = ['Hình cầu', 'Hình que', 'Hình dấu phẩy', 'Hình xoắn'], MB_AR = ['Đứng riêng', 'Từng đôi', 'Thành chuỗi', 'Thành chùm', 'Từng bốn tế bào'], MB_BODY = ['Dày, ít vòng xoắn', 'Mảnh, xoắn sít nhau'];
  // Hộp tiêu bản nhuộm sẵn. rows: [nhãn dòng, các phương án, chỉ số đúng]; tip: gợi ý khi chọn sai dòng tương ứng; vn + fact: thẻ hiện sau khi điền đúng.
  const MB_BOX = [
    { kind: 'subtilis', sci: 'Bacillus subtilis', vn: 'Trực khuẩn Bacillus subtilis', rows: [['Hình dạng', MB_SH, 1], ['Bên trong tế bào', ['Hạt sáng bầu dục', 'Nhân lớn, xanh đậm', 'Nhiều hạt màu lục'], 0]], tip: ['Em nhìn một tế bào trong khung phóng to: nó tròn, dài như que, cong hay xoắn?', 'Em tìm các tế bào có một chấm sáng, không bắt màu ở bên trong.'], fact: 'Tế bào hình que, dài 4–10 µm. Hạt bầu dục sáng trong tế bào là nội bào tử: dạng nghỉ giúp vi khuẩn chịu được nóng và khô.' },
    { kind: 'ecoli', sci: 'Escherichia coli', vn: 'Trực khuẩn Escherichia coli', rows: [['Hình dạng', MB_SH, 1], ['Cách xếp', MB_AR, 0]], tip: ['Em nhìn một tế bào trong khung phóng to: nó tròn, dài như que, cong hay xoắn?', 'Em nhìn xem các tế bào có dính vào nhau thành đôi, chuỗi hay chùm không.'], fact: 'Tế bào hình que ngắn, dài khoảng 2 µm. Trong tiêu bản này các tế bào nằm riêng từng chiếc.' },
    { kind: 'pneumo', sci: 'Streptococcus pneumoniae', vn: 'Song cầu khuẩn Streptococcus pneumoniae', rows: [['Hình dạng', MB_SH, 0], ['Cách xếp', MB_AR, 1]], tip: ['Em nhìn từng tế bào: nó gần tròn hay dài như que?', 'Em đếm số tế bào dính với nhau trong mỗi nhóm.'], fact: 'Cầu khuẩn xếp từng đôi nên được gọi là song cầu khuẩn.' },
    { kind: 'pyogenes', sci: 'Streptococcus pyogenes', vn: 'Liên cầu khuẩn Streptococcus pyogenes', rows: [['Hình dạng', MB_SH, 0], ['Cách xếp', MB_AR, 2]], tip: ['Em nhìn từng tế bào: nó gần tròn hay dài như que?', 'Em nhìn các tế bào nối với nhau thành hình gì: một dây dài hay một đám?'], fact: 'Cầu khuẩn nối nhau thành chuỗi như chuỗi hạt nên được gọi là liên cầu khuẩn.' },
    {
      kind: 'aureus', sci: 'Staphylococcus aureus', vn: 'Tụ cầu khuẩn Staphylococcus aureus', rows: [['Hình dạng', MB_SH, 0], ['Cách xếp', MB_AR, 3]], tip: ['Em nhìn từng tế bào: nó gần tròn hay dài như que?', 'Em nhìn các tế bào dính với nhau thành hình gì: một dây dài hay một đám?'], fact: 'Cầu khuẩn tụ lại thành từng chùm như chùm nho nên được gọi là tụ cầu khuẩn.',
      ask: {
        q: 'Liên cầu khuẩn và tụ cầu khuẩn đều là cầu khuẩn, từng tế bào to gần bằng nhau. Nhìn vào đâu để phân biệt hai tiêu bản?', a: 0,
        o: ['Cách các tế bào xếp với nhau: thành chuỗi hay thành chùm', 'Màu của thuốc nhuộm trên tiêu bản', 'Hình dạng của từng tế bào'],
        whys: ['', 'Hai tiêu bản cùng nhuộm xanh methylene nên cùng một màu xanh.', 'Từng tế bào của cả hai loài đều hình cầu.'],
        e: 'Liên cầu khuẩn nối thành chuỗi, tụ cầu khuẩn tụ thành chùm. Cách xếp là điểm phân biệt hai nhóm cầu khuẩn này dưới kính hiển vi.'
      }
    },
    { kind: 'luteus', sci: 'Micrococcus luteus', vn: 'Tứ cầu khuẩn Micrococcus luteus', rows: [['Hình dạng', MB_SH, 0], ['Cách xếp', MB_AR, 4]], tip: ['Em nhìn từng tế bào: nó gần tròn hay dài như que?', 'Em đếm số tế bào trong mỗi nhóm nhỏ.'], fact: 'Cầu khuẩn xếp thành từng nhóm bốn tế bào nên được gọi là tứ cầu khuẩn.' },
    { kind: 'vibrio', sci: 'Vibrio cholerae', vn: 'Phẩy khuẩn Vibrio cholerae', rows: [['Hình dạng', MB_SH, 2], ['Cách xếp', MB_AR, 0]], tip: ['Em nhìn kĩ một tế bào: thân nó thẳng hay hơi cong?', 'Em nhìn xem các tế bào có dính vào nhau không.'], fact: 'Tế bào hình que hơi cong như dấu phẩy, nên được gọi là phẩy khuẩn. Đây là vi khuẩn gây bệnh tả.' },
    { kind: 'spirillum', sci: 'Spirillum sp.', vn: 'Xoắn khuẩn Spirillum', rows: [['Hình dạng', MB_SH, 3], ['Thân tế bào', MB_BODY, 0]], tip: ['Em nhìn thân tế bào: nó thẳng, cong một lần hay lượn nhiều lần?', 'Em nhìn bề dày của thân và đếm số chỗ lượn.'], fact: 'Thân xoắn, dày và cứng. Loài Spirillum volutans dài 14–60 µm, có từ chưa tới một đến năm vòng xoắn.' },
    { kind: 'treponema', sci: 'Treponema pallidum', vn: 'Xoắn thể Treponema pallidum', dark: true, rows: [['Hình dạng', MB_SH, 3], ['Thân tế bào', MB_BODY, 1]], tip: ['Em nhìn thân tế bào: nó thẳng hay lượn sóng?', 'Em so với xoắn khuẩn ở tiêu bản trước: thân dày hay mảnh, vòng xoắn thưa hay sít?'], fact: 'Thân xoắn rất mảnh: rộng 0,1–0,2 µm, dài 6–15 µm. Đây là vi khuẩn gây bệnh giang mai.' },
    { kind: 'yeast', sci: 'Saccharomyces cerevisiae', vn: 'Nấm men Saccharomyces cerevisiae', obj: 40, rows: [['Hình dạng', ['Hình cầu', 'Hình que dài', 'Hình xoắn'], 0], ['Tế bào nảy chồi', ['Có thấy', 'Không thấy'], 0]], tip: ['Em nhìn đường viền của một tế bào: nó gần tròn hay kéo dài?', 'Em tìm tế bào có một «nụ» nhỏ dính ở một bên.'], fact: 'Nấm men là sinh vật nhân thực đơn bào. Tế bào thường hình cầu, đường kính 3–5 µm, sinh sản bằng nảy chồi. Em đang soi ở vật kính 40×, không cần dầu soi.' },
    { kind: 'amoeba', sci: 'Amoeba proteus', vn: 'Trùng biến hình Amoeba proteus', obj: 10, rows: [['Hình dạng', ['Hình cầu', 'Hình que', 'Không có hình cố định'], 2], ['Khối nhân riêng', ['Thấy rõ', 'Không thấy'], 0]], tip: ['Em so vài cá thể trong thị trường tròn: chúng có cùng một hình không?', 'Em tìm khối bầu dục xanh đậm trong tế bào.'], fact: 'Trùng biến hình là sinh vật nhân thực đơn bào, lúc bò dài 220–760 µm, có một nhân hình đĩa và các chân giả. Em đang soi ở vật kính 10×.' }
  ];
  D({
    id: 'TB12', code: 'TB 1.2', name: 'Quan sát tế bào vi khuẩn', icon: '🦠', grade: 'Sinh học 10 · Tế bào nhân sơ',
    hook: 'Nước dưa chua đục lờ. Trong một giọt nước dưa có rất nhiều tế bào vi khuẩn, nhỏ tới mức phải nhuộm màu và dùng tới vật kính lớn nhất của kính hiển vi mới thấy rõ.',
    goal: 'Em tự làm tiêu bản vết bôi nước dưa nhuộm xanh methylene, soi tới vật kính dầu 100×, rồi quan sát một hộp tiêu bản gồm nhiều loại vi khuẩn, nấm men và trùng biến hình để so hình dạng, cách xếp và kích thước.',
    predict: { q: 'Em dự đoán: so với tế bào biểu bì vảy hành (dài vài trăm micromet), một tế bào vi khuẩn trong nước dưa to cỡ nào?', o: ['Nhỏ hơn hàng trăm lần', 'Nhỏ hơn khoảng hai lần', 'To gần bằng'], a: 0 },
    truth: 'tế bào vi khuẩn chỉ dài vài micromet, nhỏ hơn tế bào vảy hành hàng trăm lần.',
    param: 'Nước dưa cải muối · xanh methylene · kính hiển vi quang học tới vật kính dầu 100× · hộp 11 tiêu bản nhuộm sẵn',
    conclusion: 'Vi khuẩn là tế bào nhân sơ, rất nhỏ (cỡ 1–10 µm), khi nhuộm bắt màu đều và không thấy nhân riêng. Hình dạng (cầu, que, phẩy, xoắn) và cách xếp (đôi, chuỗi, chùm, bốn tế bào) là hai đặc điểm đầu tiên để nhận dạng vi khuẩn. Tế bào nhân thực đơn bào lớn hơn vi khuẩn từ vài lần (nấm men) tới hàng trăm lần (trùng biến hình).',
    note: 'Tất cả mẫu trong thị trường là hình vẽ. Hình dạng, cách xếp và khoảng kích thước lấy theo giáo trình thực hành vi sinh NCSU MB352 (cầu khuẩn 0,5–1,0 µm; trực khuẩn rộng 0,5–1,0 µm, dài 1–4 µm; nấm men 3–5 µm), Wikipedia tiếng Anh (E. coli dài khoảng 2 µm; B. subtilis dài 4–10 µm; T. pallidum dài 6–15 µm, rộng 0,1–0,2 µm), MicrobeWiki (Spirillum volutans dài 14–60 µm) và Siemensma (Amoeba proteus dài 220–760 µm, trung bình 425 µm). Cỡ của từng tế bào để đo (0,8; 2,4; 6,4; 4 và 424 µm) là số minh hoạ nằm trong các khoảng đó. Hệ số của thước thị kính (8; 2; 0,8 µm mỗi vạch) là số tính của kính mô phỏng. Thời gian nhuộm 1–2 phút theo SGK Sinh học 10 Kết nối tri thức.',
    tests: [
      {
        n: 'Làm tiêu bản vết bôi nước dưa', short: 'Làm tiêu bản', label: 'Phần 1/6 · Tiêu bản', say: 'Kéo lọ nước cất tới lam kính để nhỏ một giọt nước cất', hint: 'Kéo lọ nước cất đang sáng thả vào phía trên lam kính',
        custom(api, g, env) {
          pickleJar(api, g, 196, 190); api.text(g, 196, 300, 'Hũ dưa cải muối', fs(17), '#4A6A8A', 800);
          const P = prepScene(api, g, env, { shelf: [{ id: 'nuoc', kind: 'bottle', n: 'Nước cất' }, { id: 'hut', kind: 'pipette', n: 'Ống|nhỏ giọt' }, { id: 'que', kind: 'loop', n: 'Que cấy' }, { id: 'den', kind: 'lamp', n: 'Đèn cồn' }, { id: 'xanh', kind: 'bottle', n: 'Xanh|methylene', c: '#3D6FD6' }, { id: 'giay', kind: 'blot', n: 'Giấy thấm' }] });
          const S = P.S, c = P.c, pc = S.P(S.cu, 0); let film = null, puddle = null;
          const liq = d => d.querySelector('[data-liq]');
          const tw = (ms, f, done) => { const t0 = performance.now(); api.loop((dt, now) => { const k = Math.min(1, (now - t0) / ms); f(k * k * (3 - 2 * k), k); if (k >= 1) { if (done) done(); return false; } }); };
          K.steps(api, env, [
            P.drop('nuoc', 'rgba(150,210,245,.5)', 'Kéo lọ nước cất tới lam kính để nhỏ một giọt nước cất', { dropColor: 'rgba(120,190,240,.9)', effect: () => { film = api.el('ellipse', { cx: pc[0], cy: pc[1], rx: 34, ry: 12, fill: 'rgba(150,210,245,.55)', stroke: 'rgba(90,150,200,.55)', 'stroke-width': 1.5 }, S.lay); } }),
            { drag: P.it.hut, to: [196, 156], r: 84, snap: [218, 128], say: 'Kéo ống nhỏ giọt tới hũ dưa để hút một ít nước dưa', hint: 'Kéo ống nhỏ giọt đang sáng thả vào hũ dưa', run(next, d) { const q = liq(d); if (q) q.setAttribute('fill', 'rgba(200,188,104,.95)'); NL.audio.play('pop'); api.wait(0.4, next); } },
            {
              drag: P.it.hut, to: [c[0], c[1] - 56], r: 88, snap: [c[0] + 24, c[1] - 62], say: 'Kéo ống nhỏ giọt tới lam kính: nhỏ một giọt nước dưa vào giọt nước cất', hint: 'Kéo ống nhỏ giọt thả vào phía trên giọt nước trên lam', run(next, d) {
                A.drop(api, S.g, pc[0], pc[1] - 44, pc[1] - 4, 'rgba(196,184,104,.95)', () => { film.setAttribute('fill', 'rgba(210,202,140,.66)'); film.setAttribute('stroke', 'rgba(150,140,80,.55)'); const q = liq(d); if (q) q.setAttribute('fill', 'rgba(0,0,0,0)'); NL.audio.play('pop'); env.obs('Giọt dịch trên lam', 'Giọt nước cất đục nhẹ sau khi thêm một giọt nước dưa'); P.back(d, next); });
              }
            },
            {
              drag: P.it.que, to: [c[0], c[1] - 30], r: 88, snap: [c[0] - 8, c[1] - 34], say: 'Kéo que cấy tới giọt dịch và dàn mỏng thành một vết bôi', hint: 'Kéo que cấy đang sáng thả vào giọt dịch trên lam', run(next, d) {
                const F = env.F, hx = d._hx, hy = d._hy;
                tw(1500, (e, k) => { film.setAttribute('rx', 34 + 34 * e); film.setAttribute('ry', 12 + 9 * e); film.setAttribute('fill', `rgba(210,202,140,${(0.66 - 0.26 * e).toFixed(2)})`); api.place(d, F.X(hx + Math.sin(k * 16) * 26), F.Y(hy)); }, () => { api.place(d, F.X(hx), F.Y(hy)); NL.audio.play('pop'); P.back(d, next); });
              }
            },
            {
              run(next) {
                env.say('Để vết bôi khô tự nhiên trong không khí'); env.hint('Chờ tới khi vết bôi khô hẳn');
                tw(2600, e => { film.setAttribute('fill', `rgba(${Math.round(210 + 18 * e)},${Math.round(202 + 20 * e)},${Math.round(140 + 60 * e)},${(0.4 + 0.2 * e).toFixed(2)})`); film.setAttribute('stroke', `rgba(150,140,80,${(0.55 - 0.3 * e).toFixed(2)})`); }, () => { film.setAttribute('stroke-dasharray', '3 3'); env.obs('Vết bôi', 'Khô thành một lớp mỏng, mờ trên lam'); api.wait(0.4, next); });
              }
            },
            {
              ask: {
                n: 'Cố định vết bôi', q: 'Vết bôi đã khô hẳn. Trước khi nhỏ thuốc nhuộm, em làm gì?', o: [
                  { t: 'Hơ nhanh lam 2–3 lượt phía trên ngọn lửa đèn cồn', ok: true, good: 'Hơ nhanh làm tế bào chết và dính chặt vào lam kính, nên vết bôi không trôi mất khi nhuộm và rửa. Việc này gọi là cố định vết bôi.' },
                  { t: 'Nhỏ thuốc nhuộm ngay, không cần hơ', bad: 'Vết bôi chưa được cố định: khi rửa thuốc nhuộm, tế bào trôi theo nước. Soi dưới kính chỉ thấy một thị trường trống.', sub: 'Hơ nhanh lam 2–3 lượt phía trên ngọn lửa trước khi nhuộm.', pic: () => SC.stillImg(MB_EMPTY, { obj: 40, px: 300 }, 150) },
                  { t: 'Giữ lam thật lâu trong ngọn lửa cho chắc', bad: 'Hơ quá nóng làm tế bào vỡ hoặc biến dạng, em sẽ không còn thấy đúng hình dạng của vi khuẩn.', sub: 'Chỉ hơ nhanh 2–3 lượt: hơ xong, lam chỉ ấm tay.' }]
              }
            },
            {
              drag: P.it.den, to: [c[0], c[1] + 20], r: 96, snap: [c[0] + 6, 446], say: 'Kéo đèn cồn tới chỗ lam kính để hơ nhanh lam 3 lượt phía trên ngọn lửa', hint: 'Kéo đèn cồn đang sáng thả vào chỗ lam kính', run(next, d) {
                const x0 = S.g._x, y0 = S.g._y; P.cap.style.display = 'none';
                tw(420, e => api.place(S.g, x0, y0 - 98 * e), () => tw(2100, (e, k) => api.place(S.g, x0 + Math.sin(k * Math.PI * 6) * 74, y0 - 98), () => tw(420, e => api.place(S.g, x0, y0 - 98 * (1 - e)), () => { film.setAttribute('fill', 'rgba(232,226,204,.66)'); NL.audio.play('ting'); env.obs('Cố định', 'Hơ nhanh lam 3 lượt phía trên ngọn lửa'); P.back(d, () => { P.cap.style.display = ''; next(); }); })));
              }
            },
            P.drop('xanh', 'rgba(47,98,201,.8)', 'Kéo lọ xanh methylene tới nhỏ thuốc nhuộm phủ kín vết bôi', { dropColor: '#2F62C9', effect: () => { puddle = api.el('ellipse', { cx: pc[0], cy: pc[1], rx: 72, ry: 23, fill: 'rgba(47,98,201,.84)', stroke: 'rgba(30,60,140,.6)', 'stroke-width': 1.5 }, S.lay); } }),
            { wait: { total: 120, unit: 'phút', label: 'Nhuộm', say: 'Chờ 1–2 phút cho thuốc nhuộm ngấm vào tế bào (đang tua nhanh)', at: [330, 96] } },
            {
              drag: P.it.nuoc, to: [c[0] - 30, c[1] - 76], r: 92, snap: [c[0] - 44, c[1] - 104], say: 'Kéo lọ nước cất tới rửa nhẹ, tới khi nước chảy ra hết màu xanh', hint: 'Kéo lọ nước cất thả vào phía trên vết bôi', run(next, d) {
                const run1 = n => A.drop(api, S.g, pc[0] - 46 + n * 10, pc[1] - 76, pc[1] - 6, 'rgba(120,190,240,.9)', () => { if (n < 3) run1(n + 1); });
                run1(0);
                const stream = api.el('polygon', { points: '', fill: 'rgba(70,120,220,.5)' }, S.lay);
                tw(2400, (e, k) => {
                  puddle.setAttribute('rx', 72 * (1 - 0.9 * e)); puddle.setAttribute('ry', 23 * (1 - 0.9 * e)); puddle.setAttribute('cx', pc[0] + 66 * e); puddle.setAttribute('opacity', 1 - e);
                  const u1 = S.cu + 150, a = S.P(S.cu + 30, -8), b = S.P(u1, -6), cc = S.P(u1, 10), dd = S.P(S.cu + 30, 10); stream.setAttribute('points', [a, b, cc, dd].map(p => p.join(',')).join(' ')); stream.setAttribute('opacity', Math.sin(Math.min(1, k * 1.15) * Math.PI) * 0.8);
                  film.setAttribute('fill', `rgba(${Math.round(232 - 140 * e)},${Math.round(226 - 90 * e)},${Math.round(204 + 14 * e)},${(0.66 - 0.2 * e).toFixed(2)})`);
                }, () => { stream.remove(); puddle.remove(); film.setAttribute('stroke', 'rgba(60,100,190,.5)'); NL.audio.play('pop'); env.obs('Sau khi rửa', 'Nước rửa hết màu; vết bôi còn lại màu xanh nhạt'); P.back(d, next); });
              }
            },
            P.tool('giay', [c[0] + 96, c[1] + 4], 'Kéo giấy thấm tới thấm khô nước quanh vết bôi', done => { NL.audio.play('pop'); api.wait(0.9, done); })
          ], () => env.finish('Tiêu bản vết bôi nước dưa đã nhuộm xong'));
        }
      },
      {
        n: 'Soi vết bôi tới vật kính dầu 100×', short: 'Soi tới 100×', label: 'Phần 2/6 · Soi tới 100×', say: 'Kéo tiêu bản vết bôi nước dưa đặt lên bàn kính', hint: 'Kéo tiêu bản đang sáng thả lên bàn kính, giữa hai kẹp',
        custom(api, g, env) {
          const spec = microSpec(env, 'lactic');
          const T = scopeScene(api, g, env, { spec, objs: [4, 10, 40, 100], startObj: 4, tint: 'rgba(70,120,205,.55)' }), C = T.C, V = T.V, M = T.M;
          M.setObj(100); M.setObj(4); V.set({ x: 140, y: -90 });
          const oil = env.item(112, 76, d => K.art.bottle(api, d, 'Dầu soi', 'rgba(236,206,110,.92)'), 0.9); oil.style.display = 'none';
          K.steps(api, env, [
            T.place('Kéo tiêu bản vết bôi nước dưa đặt lên bàn kính, giữa hai kẹp giữ lam'),
            T.focus('Vật kính 4× đang ở vị trí soi. Kéo thanh «Ốc chỉnh thô» tới khi vết bôi màu xanh nhạt hiện rõ'),
            T.obj(10), T.focus(), T.obj(40), T.focus(),
            formStep(api, env, C, {
              title: 'Vết bôi nước dưa ở vật kính 40×', head: ['Điều cần ghi', 'Em thấy'], rows: [
                ['Trong thị trường có', { pick: ['Tế bào lớn, có nhân', 'Nhiều chấm xanh li ti', 'Không có gì'], a: 1 }],
                ['Hình dạng từng tế bào', { pick: ['Đã thấy rõ', 'Chưa thấy rõ'], a: 1 }]],
              why: r => ['Em nhìn thị trường: các vật màu xanh ở đó lớn hay nhỏ, nhiều hay ít?', 'Em thử nhìn một chấm xanh: em có nói chắc được nó tròn hay dài không?'][r]
            }, () => env.obs('Vết bôi ở vật kính 40×', 'Nhiều chấm xanh li ti, chưa thấy rõ hình dạng từng tế bào')),
            {
              run(next) {
                C.show(false); env.decide({
                  n: 'Chuyển sang vật kính 100×', q: 'Ở vật kính 40×, vi khuẩn vẫn quá nhỏ. Trước khi xoay vật kính 100× vào, em làm gì?', o: [
                    { t: 'Nhỏ một giọt dầu soi lên tiêu bản rồi xoay vật kính 100× vào', ok: true, good: 'Vật kính 100× là vật kính dầu. Dầu soi có chiết suất bằng thuỷ tinh nên ánh sáng đi từ lam kính vào vật kính ít bị bẻ lệch và ít mất đi; nhờ đó ảnh mới rõ.' },
                    { t: 'Xoay vật kính 100× vào luôn, không cần gì thêm', bad: 'Không có dầu soi thì giữa tiêu bản và vật kính là không khí. Ánh sáng bị bẻ lệch nhiều khi ra khỏi thuỷ tinh, nên ảnh ở vật kính 100× mờ và không chỉnh nét được.', sub: 'Vật kính 100× phải được nhúng trong một giọt dầu soi.' },
                    { t: 'Nhỏ dầu soi rồi tiếp tục soi bằng vật kính 40×', bad: 'Dầu soi chỉ dùng cho vật kính 100×. Dầu dính vào vật kính khác làm ảnh ở vật kính đó mờ và méo.', sub: 'Nhỏ dầu soi rồi xoay vật kính 100× vào.' }]
                }, () => { C.show(true); next(); });
              }
            },
            {
              drag: () => oil, before: d => { d.style.display = ''; }, to: [122, 358], r: 84, say: 'Kéo lọ dầu soi tới tiêu bản trên bàn kính để nhỏ một giọt dầu', hint: 'Kéo lọ dầu soi đang sáng thả vào tiêu bản trên bàn kính', run(next, d) {
                M.oil(true); NL.audio.play('pop'); C.note('Đã có giọt dầu soi trên tiêu bản'); env.move(d, 112, 76, 420, next);
              }
            },
            T.obj(100, 'Chạm nút «100×» để xoay vật kính dầu vào giọt dầu'), T.focus(),
            { run(next) { env.obs('Vết bôi ở vật kính 100×', 'Ảnh nét: những que xanh rất nhỏ nằm rải rác'); next(); } }
          ], () => env.finish('Ảnh đã nét ở vật kính dầu 100×'));
        }
      },
      {
        n: 'Quan sát vi khuẩn trong nước dưa', short: 'Vi khuẩn nước dưa', label: 'Phần 3/6 · Nước dưa', say: 'Đọc thẻ hướng dẫn rồi quan sát khung phóng to', hint: 'Bấm «Đã hiểu» để bắt đầu',
        custom(api, g, env) {
          const spec = microSpec(env, 'lactic'), Z = zoomScene(api, g, env, { spec, obj: 100, x: 140, y: -90 }), B = Z.B, V = Z.V;
          const LBL = [{ k: 'single', n: 'Trực khuẩn đứng riêng', ask: 'một tế bào hình que đứng riêng' }, { k: 'chain', n: 'Chuỗi trực khuẩn', ask: 'một chuỗi gồm vài tế bào hình que nối nhau' }];
          K.steps(api, env, [
            { info: { k: 'Vì sao có khung phóng to?', t: 'Qua thị kính, mắt em thấy thị trường rất rộng. Màn hình thì nhỏ, nên trong vòng tròn «Toàn thị trường» vi khuẩn chỉ là những vạch li ti. Khung bên phải vẽ to đúng vùng nằm trong ô nét đứt ở giữa thị trường.', sub: 'Kéo ngay trong khung phóng to để đẩy lam sang chỗ khác.' } },
            {
              run(next) {
                let i = 0;
                const one = () => {
                  if (i >= LBL.length) { B.tapHandler = null; env.auto(null); api.wait(0.6, next); return; }
                  const L = LBL[i]; env.say(`Gắn nhãn ${i + 1}/${LBL.length} · Chạm vào ${L.ask} trong khung phóng to`); env.hint('Chạm vào tế bào trong khung phóng to; kéo trong khung nếu muốn xem chỗ khác');
                  B.tapHandler = pt => {
                    const h = spec.pick(pt.x, pt.y, 11 / B.kb());
                    if (h && h.k === L.k) { V.mark(h.x, h.y, L.n); NL.audio.play('pop'); i++; one(); }
                    else { env.miss(); env.toast(!h ? 'Chưa trúng tế bào nào. Em chạm vào một que màu xanh nhé.' : h.k === 'single' ? 'Chỗ em vừa chạm là một tế bào đứng riêng. Em tìm chỗ có vài tế bào nối đuôi nhau.' : 'Chỗ em vừa chạm là một chuỗi tế bào. Em tìm một tế bào nằm riêng một mình.'); }
                  };
                  env.auto(() => { const q = spec.find(L.k, V); if (!q) return false; V.set({ x: q[0] + 5, y: q[1] + 3 }); B.tapHandler({ x: q[0], y: q[1] }); return 'label'; });
                };
                one();
              }
            },
            {
              run(next) {
                env.say('Ghi điều em thấy vào bảng ở khung bên phải'); env.hint('Chọn từng ô rồi bấm «Kiểm tra»');
                K.form(api, env, {
                  title: 'Vi khuẩn nước dưa · 100×', head: ['Đặc điểm', 'Em thấy'], rows: [
                    ['Hình dạng', { pick: ['Hình cầu', 'Hình que', 'Hình xoắn'], a: 1 }],
                    ['Cách xếp', { pick: ['Tụ thành chùm', 'Riêng lẻ, chuỗi ngắn', 'Từng bốn tế bào'], a: 1 }],
                    ['Khối nhân riêng', { pick: ['Thấy rõ', 'Không thấy'], a: 1 }]],
                  why: r => ['Em nhìn một tế bào trong khung phóng to: nó tròn hay dài?', 'Em nhìn hai nhãn em vừa gắn: các tế bào nằm thế nào?', 'Em nhìn bên trong một tế bào: cả tế bào một màu xanh đều, hay có một khối đậm hơn nằm riêng?'][r]
                }, (vals, card) => api.wait(0.8, () => { card.remove(); env.obs('Vi khuẩn trong nước dưa ở 100×', 'Hình que · riêng lẻ hoặc nối thành chuỗi ngắn · không thấy khối nhân riêng'); next(); }));
              }
            },
            {
              run(next) {
                env.say('Từ tiêu bản vừa soi, em rút ra kết luận'); env.hint('Trả lời câu hỏi kết luận ở khung bên phải');
                const f = {
                  q: 'So với tế bào biểu bì vảy hành, tế bào vi khuẩn trong nước dưa khác ở điểm nào?', a: 0,
                  o: ['Nhỏ hơn rất nhiều và không thấy khối nhân riêng', 'Lớn hơn và có nhiều nhân', 'To gần bằng, chỉ khác màu thuốc nhuộm'],
                  whys: ['', 'Phải dùng tới vật kính 100× mới thấy rõ hình vi khuẩn, còn tế bào vảy hành thấy rõ ngay ở vật kính 10×.', 'Tế bào vảy hành dài vài trăm micromet; vi khuẩn trong nước dưa chỉ dài vài micromet.'],
                  e: 'Vi khuẩn nhỏ hơn tế bào vảy hành hàng trăm lần. Khi nhuộm, cả tế bào vi khuẩn bắt màu đều, không có khối nhân nằm riêng như ở tế bào vảy hành.'
                };
                env.ask(f, '🧠 Kết luận', () => {
                  env.concl(f.o[0]);
                  env.card({ kicker: '🦠 Tế bào nhân sơ', text: 'Vi khuẩn là tế bào nhân sơ: vật chất di truyền nằm ở vùng nhân, chưa có màng nhân bao quanh. Vì vậy dưới kính hiển vi quang học em không thấy một khối nhân riêng như ở tế bào thực vật và động vật.', sub: 'Trong dưa cải đã chua, vi khuẩn lactic hình que chiếm đa số (trên 70% ở một nghiên cứu về dưa cải muối).', btn: 'Đã hiểu ➜' }, next);
                });
              }
            }
          ], () => env.finish('Em đã quan sát xong vi khuẩn trong nước dưa'));
        }
      },
      {
        n: 'Hộp tiêu bản: nhiều hình dạng vi khuẩn', short: 'Hộp tiêu bản', label: 'Phần 4/6 · Hộp tiêu bản', say: 'Đọc thẻ hướng dẫn rồi quan sát từng tiêu bản', hint: 'Bấm «Đã hiểu» để bắt đầu',
        custom(api, g, env) {
          const N = MB_BOX.length, Z = zoomScene(api, g, env, { spec: microSpec(env, MB_BOX[0].kind), obj: 100, x: 30, y: 20 });
          const DARK = {
            n: 'Tiêu bản gần như trống', q: 'Ở nền sáng, tiêu bản này gần như trống. Em làm gì để thấy vi khuẩn?', o: [
              { t: 'Chuyển kính sang soi nền đen', ok: true, good: 'Dưới kính hiển vi quang học, xoắn thể này chỉ thấy được khi soi nền đen: nền thị trường tối, còn tế bào hiện lên sáng.' },
              { t: 'Tăng đèn lên sáng hết cỡ', bad: 'Tế bào chỉ rộng 0,1–0,2 µm nên trên nền sáng vẫn không thấy được, dù đèn sáng tới đâu.', sub: 'Chuyển sang soi nền đen.' },
              { t: 'Đổi về vật kính 4×', bad: 'Vật kính nhỏ cho ảnh của tế bào còn nhỏ hơn nữa; em sẽ càng không thấy gì.', sub: 'Giữ vật kính 100× và chuyển sang soi nền đen.' }]
          };
          const list = [{ info: { k: 'Hộp tiêu bản nhuộm sẵn', t: `Tiêu bản nước dưa em vừa làm cho thấy trực khuẩn. Trong hộp còn ${N} tiêu bản nhuộm sẵn của các vi sinh vật khác. Mỗi tiêu bản đã được đặt lên kính và chỉnh nét ở vật kính ghi trên nhãn.`, sub: 'Với mỗi tiêu bản: quan sát khung phóng to, kéo trong khung để đẩy lam, rồi chọn điều em thấy.' } }];
          MB_BOX.forEach((s, i) => {
            const ob = s.obj || 100, x0 = s.kind === 'amoeba' ? 0 : 30, y0 = s.kind === 'amoeba' ? 0 : 20;
            list.push({ run(next) { Z.show(microSpec(env, s.kind), ob, x0, y0, false); NL.audio.play('drop'); env.say(`Tiêu bản ${i + 1}/${N} · ${s.sci} · vật kính ${ob}×`); api.wait(0.5, next); } });
            if (s.dark) list.push({ run(next) { env.decide(DARK, () => { Z.show(microSpec(env, s.kind), ob, x0, y0, true); NL.audio.play('ting'); api.wait(0.5, next); }); } });
            list.push({
              run(next) {
                env.say(`Tiêu bản ${i + 1}/${N} · ${s.sci} · vật kính ${ob}×: quan sát rồi điền bảng`); env.hint('Kéo ngay trong khung phóng to để đẩy lam sang chỗ khác; chọn từng ô rồi bấm «Kiểm tra»');
                K.form(api, env, { title: `${i + 1}/${N} · ${s.sci}`, head: ['Đặc điểm', 'Em thấy'], rows: s.rows.map(r => [r[0], { pick: r[1], a: r[2] }]), why: r => s.tip[r] },
                  (vals, card) => api.wait(0.6, () => { card.remove(); env.obs(s.vn, vals.map(v => v[1]).join(' · ')); env.card({ kicker: '🔎 ' + s.vn, text: s.fact, btn: i < N - 1 ? 'Tiêu bản tiếp ➜' : 'Đã hiểu ➜' }, next); }));
              }
            });
            if (s.ask) list.push({ run(next) { env.say('Em vừa soi hai nhóm cầu khuẩn. Trả lời câu hỏi ở khung bên phải'); env.ask(s.ask, '🧠 So sánh', next); } });
          });
          list.push({ info: { k: 'Hình dạng và cách xếp', t: 'Hình dạng tế bào (cầu, que, phẩy, xoắn) và cách các tế bào xếp với nhau (đôi, chuỗi, chùm, bốn tế bào) là hai đặc điểm đầu tiên dùng để nhận dạng vi khuẩn dưới kính hiển vi.', sub: 'Nấm men và trùng biến hình là tế bào nhân thực: lớn hơn hẳn, và ở trùng biến hình em thấy rõ một khối nhân.' } });
          K.steps(api, env, list, () => { env.concl('Hình dạng và cách xếp là hai đặc điểm đầu tiên để nhận dạng vi khuẩn'); env.finish(`Em đã quan sát xong ${N} tiêu bản trong hộp`); });
        }
      },
      {
        n: 'Đo kích thước bằng thước thị kính', short: 'Đo kích thước', label: 'Phần 5/6 · Đo', say: 'Đọc thẻ hướng dẫn rồi đo lần lượt năm mẫu', hint: 'Bấm «Đã hiểu» để bắt đầu',
        custom(api, g, env) {
          const MS = [
            { kind: 'aureus', n: 'Tụ cầu khuẩn', obj: 100, t0: 20, what: 'một tế bào tụ cầu khuẩn' },
            { kind: 'ecoli', n: 'E. coli', obj: 100, t0: 10, what: 'một tế bào E. coli' },
            { kind: 'subtilis', n: 'B. subtilis', obj: 100, t0: 15, what: 'một tế bào B. subtilis' },
            { kind: 'yeast', n: 'Nấm men', obj: 40, t0: 30, what: 'một tế bào nấm men' },
            { kind: 'amoeba', n: 'Trùng biến hình', obj: 10, t0: 20, what: 'một con trùng biến hình' }];
          const UM = { 10: 8, 40: 2, 100: 0.8 }, sp0 = microSpec(env, MS[0].kind);
          const M = measureScene(api, g, env, { spec: sp0, obj: 100, round: true, x: 0, y: 0 }), V = M.V, size = env.store.mbSize = {};
          const items = MS.map((m, i) => {
            const sp = microSpec(env, m.kind), t = sp.target, um = UM[m.obj], hy = m.kind === 'amoeba' ? 90 : m.kind === 'yeast' ? 1.9 : 0.7;
            return {
              a: t.a, b: t.b, y: t.y, t0: m.t0, um, box: [t.b, t.y - hy, t.a, t.y + hy], title: `${i + 1}/5 · ${m.n} · ${m.obj}×`, note: `Vật kính ${m.obj}×: mỗi vạch ứng với ${vn(um)} µm.`,
              before() { V.set({ spec: sp, obj: m.obj, x: t.a + 6 * um, y: t.y }); M.B1.redraw(); M.B2.redraw(); }, m
            };
          });
          K.steps(api, env, [{ info: { k: 'Thước thị kính ở ba vật kính', t: 'Thước thị kính của kính này đã được hiệu chuẩn như ở bài TB 1\u20245: mỗi vạch ứng với 8 µm ở vật kính 10×, 2 µm ở vật kính 40× và 0,8 µm ở vật kính 100×.', sub: 'Kích thước thật = (vạch mép phải − vạch mép trái) × số micromet của một vạch. Vật được đo là vật được tô vàng.' } }].concat(measureSteps(api, env, M, items, {
            what: 'Kích thước', say: (i, t0, it) => `Mẫu ${i + 1}/5 · ${it.m.n}: mép trái ở vạch ${t0}. Đọc vạch ở mép phải rồi tính kích thước`, hint: 'Đọc vạch ở mép phải của vật được tô vàng, trong khung phóng to',
            why: 'Em nhìn mép phải của vật được tô vàng trong khung phóng to: nó nằm ở vạch thứ mấy?',
            got: (i, t0, tr, v, it) => { size[it.m.kind] = v; env.obs(`Kích thước · ${it.m.n}`, `vật kính ${it.m.obj}×: từ vạch ${t0} đến vạch ${tr} → ${vn(v)} µm`); }
          })), () => env.finish('Em đã đo xong năm mẫu'));
        }
      },
      {
        n: 'Xếp các tế bào lên trục kích thước', short: 'Trục kích thước', label: 'Phần 6/6 · So cỡ', say: 'Kéo từng thẻ tới đúng vị trí của nó trên trục kích thước', hint: 'Đầu nhọn của thẻ chỉ vào chỗ thẻ sẽ cắm trên trục',
        custom(api, g, env) {
          const sz = Object.assign({ aureus: 0.8, ecoli: 2.4, subtilis: 6.4, yeast: 4, amoeba: 424 }, env.store.mbSize || {});
          const IT = [{ k: 'aureus', n: 'Tụ cầu khuẩn', c: '#2F63C8' }, { k: 'ecoli', n: 'E. coli', c: '#2F63C8' }, { k: 'subtilis', n: 'B. subtilis', c: '#2F63C8' }, { k: 'yeast', n: 'Nấm men', c: '#C2742A' }, { k: 'amoeba', n: 'Trùng biến hình', c: '#C2742A' }];
          const X0 = 110, D = 150, AY = 262, X = v => X0 + (Math.log10(v) + 1) * D;
          env.fit([40, 20, 780, 344], 'full');   // cảnh thấp và rộng để vừa màn hình điện thoại nằm ngang; tên cảnh đã có ở dòng hướng dẫn nên không viết lại
          api.el('line', { x1: X(0.1) - 14, y1: AY, x2: X(1000) + 22, y2: AY, stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
          [0.1, 1, 10, 100, 1000].forEach(v => { api.el('line', { x1: X(v), y1: AY - 16, x2: X(v), y2: AY + 16, stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round' }, g); api.text(g, X(v), AY + 42, vn(v) + ' µm', 18, INK, 800); for (let m = 2; m <= 9 && v < 1000; m++) api.el('line', { x1: X(v * m), y1: AY - (m === 5 ? 11 : 7), x2: X(v * m), y2: AY, stroke: INK, 'stroke-width': m === 5 ? 2.6 : 1.8 }, g); });
          api.text(g, 410, AY + 70, 'Trục kích thước: mỗi vạch lớn gấp 10 lần vạch lớn trước nó · 1000 µm = 1 mm', 15, '#4A6A8A', 800);
          const chip = (m, x, y) => env.item(x, y, e => {
            api.el('path', { d: 'M-62 -66 L62 -66 Q70 -66 70 -58 L70 -24 Q70 -16 62 -16 L10 -16 L0 -2 L-10 -16 L-62 -16 Q-70 -16 -70 -24 L-70 -58 Q-70 -66 -62 -66 Z', fill: '#fff', stroke: m.c, 'stroke-width': 3, 'stroke-linejoin': 'round' }, e);
            api.text(e, 0, -44, m.n, 15.5, INK, 800); api.text(e, 0, -24, vn(sz[m.k]) + ' µm', 14.5, m.c, 800);
          }, 1);
          const order = shuffle(IT.slice()), chips = {}; order.forEach((m, j) => { chips[m.k] = chip(m, 118 + j * 146, 96); });
          const LX = {}; IT.slice().sort((a, b) => sz[a.k] - sz[b.k]).forEach((m, j) => { LX[m.k] = 118 + j * 146; });   // nhãn xếp một hàng theo thứ tự cỡ, nối với chỗ cắm bằng đường chéo nên không đè nhau
          K.steps(api, env, IT.map((m, i) => ({
            drag: chips[m.k], to: [X(sz[m.k]), AY - 6], r: 28, snap: [X(sz[m.k]), AY - 4], say: `Thẻ ${i + 1}/5 · Kéo thẻ «${m.n} · ${vn(sz[m.k])} µm» tới đúng chỗ của ${vn(sz[m.k])} µm trên trục`, hint: `Tìm hai vạch lớn kẹp hai bên số ${vn(sz[m.k])} rồi đặt đầu nhọn của thẻ vào giữa chúng cho đúng chỗ`, run(next, d) {
              d.style.display = 'none'; const x = X(sz[m.k]), lx = LX[m.k], top = AY - 100;
              api.el('line', { x1: x, y1: AY - 5, x2: lx, y2: top + 22, stroke: m.c, 'stroke-width': 2.4 }, g); api.el('circle', { cx: x, cy: AY, r: 6.5, fill: m.c, stroke: '#fff', 'stroke-width': 2 }, g);
              const w = 138; api.el('rect', { x: lx - w / 2, y: top - 26, width: w, height: 48, rx: 8, fill: '#fff', stroke: m.c, 'stroke-width': 2.4 }, g); api.text(g, lx, top - 5, m.n, 15.5, INK, 800); api.text(g, lx, top + 14, vn(sz[m.k]) + ' µm', 14.5, m.c, 800);
              NL.audio.play('drop'); api.wait(0.35, next);
            }
          })).concat([{
            run(next) {
              env.obs('Trục kích thước', IT.slice().sort((a, b) => sz[a.k] - sz[b.k]).map(m => `${m.n} ${vn(sz[m.k])} µm`).join(' < '));
              env.say('Nhìn trục kích thước rồi trả lời câu hỏi ở khung bên phải'); env.hint('So hai số đo của trùng biến hình và E. coli'); env.refit('panel', true);
              const f = {
                q: `Trùng biến hình dài ${vn(sz.amoeba)} µm, một tế bào E. coli dài ${vn(sz.ecoli)} µm. Trùng biến hình dài gấp khoảng bao nhiêu lần tế bào E. coli?`, a: 2,
                o: ['Khoảng 2 lần', 'Khoảng 20 lần', 'Khoảng 200 lần'], keep: true,
                whys: ['Em chia thử: 424 ÷ 2,4 lớn hơn 2 rất nhiều.', 'Em chia thử: 424 ÷ 2,4 lớn hơn 20 nhiều.', ''],
                e: `${vn(sz.amoeba)} ÷ ${vn(sz.ecoli)} ≈ ${Math.round(sz.amoeba / sz.ecoli)}, tức là gần 200 lần. Trên trục, hai thẻ cách nhau hơn hai vạch lớn: hơn 100 lần.`
              };
              env.ask(f, '🧠 So cỡ', () => {
                env.calc('Trùng biến hình so với E. coli', `${vn(sz.amoeba)} ÷ ${vn(sz.ecoli)} ≈ ${Math.round(sz.amoeba / sz.ecoli)} lần`);
                env.card({ kicker: '📏 Nhân sơ và nhân thực trên cùng một trục', text: 'Ba vi khuẩn em đo đều nằm trong khoảng 1–10 µm. Hai tế bào nhân thực đơn bào lớn hơn: nấm men lớn hơn một tế bào E. coli vài lần, còn trùng biến hình lớn hơn tới hàng trăm lần.', sub: 'Vì vậy trùng biến hình thấy rõ ở vật kính 10×, nấm men cần vật kính 40×, còn vi khuẩn cần tới vật kính dầu 100×.', btn: 'Đã hiểu ➜' }, next);
              }, true);
            }
          }]), () => { env.concl('Vi khuẩn nhỏ hơn tế bào nhân thực đơn bào từ vài lần tới hàng trăm lần'); env.finish('Em đã xếp xong trục kích thước'); });
        }
      }
    ]
  });

  // =====================================================================================================
  // CÂU HỎI ÔN (mỗi bài 10 câu, web rút 4 câu mỗi lần)
  // =====================================================================================================
  NL.QUIZ = NL.QUIZ || {};
  NL.QUIZ.TB11 = [
    { q: 'Một kính hiển vi có thị kính 10× và đang dùng vật kính 40×. Độ phóng đại của kính lúc này là bao nhiêu lần?', o: ['400 lần', '50 lần', '30 lần', '4000 lần'], a: 0, e: 'Độ phóng đại của kính bằng độ phóng đại của thị kính nhân với độ phóng đại của vật kính: 10 × 40 = 400 lần.', h: 'Em nhân hai con số ghi trên thị kính và trên vật kính với nhau.' },
    { q: 'Khi bắt đầu tìm mẫu trên một tiêu bản bằng kính hiển vi quang học, nên dùng vật kính nào trước?', o: ['Vật kính 4×', 'Vật kính 40×', 'Vật kính 100×', 'Vật kính nào cũng như nhau'], a: 0, e: 'Vật kính 4× cho vùng nhìn thấy rộng nhất nên dễ tìm mẫu nhất. Tìm thấy rồi mới chuyển dần sang vật kính lớn hơn.', h: 'Vật kính nào cho thấy vùng rộng nhất của tiêu bản?' },
    { q: 'Chữ «e» đặt xuôi trên bàn kính sẽ hiện ra thế nào khi nhìn qua thị kính của kính hiển vi quang học?', o: ['Quay 180° so với chữ trên lam kính', 'Giống hệt chữ trên lam kính, chỉ to hơn', 'Chỉ đảo trái sang phải', 'Chỉ lộn trên xuống dưới'], a: 0, e: 'Ảnh trong kính hiển vi quang học quay 180° so với vật: vừa lộn trên xuống dưới, vừa đảo trái sang phải.', h: 'Em nhớ lại chữ «e» trong thị trường: bụng chữ mở về bên nào, nét ngang nằm ở nửa nào?' },
    { q: 'Đang nhìn qua thị kính, một bạn đẩy lam kính sang phải. Ảnh của mẫu trong thị trường chạy về phía nào?', o: ['Sang trái', 'Sang phải', 'Lên trên', 'Đứng yên'], a: 0, e: 'Ảnh trong kính quay 180° so với vật, nên lam kính đi về phía nào thì ảnh chạy về phía ngược lại.', h: 'Ảnh luôn chạy ngược chiều đẩy lam.' },
    { q: 'Khi đang soi ở vật kính 40×, phải chỉnh nét bằng ốc nào của kính hiển vi?', o: ['Ốc chỉnh tinh', 'Ốc chỉnh thô', 'Mâm xoay', 'Kẹp giữ lam kính'], a: 0, e: 'Vật kính 40× nằm rất sát lamen. Ốc chỉnh tinh nâng hạ bàn kính từng chút một nên không làm vật kính chạm vào tiêu bản.', h: 'Ốc nào nâng hạ bàn kính rất ít mỗi lần vặn?' },
    { q: 'Chuyển từ vật kính 4× sang vật kính 40× thì vùng nhìn thấy trên tiêu bản thay đổi thế nào?', o: ['Hẹp lại', 'Rộng ra', 'Không đổi', 'Rộng gấp 10 lần'], a: 0, e: 'Độ phóng đại càng lớn thì vùng nhìn thấy càng hẹp: ở 4× thấy cả chữ «e», ở 40× chỉ còn một mảng mực.', h: 'Em nhớ lại: ở vật kính nào em còn thấy được cả chữ «e»?' },
    { q: 'Bộ phận nào của kính hiển vi được xoay để đổi từ vật kính này sang vật kính khác?', o: ['Mâm xoay', 'Thị kính', 'Bàn kính', 'Ốc chỉnh tinh'], a: 0, e: 'Các vật kính được gắn trên mâm xoay; xoay mâm thì vật kính khác đi vào vị trí soi.', h: 'Bộ phận này là một cái đĩa gắn cả ba vật kính.' },
    { q: 'Giữ nguyên độ sáng của đèn, thị trường khi soi ở vật kính 40× so với khi soi ở vật kính 4× sáng hay tối hơn?', o: ['Tối hơn', 'Sáng hơn', 'Sáng như nhau', 'Lúc sáng hơn, lúc tối hơn'], a: 0, e: 'Độ sáng của ảnh giảm nhanh khi độ phóng đại tăng, nên ở vật kính lớn thị trường tối đi nếu không tăng ánh sáng.', h: 'Em nhớ lại nền thị trường ở lần soi cuối cùng.' },
    { q: 'Vì sao phải đưa chi tiết cần xem vào giữa thị trường trước khi chuyển sang vật kính lớn hơn?', o: ['Vì vật kính lớn hơn chỉ cho thấy một vùng hẹp ở giữa', 'Vì ở giữa thị trường ảnh không bị quay 180°', 'Vì mép thị trường làm vỡ lamen', 'Vì vật kính lớn không dùng được ốc chỉnh tinh'], a: 0, e: 'Tăng độ phóng đại thì vùng nhìn thấy hẹp lại quanh tâm; chi tiết nằm ở mép thị trường sẽ lọt ra ngoài.', h: 'Vùng nhìn thấy rộng hay hẹp đi khi tăng độ phóng đại?' },
    { q: 'Ốc chỉnh thô và ốc chỉnh tinh của kính hiển vi khác nhau ở điểm nào?', o: ['Ốc chỉnh thô nâng hạ bàn kính nhiều, ốc chỉnh tinh nâng hạ rất ít', 'Ốc chỉnh thô đổi vật kính, ốc chỉnh tinh đổi thị kính', 'Ốc chỉnh thô chỉnh độ sáng của đèn, ốc chỉnh tinh giữ lam kính', 'Hai ốc làm cùng một việc với cùng mức độ'], a: 0, e: 'Cả hai ốc đều nâng hạ bàn kính: ốc chỉnh thô đi từng nấc lớn để tìm ảnh, ốc chỉnh tinh đi từng nấc rất nhỏ để ảnh thật nét.', h: 'Cả hai ốc đều làm bàn kính lên xuống, chỉ khác nhau ở mức nhiều hay ít.' }
  ];
  NL.QUIZ.TB13 = [
    { q: 'Lớp biểu bì bóc từ mặt trong của vảy hành dày mấy lớp tế bào?', o: ['Một lớp', 'Hai lớp', 'Khoảng mười lớp', 'Hàng trăm lớp'], a: 0, e: 'Biểu bì vảy hành chỉ gồm một lớp tế bào, nên ánh sáng đi qua dễ dàng và nhìn rõ từng tế bào.', h: 'Lớp màng này mỏng và trong tới mức nhìn xuyên qua được.' },
    { q: 'Khi làm tiêu bản biểu bì vảy hành, vì sao phải hạ lamen nghiêng từ một cạnh thay vì thả thẳng xuống?', o: ['Để không nhốt bọt khí dưới lamen', 'Để thuốc nhuộm đậm hơn', 'Để tế bào không bị vỡ', 'Để lamen không bị ướt'], a: 0, e: 'Hạ nghiêng từ một cạnh thì nước dâng dần, đẩy không khí ra ngoài, nên dưới lamen ít bọt khí.', h: 'Thả lamen thẳng xuống thì thứ gì bị giữ lại bên dưới?' },
    { q: 'Trong thị trường có một vòng tròn viền đen dày, bên trong sáng trơn, không có nhân. Vòng tròn đó là gì?', o: ['Bọt khí', 'Một tế bào hành', 'Nhân tế bào', 'Không bào'], a: 0, e: 'Bọt khí bị nhốt dưới lamen hiện thành vòng tròn viền đen dày, bên trong trống trơn; nó không phải là tế bào.', h: 'Tế bào hành có hình chữ nhật dài và có nhân; vòng tròn này thì không.' },
    { q: 'Dưới kính hiển vi quang học, tế bào biểu bì vảy hành có hình dạng gì?', o: ['Hình chữ nhật dài', 'Hình cầu', 'Hình sao nhiều cánh', 'Hình đĩa lõm hai mặt'], a: 0, e: 'Tế bào biểu bì vảy hành kéo dài như viên gạch và xếp sít nhau thành dãy.', h: 'Em nhớ lại đường viền của một tế bào trong thị trường.' },
    { q: 'Trong tế bào biểu bì vảy hành đã nhuộm xanh methylene, phần nào bắt màu đậm nhất?', o: ['Nhân', 'Không bào', 'Thành tế bào', 'Khoảng trống giữa các tế bào'], a: 0, e: 'Nhân bắt màu xanh đậm hơn hẳn tế bào chất và không bào, nên nhuộm giúp nhìn rõ nhân.', h: 'Đó là khối bầu dục nhỏ nằm sát thành tế bào.' },
    { q: 'Nhân của tế bào biểu bì vảy hành thường nằm ở đâu trong tế bào?', o: ['Sát thành tế bào', 'Chính giữa tế bào', 'Bên ngoài thành tế bào', 'Ở giữa không bào'], a: 0, e: 'Không bào lớn chiếm gần hết tế bào nên tế bào chất và nhân nằm sát thành tế bào.', h: 'Phần nào rất lớn nằm ở giữa và đẩy các phần khác ra rìa?' },
    { q: 'Phần nào chiếm gần hết thể tích của một tế bào biểu bì vảy hành?', o: ['Không bào', 'Nhân', 'Thành tế bào', 'Lục lạp'], a: 0, e: 'Không bào là khoảng rộng, sáng, gần như không bắt màu, chiếm gần hết phần bên trong tế bào.', h: 'Đó là vùng sáng rộng ở giữa tế bào.' },
    { q: 'Muốn đưa thuốc nhuộm vào dưới lamen mà không nhấc lamen lên, người ta làm thế nào?', o: ['Nhỏ thuốc nhuộm ở một cạnh lamen và đặt giấy thấm ở cạnh đối diện', 'Nhỏ thuốc nhuộm lên mặt trên của lamen', 'Ngâm cả lam kính vào lọ thuốc nhuộm', 'Hơ nóng lam kính cho thuốc nhuộm bay hơi'], a: 0, e: 'Giấy thấm hút nước ở một cạnh, kéo thuốc nhuộm từ cạnh đối diện chảy qua dưới lamen và ngấm vào mẫu.', h: 'Giấy thấm hút nước ở bên này thì dung dịch ở bên kia sẽ chảy về đâu?' },
    { q: 'Cấu trúc nào có ở tế bào biểu bì vảy hành nhưng không có ở tế bào động vật?', o: ['Thành tế bào', 'Nhân', 'Tế bào chất', 'Màng tế bào'], a: 0, e: 'Tế bào thực vật có thành tế bào bao ngoài màng tế bào; tế bào động vật không có thành.', h: 'Đó là lớp bao ngoài cùng, giữ cho tế bào hành có hình chữ nhật.' },
    { q: 'Vì sao tế bào biểu bì vảy hành không có lục lạp?', o: ['Vì vảy hành là nơi dự trữ, không quang hợp', 'Vì xanh methylene phá huỷ lục lạp', 'Vì kính hiển vi quang học không thấy được lục lạp', 'Vì tế bào vảy hành không có nhân'], a: 0, e: 'Củ hành là phần dự trữ chất dinh dưỡng của cây, không quang hợp, nên tế bào biểu bì vảy hành không có lục lạp.', h: 'Củ hành nằm dưới đất và làm nhiệm vụ gì cho cây?' }
  ];
  NL.QUIZ.TB14 = [
    { q: 'Khi lấy tế bào niêm mạc miệng để làm tiêu bản, nên dùng dụng cụ nào?', o: ['Tăm bông mới, sạch', 'Tăm bông bạn khác vừa dùng', 'Đầu nhọn của kim mũi mác', 'Cạnh của lamen'], a: 0, e: 'Tăm bông mới thì sạch và mềm: cọ nhẹ vào mặt trong má là lấy được tế bào mà không làm xước niêm mạc.', h: 'Dụng cụ phải sạch, mềm và chưa ai dùng.' },
    { q: 'Vì sao mỗi học sinh chỉ được lấy và cầm mẫu tế bào niêm mạc miệng của chính mình?', o: ['Vì nước bọt có thể mang mầm bệnh sang người khác', 'Vì tế bào của mỗi người bắt màu khác nhau', 'Vì kính hiển vi chỉ soi được mẫu của một người', 'Vì tế bào của người khác không có nhân'], a: 0, e: 'Mẫu niêm mạc miệng dính nước bọt, mà nước bọt có thể mang mầm bệnh, kể cả virus. Chỉ cầm mẫu của chính mình thì không lây cho nhau.', h: 'Mẫu này dính chất gì của cơ thể?' },
    { q: 'Tăm bông và lam kính đã dính mẫu niêm mạc miệng thì xử lí thế nào sau khi dùng?', o: ['Bỏ vào dung dịch sát khuẩn', 'Để lại trên bàn cho nhóm sau', 'Lau khô rồi cất vào hộp lam sạch', 'Rửa qua nước rồi dùng tiếp cho bạn khác'], a: 0, e: 'Dụng cụ đã chạm vào nước bọt phải được bỏ vào dung dịch sát khuẩn để diệt mầm bệnh có thể có.', h: 'Trên bàn thí nghiệm có một cốc dành riêng cho việc này.' },
    { q: 'Tế bào niêm mạc miệng đã nhuộm xanh methylene: phần nào bắt màu đậm nhất?', o: ['Nhân', 'Tế bào chất', 'Màng tế bào', 'Khoảng trống quanh tế bào'], a: 0, e: 'Nhân bắt màu xanh đậm, tế bào chất chỉ xanh nhạt, nên nhân hiện rõ thành một hạt nhỏ đậm màu.', h: 'Đó là hạt bầu dục nhỏ nằm gần giữa tế bào.' },
    { q: 'Dưới kính hiển vi, tế bào niêm mạc miệng có hình dạng thế nào?', o: ['Không đều, mép lượn', 'Chữ nhật dài, góc vuông', 'Hình cầu có nhiều gai', 'Hình que thẳng'], a: 0, e: 'Tế bào niêm mạc miệng là tế bào dẹt, mép lượn, mỗi tế bào một dáng, không có hình nhất định.', h: 'Em nhớ lại đường viền của tế bào vừa gắn nhãn.' },
    { q: 'Nhân của tế bào niêm mạc miệng nằm ở đâu trong tế bào?', o: ['Gần giữa tế bào', 'Sát mép tế bào', 'Bên ngoài tế bào', 'Tế bào này không có nhân'], a: 0, e: 'Tế bào niêm mạc miệng không có không bào lớn ép nhân ra rìa, nên nhân nằm gần giữa tế bào.', h: 'Em nhớ lại vị trí của nhãn «Nhân» trong thị trường.' },
    { q: 'Cấu trúc nào có ở tế bào biểu bì vảy hành nhưng không có ở tế bào niêm mạc miệng?', o: ['Thành tế bào', 'Màng tế bào', 'Nhân', 'Tế bào chất'], a: 0, e: 'Tế bào thực vật có thành tế bào bao ngoài màng; tế bào động vật như tế bào niêm mạc miệng chỉ có màng tế bào.', h: 'Cấu trúc này giữ cho tế bào vảy hành có hình chữ nhật.' },
    { q: 'Ba phần nào của tế bào niêm mạc miệng nhìn thấy được bằng kính hiển vi quang học?', o: ['Màng tế bào, tế bào chất, nhân', 'Thành tế bào, lục lạp, nhân', 'Thành tế bào, không bào lớn, nhân', 'Lục lạp, không bào lớn, màng tế bào'], a: 0, e: 'Ở tế bào niêm mạc miệng thấy được màng tế bào bao ngoài, tế bào chất và nhân; tế bào này không có thành tế bào, lục lạp hay không bào lớn.', h: 'Em nhớ lại ba nhãn đã gắn trong thị trường.' },
    { q: 'Vì sao tế bào niêm mạc miệng không giữ một hình dạng cố định như tế bào biểu bì vảy hành?', o: ['Vì nó không có thành tế bào', 'Vì nó không có nhân', 'Vì nó đã bị nhuộm màu', 'Vì nó nằm trong giọt nước'], a: 0, e: 'Thành tế bào cứng giữ cho tế bào thực vật một hình dạng cố định. Tế bào niêm mạc miệng chỉ có màng mềm nên hình dạng không đều.', h: 'Tế bào vảy hành có thêm một lớp bao cứng ở ngoài cùng.' },
    { q: 'Trên tiêu bản, các tế bào niêm mạc miệng nằm thế nào so với nhau?', o: ['Rời nhau, có chỗ chồng lên nhau', 'Sít nhau thành dãy như gạch xây', 'Nối đầu nhau thành sợi dài', 'Xếp thành vòng tròn đồng tâm'], a: 0, e: 'Các tế bào đã bong khỏi niêm mạc nên nằm rời nhau trong giọt nước, có chỗ vài tế bào chồng lên nhau.', h: 'Em nhớ lại thị trường ở vật kính 10×.' }
  ];
  NL.QUIZ.TB15 = [
    { q: 'Thước thị kính của kính hiển vi được đặt ở đâu?', o: ['Trong thị kính', 'Trên bàn kính', 'Trong vật kính', 'Trên lamen'], a: 0, e: 'Thước thị kính là một đĩa có vạch chia lắp trong thị kính, nên luôn hiện giữa thị trường cùng với ảnh của mẫu.', h: 'Tên của chiếc thước này đã nói ra chỗ đặt nó.' },
    { q: 'Thước vật kính là một vạch dài 1 mm chia thành 100 khoảng bằng nhau. Mỗi khoảng dài bao nhiêu micromet?', o: ['10 µm', '1 µm', '100 µm', '0,1 µm'], a: 0, e: '1 mm = 1000 µm; chia 100 khoảng thì mỗi khoảng dài 1000 ÷ 100 = 10 µm.', h: '1 mm bằng 1000 µm.' },
    { q: 'Hiệu chuẩn thước thị kính là làm việc gì?', o: ['Tìm xem một vạch thị kính ứng với bao nhiêu micromet trên mẫu', 'Lau sạch thước thị kính trước khi soi', 'Đếm tổng số vạch có trên thước thị kính', 'Chỉnh ốc cho ảnh của mẫu nét hơn'], a: 0, e: 'Thước thị kính chỉ có vạch, chưa có đơn vị. Hiệu chuẩn là đem nó so với thước vật kính để biết mỗi vạch ứng với bao nhiêu micromet.', h: 'Thước thị kính có vạch nhưng thiếu điều gì để đo được?' },
    { q: 'Ở một vật kính, 50 vạch thước thị kính trùng với 40 khoảng thước vật kính, mỗi khoảng 10 µm. Một vạch thị kính ứng với bao nhiêu micromet?', o: ['8 µm', '12,5 µm', '10 µm', '0,8 µm'], a: 0, e: '40 khoảng × 10 µm = 400 µm; chia cho 50 vạch thị kính được 8 µm mỗi vạch.', h: 'Tính độ dài của 40 khoảng trước, rồi chia cho số vạch thị kính.' },
    { q: 'Vì sao khi đổi sang vật kính khác phải hiệu chuẩn lại thước thị kính?', o: ['Vì ảnh của mẫu to lên hoặc nhỏ đi, còn thước thị kính thì không đổi', 'Vì thước thị kính bị mòn sau mỗi lần đo', 'Vì thước vật kính dài ra khi đổi vật kính', 'Vì ánh sáng của đèn đổi màu'], a: 0, e: 'Thước thị kính to như nhau ở mọi vật kính, còn ảnh của mẫu thì đổi cỡ. Vì thế mỗi vạch thị kính ứng với một đoạn khác nhau trên mẫu ở mỗi vật kính.', h: 'Khi đổi vật kính, thứ nào đổi cỡ trong thị trường: thước thị kính hay ảnh của mẫu?' },
    { q: 'Ở vật kính 10×, một vạch thị kính ứng với 8 µm. Một tế bào dài 35 vạch thì dài bao nhiêu micromet?', o: ['280 µm', '43 µm', '35 µm', '4,4 µm'], a: 0, e: 'Kích thước thật = số vạch × số micromet của một vạch = 35 × 8 = 280 µm.', h: 'Nhân số vạch với số micromet của một vạch.' },
    { q: 'Khi đẩy lam kính, thước nào chạy trong thị trường?', o: ['Thước vật kính', 'Thước thị kính', 'Cả hai thước', 'Không thước nào'], a: 0, e: 'Thước vật kính nằm trên lam nên chạy theo lam. Thước thị kính nằm trong thị kính nên đứng yên giữa thị trường.', h: 'Thước nào nằm trên lam kính?' },
    { q: 'Một bạn đo tế bào ở vật kính 40× nhưng lại nhân số vạch với hệ số của vật kính 10×. Kết quả của bạn so với giá trị thật thế nào?', o: ['Lớn gấp 4 lần', 'Nhỏ đi 4 lần', 'Bằng đúng giá trị thật', 'Lớn gấp 40 lần'], a: 0, e: 'Hệ số của vật kính 10× lớn gấp 4 lần hệ số của vật kính 40× (ở kính trong bài là 8 µm so với 2 µm), nên kết quả lớn gấp 4 lần giá trị thật.', h: 'So hệ số của hai vật kính: hệ số nào lớn hơn, lớn hơn mấy lần?' },
    { q: 'Một tế bào có đầu trái ở vạch 10 và đầu phải ở vạch 45 của thước thị kính. Tế bào đó dài bao nhiêu vạch?', o: ['35 vạch', '45 vạch', '55 vạch', '10 vạch'], a: 0, e: 'Chiều dài tính bằng vạch = vạch ở đầu phải − vạch ở đầu trái = 45 − 10 = 35 vạch.', h: 'Lấy số ở đầu phải trừ số ở đầu trái.' },
    { q: 'Khi hiệu chuẩn, việc đầu tiên phải làm với thước thị kính và thước vật kính là gì?', o: ['Đặt vạch 0 của hai thước trùng nhau', 'Đặt hai thước vuông góc với nhau', 'Che thước vật kính lại', 'Tháo thước thị kính ra khỏi kính'], a: 0, e: 'Đặt hai vạch 0 trùng nhau và hai thước song song, rồi mới tìm cặp vạch trùng nhau tiếp theo để đếm.', h: 'Hai thước phải cùng bắt đầu từ một chỗ.' }
  ];
  NL.QUIZ.TB16 = [
    { q: 'Hạt phấn bí ngô nhìn dưới kính hiển vi có hình dạng gì?', o: ['Hình cầu', 'Hình que dài', 'Hình hạt đậu dẹt', 'Hình sợi xoắn'], a: 0, e: 'Hạt phấn bí ngô là một khối cầu, nhìn trong thị trường thành hình tròn đều.', h: 'Em nhớ lại đường viền của hạt phấn trong thị trường.' },
    { q: 'Bề mặt hạt phấn bí ngô và hạt phấn dâm bụt có đặc điểm chung nào?', o: ['Có nhiều gai', 'Nhẵn bóng', 'Phủ lông tơ dài', 'Có hai túi khí hai bên'], a: 0, e: 'Vỏ ngoài của hạt phấn hai loài này đều có nhiều gai nhọn chĩa ra xung quanh.', h: 'Em nhớ lại mép ngoài của các hạt phấn ở vật kính 40×.' },
    { q: 'Đường kính của một hạt phấn bí ngô vào khoảng bao nhiêu?', o: ['Hơn 100 µm', 'Khoảng 10 µm', 'Khoảng 1 µm', 'Khoảng 1 mm'], a: 0, e: 'Hạt phấn bí ngô thuộc loại rất lớn, đường kính trên 100 µm (số đo đã công bố: khoảng 139 µm).', h: 'Em nhớ lại đường kính trung bình vừa đo.' },
    { q: 'Lớp gai và chất dính trên vỏ hạt phấn bí ngô giúp hạt phấn điều gì?', o: ['Bám vào cơ thể côn trùng đến hoa', 'Tự bơi trong nước tới nhuỵ hoa', 'Hấp thụ ánh sáng để quang hợp', 'Chìm nhanh xuống đất'], a: 0, e: 'Bề mặt có gai cùng lớp chất dính làm hạt phấn bám vào cơ thể côn trùng đến hoa, nhờ đó hạt phấn được mang sang hoa khác.', h: 'Hoa bí ngô thụ phấn nhờ con vật nào?' },
    { q: 'Khi làm tiêu bản hạt phấn, làm thế nào để hạt phấn rơi lên giọt nước trên lam kính?', o: ['Dùng kẹp lấy một bao phấn rồi gõ nhẹ phía trên giọt nước', 'Ngâm cả bông hoa vào cốc nước', 'Nghiền nát cánh hoa trên lam kính', 'Hơ bông hoa trên ngọn lửa đèn cồn'], a: 0, e: 'Hạt phấn nằm trong bao phấn. Kẹp một bao phấn rồi gõ nhẹ thì hạt phấn rơi ra, rải mỏng trong giọt nước.', h: 'Hạt phấn nằm ở bộ phận nào của nhị?' },
    { q: 'Hạt phấn được lấy từ bộ phận nào của hoa?', o: ['Bao phấn của nhị', 'Cánh hoa', 'Đài hoa', 'Cuống hoa'], a: 0, e: 'Hạt phấn hình thành trong bao phấn, phần đầu của nhị hoa.', h: 'Trong bài, cái kẹp đã kẹp lấy phần nào của hoa?' },
    { q: 'Ở vật kính 40×, một vạch thước thị kính ứng với 2 µm. Một hạt phấn có đường kính 70 vạch thì đường kính bằng bao nhiêu micromet?', o: ['140 µm', '35 µm', '72 µm', '700 µm'], a: 0, e: 'Kích thước thật = số vạch × số micromet của một vạch = 70 × 2 = 140 µm.', h: 'Nhân số vạch với số micromet của một vạch.' },
    { q: 'So với hạt phấn bí ngô, hạt phấn dâm bụt trong bài khác ở điểm nào?', o: ['Nhỏ hơn nhưng gai dài hơn', 'Lớn hơn và nhẵn bóng', 'Hình que thay vì hình cầu', 'Không có vỏ ngoài'], a: 0, e: 'Hạt phấn dâm bụt trong bài có đường kính khoảng 74 µm, nhỏ hơn hạt phấn bí ngô, nhưng gai của nó dài hơn (khoảng 11,5 µm so với 6 µm).', h: 'Em so hai đường kính trung bình và nhìn lại chiều dài của gai.' },
    { q: 'Khi đo đường kính một hạt phấn có gai trong bài, em đọc thước ở đâu?', o: ['Ở hai mép của thân hạt, không tính gai', 'Ở đầu mút của hai gai dài nhất', 'Ở tâm của hạt phấn', 'Ở mép của lamen'], a: 0, e: 'Đường kính trong bài là đường kính thân hạt: đọc ở hai mép của thân hạt, chỗ chân gai, không tính phần gai chĩa ra.', h: 'Gai có được tính vào đường kính thân hạt không?' },
    { q: 'Vì sao phải đo nhiều hạt phấn rồi lấy trung bình thay vì chỉ đo một hạt?', o: ['Vì các hạt phấn của cùng một loài không to đúng bằng nhau', 'Vì chỉ một hạt thì không nhìn thấy được', 'Vì thước thị kính chỉ đo được từ 5 hạt trở lên', 'Vì hạt phấn lớn dần trong lúc đo'], a: 0, e: 'Các hạt phấn của cùng một loài to nhỏ hơi khác nhau; trung bình của nhiều hạt cho con số đại diện tốt hơn một hạt đơn lẻ.', h: 'Em nhìn lại 5 đường kính vừa đo: chúng có giống hệt nhau không?' }
  ];
  NL.QUIZ.TB12 = [
    { q: 'Vì sao phải hơ nhanh lam kính phía trên ngọn lửa trước khi nhuộm vết bôi vi khuẩn?', o: ['Để tế bào dính chặt vào lam, không trôi khi nhuộm và rửa', 'Để thuốc nhuộm đổi sang màu đỏ', 'Để tế bào lớn lên cho dễ nhìn', 'Để lam kính trong hơn'], a: 0, e: 'Hơ nhanh làm tế bào chết và dính chặt vào lam kính. Không hơ thì khi rửa thuốc nhuộm, vết bôi trôi theo nước.', h: 'Em nhớ lại điều xảy ra nếu bỏ qua bước hơ rồi đem rửa.' },
    { q: 'Sau khi nhuộm xanh methylene, tế bào vi khuẩn trong vết bôi nước dưa có màu gì dưới kính hiển vi?', o: ['Màu xanh', 'Màu đỏ', 'Màu vàng', 'Không màu'], a: 0, e: 'Xanh methylene làm tế bào vi khuẩn bắt màu xanh, nổi rõ trên nền sáng.', h: 'Tên thuốc nhuộm đã nói lên màu của nó.' },
    { q: 'Trước khi xoay vật kính 100× vào vị trí soi, cần nhỏ gì lên tiêu bản?', o: ['Một giọt dầu soi', 'Một giọt nước cất', 'Một giọt cồn', 'Một giọt xanh methylene'], a: 0, e: 'Vật kính 100× là vật kính dầu: nó phải được nhúng trong một giọt dầu soi thì ảnh mới rõ.', h: 'Vật kính 100× còn được gọi là vật kính gì?' },
    { q: 'Vi khuẩn trong vết bôi nước dưa chua có hình dạng gì?', o: ['Hình que', 'Hình cầu', 'Hình xoắn', 'Hình dấu phẩy'], a: 0, e: 'Trong nước dưa đã chua, em thấy các trực khuẩn (vi khuẩn hình que) đứng riêng hoặc nối thành chuỗi ngắn.', h: 'Em nhớ lại hai nhãn đã gắn ở khung phóng to.' },
    { q: 'Cầu khuẩn nối nhau thành chuỗi được gọi là gì?', o: ['Liên cầu khuẩn', 'Tụ cầu khuẩn', 'Song cầu khuẩn', 'Tứ cầu khuẩn'], a: 0, e: 'Liên cầu khuẩn là cầu khuẩn nối nhau thành chuỗi như chuỗi hạt, ví dụ Streptococcus pyogenes.', h: '«Liên» nghĩa là nối liền nhau.' },
    { q: 'Tụ cầu khuẩn Staphylococcus aureus xếp thế nào dưới kính hiển vi?', o: ['Tụ thành chùm như chùm nho', 'Nối thành chuỗi dài', 'Xếp từng đôi', 'Xếp từng bốn tế bào'], a: 0, e: 'Tụ cầu khuẩn là cầu khuẩn tụ lại thành từng chùm như chùm nho.', h: '«Tụ» nghĩa là tụ lại thành đám.' },
    { q: 'Vì sao phải soi nền đen mới thấy xoắn thể Treponema pallidum?', o: ['Vì tế bào rất mảnh, chỉ rộng 0,1–0,2 µm', 'Vì tế bào có màu đen', 'Vì tế bào lớn hơn cả thị trường', 'Vì tế bào chỉ sống trong bóng tối'], a: 0, e: 'Xoắn thể này chỉ rộng 0,1–0,2 µm. Dưới kính hiển vi quang học, nó chỉ thấy được khi soi nền đen: nền tối, tế bào hiện lên sáng.', h: 'Em nhớ lại bề rộng của tế bào này so với các vi khuẩn khác.' },
    { q: 'Ở vật kính 100×, một vạch thước thị kính ứng với 0,8 µm. Một tế bào vi khuẩn dài 3 vạch thì dài bao nhiêu micromet?', o: ['2,4 µm', '0,8 µm', '3,8 µm', '24 µm'], a: 0, e: 'Kích thước thật = số vạch × số micromet của một vạch = 3 × 0,8 = 2,4 µm.', h: 'Nhân số vạch với số micromet của một vạch.' },
    { q: 'Vì sao dưới kính hiển vi quang học không thấy một khối nhân riêng trong tế bào vi khuẩn?', o: ['Vì vi khuẩn là tế bào nhân sơ, chưa có màng nhân', 'Vì nhân của vi khuẩn nằm ngoài tế bào', 'Vì thuốc nhuộm làm tan nhân', 'Vì vi khuẩn có quá nhiều nhân'], a: 0, e: 'Vi khuẩn là tế bào nhân sơ: vật chất di truyền nằm ở vùng nhân, chưa có màng nhân bao quanh, nên không có khối nhân nằm riêng.', h: 'Vi khuẩn thuộc nhóm tế bào nhân sơ hay nhân thực?' },
    { q: 'Trong bốn tế bào sau, tế bào nào lớn nhất?', o: ['Trùng biến hình Amoeba proteus', 'Nấm men', 'Trực khuẩn Escherichia coli', 'Tụ cầu khuẩn'], a: 0, e: 'Trùng biến hình lúc bò dài 220–760 µm, lớn hơn nấm men (3–5 µm) và vi khuẩn (cỡ 1–10 µm) rất nhiều.', h: 'Em nhớ lại trục kích thước: thẻ nào nằm xa nhất về bên phải?' }
  ];
})();
