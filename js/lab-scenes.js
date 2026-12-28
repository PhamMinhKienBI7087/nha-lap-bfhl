// Cảnh dùng chung cho các bài có kính hiển vi của các lab tầng 4′ (tách ra từ gói Khu 1 Lab Tế bào học ngày 29/12/2026, để các khu và các lab sau dùng lại).
// NL.scn = { def(lab), prepScene, scopeScene, measureScene, measureSteps, meanStep, zoomScene, plainSlide, formStep, snapPng, stage, waitSharp, autoFocus, SHELF_AT, INK }
//   def(lab)      : hàm khai báo bài của một lab (đặt sẵn tiêu đề bảng xem lại, bảng kết quả)
//   prepScene     : cảnh làm tiêu bản (lam kính lớn ở giữa, dụng cụ trên kệ bên phải)
//   scopeScene    : cảnh soi kính (hình kính, thị trường tròn, bảng điều khiển) và các bước đặt tiêu bản, đổi vật kính, chỉnh nét, đưa vào giữa, gắn nhãn, hỏi
//   measureScene  : cảnh đo bằng thước thị kính (hai khung phóng to vạch 0–50, 50–100); measureSteps, meanStep: các bước đo và tính trung bình
//   zoomScene     : cảnh xem vật rất nhỏ (thị trường tròn + khung «vùng trong ô nét đứt, phóng to»)
window.NL = window.NL || {};
NL.scn = (function () {
  const K = NL.bk, SC = NL.scope, A = NL.art, fs = NL.hs.fs, vn = NL.hs.vn, shuffle = NL.hs.shuffle;
  const INK = '#1F4E79';
  const def = lab => cfg => NL.hs.define(Object.assign({
    lab, reviewHead: ['Phần', 'Nội dung', 'Kết quả'], resultHead: ['Phần', 'Nội dung', 'Kết quả', 'Kết luận'],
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
          const L = todo[i]; env.say(`Gắn nhãn ${i + 1}/${todo.length} · Chạm vào ${L.ask || L.n.toLowerCase()} trong thị trường`); env.hint(L.hint || `Chạm đúng vào ${L.ask || L.n.toLowerCase()} của một tế bào`);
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
  // Cảnh hai chặng. Chặng đầu chỉ hiện một khối của cảnh, căn ở phần màn hình bên trái (bảng chọn cách làm ở cột phải không che, hình vẫn to);
  // chặng sau hiện đủ và trải cả màn hình. Gọi ngay sau env.fit(khung chặng đầu, 'panel'); hàm trả về một bước để đặt vào K.steps ở chỗ cần mở cảnh.
  // hide: các nhóm hình và đồ kéo được chưa hiện ở chặng đầu; full: [x0, x1] của khung đầy đủ; titleX: chỗ đặt tiêu đề khi cảnh đã đầy đủ.
  function stage(api, env, ttl, hide, full, titleX) {
    hide.forEach(n => { n.style.display = 'none'; });
    return {
      run(next) {
        hide.forEach(n => { n.style.display = ''; });
        const F = env.F; if (F && F.box) { F.box.setAttribute('x', full[0]); F.box.setAttribute('width', full[1] - full[0]); }
        if (ttl && titleX != null) ttl.setAttribute('x', titleX);
        env.refit('full', true); api.wait(0.42, next);
      }
    };
  }
  // ảnh chụp thị trường (ảnh tròn, nền trong suốt, có viền) để đặt cạnh nhau ở phần so sánh; V: khung thị trường, n: cạnh ảnh (px)
  function snapPng(V, n) {
    n = n || 300; const t = document.createElement('canvas'); t.width = t.height = n; const c = t.getContext('2d');
    c.save(); c.beginPath(); c.arc(n / 2, n / 2, n / 2 - 3, 0, 7); c.clip(); c.drawImage(V.canvas, 0, 0, n, n); c.restore();
    c.strokeStyle = '#1B2026'; c.lineWidth = 6; c.beginPath(); c.arc(n / 2, n / 2, n / 2 - 3, 0, 7); c.stroke();
    try { return t.toDataURL('image/png'); } catch (e) { return ''; }
  }
  // bước ghi bảng ở cột bên phải (ẩn bảng điều khiển kính trong lúc điền)
  const formStep = (api, env, C, spec, done) => ({ run(next) { C.show(false); env.say(spec.say || 'Ghi điều em thấy vào bảng ở khung bên phải'); env.hint('Chọn hoặc điền từng ô rồi bấm «Kiểm tra»'); K.form(api, env, spec, (vals, card) => api.wait(0.9, () => { card.remove(); C.show(true); if (done) done(vals); next(); })); } });
  // Cảnh xem vật rất nhỏ: thị trường tròn bên trái (có ô nét đứt đánh dấu vùng được phóng to) và một khung lớn vẽ lại vùng giữa thị trường to lên.
  // o: { spec, obj, x, y, dark, mode }. Trả về Z: { V, B, cap, sync(), show(spec, obj, x, y, dark) }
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
  return { def, waitSharp, autoFocus, SHELF_AT, prepScene, scopeScene, measureScene, measureSteps, meanStep, plainSlide, formStep, zoomScene, snapPng, stage, INK };
})();
