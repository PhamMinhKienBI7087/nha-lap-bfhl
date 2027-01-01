// Khung dựng chung cho các thí nghiệm Lab Hóa sinh (tầng 4′).
// Mỗi thí nghiệm là một cấu hình trong js/lab-hs-data.js, gồm các khối:
//   seq   : chuỗi thao tác phải làm đúng thứ tự
//   tests : phép thử định tính (nhỏ thuốc thử, đun, tự ghi hiện tượng), có thể kèm mẫu lạ
//   parts : phép đo định lượng (chọn giá trị, đo lặp lại, bảng trung bình ± sai số chuẩn, đồ thị)
// draft: true nghĩa là bài chưa được thầy duyệt (chốt 27/12/2026); web hiện nhãn "bản dựng thử".
window.NL = window.NL || {};
NL.hs = (function () {
  // Mọi đồ vật kéo thả của Lab Hóa sinh: học sinh phải kéo ít nhất 30% quãng đường về phía đích thì mới tính là thả trúng
  // (27/12/2026: trước đó, đồ vật nằm sẵn trong vòng đích chỉ cần chạm một cái là được tính như đã kéo).
  const hsDrag = (api, d, opt) => { api.draggable(d, opt); d._need = 0.3; };
  const A = NL.art;
  const PAL = ['#5BB4EA', '#F2994A', '#3FB37F', '#B36AE2'];
  const vn = (v, dp) => (dp === undefined ? String(v) : (+v).toFixed(dp)).replace('.', ',');
  const gauss = () => { let u = 0, w = 0; while (!u) u = Math.random(); while (!w) w = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w); };
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const sd = a => a.length < 2 ? 0 : Math.sqrt(a.reduce((s, v) => s + (v - mean(a)) * (v - mean(a)), 0) / (a.length - 1));
  const se = a => sd(a) / Math.sqrt(a.length);
  const list = {};
  // Điện thoại nằm ngang: bàn thí nghiệm bị thu nhỏ còn khoảng một nửa nên chữ trên bàn phải to hơn
  const PH = () => (window.innerHeight < 500 ? 1.4 : 1);
  const fs = s => Math.round(s * PH());
  const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  // Hình các dụng cụ kéo được trong phép thử nhiều bước (gốc toạ độ ở giữa hình, vừa trong ô 60 × 60)
  const TOOL = (() => {
    const GL = '#7FA6C4', e = (api, p, tag, at) => api.el(tag, at, p);
    const cup = (api, d, liq, extra) => { e(api, d, 'path', { d: 'M-22 -24 L-22 18 Q-22 24 -16 24 L16 24 Q22 24 22 18 L22 -24', fill: 'rgba(255,255,255,.55)', stroke: GL, 'stroke-width': 3 }); e(api, d, 'path', { d: 'M-20 -8 L20 -8 L20 17 Q20 22 15 22 L-15 22 Q-20 22 -20 17 Z', fill: liq }); if (extra) extra(); };
    return {
      box: (api, d) => e(api, d, 'rect', { x: -24, y: -20, width: 48, height: 40, rx: 8, fill: '#E8EEF4', stroke: '#8FA3B5', 'stroke-width': 3 }),
      stopper: (api, d) => e(api, d, 'path', { d: 'M-15 -14 L15 -14 L10 16 L-10 16 Z', fill: '#B5653A', stroke: '#7A3F1F', 'stroke-width': 2.5 }),
      rod: (api, d) => e(api, d, 'line', { x1: -22, y1: 24, x2: 22, y2: -24, stroke: '#9CC4DF', 'stroke-width': 6, 'stroke-linecap': 'round' }),
      hook: (api, d) => e(api, d, 'path', { d: 'M20 -26 L-12 16 Q-18 24 -22 16', fill: 'none', stroke: '#9CC4DF', 'stroke-width': 5, 'stroke-linecap': 'round' }),
      spoon: (api, d) => { e(api, d, 'line', { x1: 22, y1: -24, x2: -4, y2: 8, stroke: '#8A8F98', 'stroke-width': 5, 'stroke-linecap': 'round' }); e(api, d, 'ellipse', { cx: -10, cy: 14, rx: 13, ry: 8, fill: '#C9CED6', stroke: '#8A8F98', 'stroke-width': 2 }); e(api, d, 'ellipse', { cx: -10, cy: 12, rx: 9, ry: 5, fill: '#FFFFFF' }); },
      lamp: (api, d) => { const w = api.g(d, 0, -6); w._extra = ' scale(.5)'; api.place(w); A.lamp(api, w, 0, 0).fire(true); },
      hot: (api, d) => cup(api, d, 'rgba(235,120,90,.45)', () => [-10, 0, 10].forEach(x => e(api, d, 'path', { d: `M${x} -30 q5 -6 0 -12 q-5 -6 0 -12`, fill: 'none', stroke: '#C9D3DC', 'stroke-width': 3, 'stroke-linecap': 'round' }))),
      cold: (api, d) => cup(api, d, 'rgba(110,180,245,.55)', () => [[-12, -4], [2, 2], [-4, 10]].forEach(q => e(api, d, 'rect', { x: q[0], y: q[1], width: 11, height: 11, rx: 2, fill: 'rgba(255,255,255,.85)', stroke: '#9CC4DF', 'stroke-width': 1.5 }))),
      water: (api, d) => cup(api, d, 'rgba(150,210,245,.6)'),
      tubes: (api, d) => { e(api, d, 'rect', { x: -26, y: 14, width: 52, height: 9, rx: 3, fill: '#C99A6B' }); [-16, 0, 16].forEach(x => { e(api, d, 'path', { d: `M${x - 5} -4 L${x - 5} 14 A5 5 0 0 0 ${x + 5} 14 L${x + 5} -4 Z`, fill: 'rgba(150,210,245,.75)' }); e(api, d, 'path', { d: `M${x - 6} -24 L${x - 6} 14 A6 6 0 0 0 ${x + 6} 14 L${x + 6} -24`, fill: 'rgba(255,255,255,.35)', stroke: GL, 'stroke-width': 2.2 }); }); },
      dryer: (api, d) => { e(api, d, 'rect', { x: -24, y: -18, width: 40, height: 24, rx: 11, fill: '#E5534B', stroke: '#A33A34', 'stroke-width': 2.5 }); e(api, d, 'rect', { x: 14, y: -13, width: 12, height: 14, rx: 2, fill: '#555' }); e(api, d, 'rect', { x: -14, y: 4, width: 12, height: 22, rx: 4, fill: '#A33A34' }); },
      light: (api, d) => { e(api, d, 'rect', { x: -26, y: -20, width: 52, height: 40, rx: 6, fill: '#FFF6C9', stroke: '#C9A227', 'stroke-width': 3 }); e(api, d, 'circle', { cx: 0, cy: 0, r: 9, fill: '#FFD84A' }); },
      spray: (api, d) => { e(api, d, 'rect', { x: -14, y: -6, width: 28, height: 30, rx: 6, fill: 'rgba(220,240,255,.6)', stroke: GL, 'stroke-width': 3 }); e(api, d, 'rect', { x: -6, y: -22, width: 12, height: 16, rx: 3, fill: '#4A5A6A' }); e(api, d, 'rect', { x: 4, y: -24, width: 16, height: 7, rx: 3, fill: '#4A5A6A' }); },
      pestle: (api, d) => { e(api, d, 'line', { x1: 16, y1: -26, x2: -6, y2: 10, stroke: '#D9D2C3', 'stroke-width': 8, 'stroke-linecap': 'round' }); e(api, d, 'ellipse', { cx: -9, cy: 16, rx: 10, ry: 8, fill: '#EFE9DC', stroke: '#B9B39A', 'stroke-width': 2 }); },
      funnel: (api, d) => e(api, d, 'path', { d: 'M-24 -20 L24 -20 L5 6 L5 24 L-5 24 L-5 6 Z', fill: 'rgba(255,255,255,.6)', stroke: GL, 'stroke-width': 3, 'stroke-linejoin': 'round' }),
      paper: (api, d) => e(api, d, 'rect', { x: -22, y: -16, width: 44, height: 32, rx: 3, fill: '#FFFFFF', stroke: '#C9D3DC', 'stroke-width': 2.5 }),
      slip: (api, d) => e(api, d, 'rect', { x: -18, y: -18, width: 36, height: 36, rx: 3, fill: 'rgba(200,230,250,.55)', stroke: GL, 'stroke-width': 2.5, transform: 'rotate(-12)' }),
      pipette: (api, d) => { const w = api.g(d, 0, 26); w._extra = ' scale(.42)'; api.place(w); A.pipette(api, w, 0, 0); },
      hand: (api, d) => { e(api, d, 'rect', { x: -9, y: -24, width: 18, height: 40, rx: 9, fill: '#F2C9A0', stroke: '#C9966A', 'stroke-width': 2.5 }); e(api, d, 'rect', { x: -6, y: -22, width: 12, height: 9, rx: 4, fill: '#FBE3CB' }); },
      scope: (api, d) => { e(api, d, 'rect', { x: -22, y: 16, width: 44, height: 8, rx: 3, fill: '#4A5A6A' }); e(api, d, 'path', { d: 'M-12 16 L-12 -8 L4 -24 L12 -16 L-2 -2 L-2 16 Z', fill: '#6B7C8C', stroke: '#4A5A6A', 'stroke-width': 2 }); e(api, d, 'rect', { x: -14, y: 2, width: 26, height: 4, fill: '#4A5A6A' }); },
      cloth: (api, d) => { e(api, d, 'rect', { x: -22, y: -18, width: 44, height: 36, rx: 4, fill: '#FFFFFF', stroke: '#B9C6D3', 'stroke-width': 2.5 }); e(api, d, 'ellipse', { cx: 0, cy: 0, rx: 11, ry: 8, fill: '#C9A04A' }); }
    };
  })();
  // Câu hỏi ngay trong bài (kết luận sau phép thử, tính từ số liệu): đảo phương án, không tính vào số sao
  function askIn(f, kicker, cb, keepOrder) {
    const opts = f.o.map((t, k) => ({ t, ok: k === f.a, why: (f.whys && f.whys[k]) || f.why || 'Em đối chiếu lại với hiện tượng vừa quan sát.' }));
    NL.learn.ask({ dock: true, kicker, q: f.q, options: keepOrder ? opts : shuffle(opts), explain: f.e || '' }, r => cb(r));
  }
  // Đồ thị đặt lệch trái để bảng số liệu và khung câu hỏi bên phải không che
  // Vùng trống của màn hình tính theo đơn vị của bàn thí nghiệm.
  // mode 'full': chưa có bảng nào ở cột bên phải, cảnh nằm giữa cả màn hình.
  // mode 'panel': cột bên phải đang có bảng chọn, bảng ghi hoặc khung câu hỏi, cảnh thu về phần còn lại để không bị che.
  // mode 'form': cột bên phải chỉ có một bảng ghi hẹp; chừa đúng bề rộng của bảng đó.
  function region(api, mode) {
    try {
      const m = api.svg.getScreenCTM(), W = window.innerWidth, phone = window.innerHeight < 500;
      let side = phone ? 10 : 24;
      if (mode === 'panel') {
        // chừa đúng bề rộng cột bảng đang hiện; chưa có bảng thì chừa sẵn chỗ cho khung câu hỏi
        side = phone ? Math.max(200, W * 0.38 + 44) : 356;
        const ls = document.getElementById('labSide'), r = ls && ls.getBoundingClientRect();
        if (r && r.width > 60) side = Math.min(W * 0.55, Math.max(side, W - r.left + 10));
      } else if (mode === 'form') {
        // cột bên phải chỉ có một bảng ghi hẹp (cảnh đo bằng thước): chừa vừa đúng bề rộng của bảng để hình được rộng nhất
        side = phone ? 262 : 300;
        const ls = document.getElementById('labSide'), r = ls && ls.getBoundingClientRect();
        if (r && r.width > 150) side = Math.min(W * 0.55, Math.max(200, W - r.left + 10));
      }
      const yT = phone ? Math.max(6, (82 - m.f) / m.d) : 6;
      // phía dưới chừa dải của dòng gợi ý (giữa đáy màn hình) để nhãn mẫu không bị che
      const yB = Math.min(552, (window.innerHeight - (phone ? 36 : 64) - m.f) / m.d);
      return { xL: (8 - m.e) / m.a, xR: (W - side - m.e) / m.a, yT, yB };
    } catch (e) { return { xL: 14, xR: 654, yT: 6, yB: 552 }; }
  }
  function hsChart(api, res) {
    const size = () => { const R = region(api, 'panel'), w = Math.max(360, Math.min(820, R.xR - R.xL - 8)); return { w, x: Math.max(R.xL, (R.xL + R.xR) / 2 - w / 2) }; };
    const z = size();
    const fo = api.el('foreignObject', { x: z.x, y: 14, width: z.w, height: 460 }, api.svg);
    const div = document.createElement('div'); div.className = 'lab-chart'; fo.appendChild(div);
    // Vẽ (và vẽ lại khi khung đổi bề rộng) theo đúng bề rộng đang có. Trên màn hình nhỏ cả cảnh bị co lại,
    // nên chữ trên đồ thị được phóng bù (fz) để số trên trục và tên trục luôn cao khoảng 11–12 px trở lên.
    const draw = w => {
      let k = 1; try { k = api.svg.getScreenCTM().a || 1; } catch (e) { k = 1; }
      const fz = Math.max(1, Math.min(1.9, 0.98 / k));
      div.innerHTML = NL.chartSVG(Object.assign({}, res.chart, { fz }), w - 40, 350).replace(/<animate[^>]*\/>/g, '') + '<div class="rep-dl"><button class="btn small pop">📥 Tải file Excel</button><button class="btn small pop">🖼 Lưu ảnh biểu đồ</button></div>';
      const bs = div.querySelectorAll('button'); bs[0].onclick = () => NL.exportData.csv(res); bs[1].onclick = () => NL.exportData.jpg(res);
      NL.zoomable(div, res.chart);
      const v = div.querySelector('svg'); if (v && v.getAttribute('viewBox')) { v.style.width = '100%'; v.style.height = 'auto'; }
    };
    draw(z.w);
    // bảng số liệu hiện sau đồ thị và có thể rộng hơn dự tính: căn lại để bảng không che đồ thị, rồi vẽ lại cho vừa khung mới
    fo._relay = () => { const q = size(); fo.setAttribute('x', q.x); fo.setAttribute('width', q.w); draw(q.w); };
    return fo;
  }
  // Chạm vào biểu đồ để phóng to toàn màn hình; chạm lần nữa để đóng
  NL.zoomChart = spec => {
    if (!spec || !NL.chartSVG) return;
    const o = document.createElement('div'); o.className = 'chart-zoom';
    o.innerHTML = `<div class="chart-zoom-card">${NL.chartSVG(spec, 1000, 520).replace(/<animate[^>]*\/>/g, '')}<div class="chart-zoom-x">✕ Chạm để đóng</div></div>`;
    o.addEventListener('click', () => o.remove()); document.body.appendChild(o); NL.audio && NL.audio.play('click');
  };
  NL.zoomable = (root, spec) => { const v = root && root.querySelector('svg'); if (!v || !spec) return; v.style.cursor = 'zoom-in'; v.addEventListener('click', e => { e.stopPropagation(); NL.zoomChart(spec); }); const n = document.createElement('div'); n.className = 'chart-zoom-tip'; n.textContent = '🔍 Chạm vào biểu đồ để phóng to'; v.insertAdjacentElement('afterend', n); };
  function pin(api, ov, kind) {
    const k = kind === 'float' ? 1 : 0.7, c = kind === 'float' ? '#7C8896' : '#4A5F73';
    if (kind === 'float') api.el('ellipse', { cx: 0, cy: 0, rx: 23, ry: 13, fill: 'rgba(255,255,255,.35)', stroke: 'rgba(255,255,255,.95)', 'stroke-width': 3 }, ov);
    api.el('rect', { x: -15 * k, y: -6 * k, width: 30 * k, height: 12 * k, rx: 6 * k, fill: 'none', stroke: c, 'stroke-width': 2.6 }, ov);
    api.el('rect', { x: -9 * k, y: -2.5 * k, width: 21 * k, height: 6 * k, rx: 3 * k, fill: 'none', stroke: c, 'stroke-width': 2.2 }, ov);
    ov.setAttribute('opacity', kind === 'float' ? 1 : 0.5);
  }

  function define(cfg) {
    list[cfg.id] = cfg;
    let st;
    const tests = cfg.tests || [], parts = cfg.parts || [];

    function badge(api) {
      if (cfg.draft === false) return;
      // nhãn gọn, nằm sát mép phải để không che tiêu đề của cảnh
      const b = api.panel('<div style="font-size:12px;line-height:1.2;white-space:nowrap">🚧 Bản dựng thử</div>');
      b.style.cssText += ';align-self:flex-end;width:auto;min-width:0;padding:4px 10px;opacity:.9'; b.title = 'Bài đang chờ thầy cô duyệt nội dung';
    }
    // đổi việc đang làm thì đổi gợi ý và ẩn dòng gợi ý cũ (nếu đang hiện) để không chỉ sai chỗ
    function setHint(t) { st.hint = t; const h = document.getElementById('labHint'); if (h && !/^✅/.test(h.textContent)) h.classList.add('hidden'); }
    // Căn bố cục: phóng to cảnh và đặt vào giữa vùng trống của màn hình. ext = vùng cần tính thêm (kệ lọ, nút bấm).
    // st.fit giữ phép đổi toạ độ hiện tại; đồ kéo thả nằm ở lớp trên cùng nên được đặt lại theo st.fit mỗi lần căn.
    function fitCalc(api, g, mode) {
      const bb = g.getBBox(), R = region(api, mode); if (!bb.width || !bb.height) return null;
      const fitK = Math.min(1.3, (R.xR - R.xL) / bb.width, (R.yB - R.yT) / bb.height), k = Math.max(0.8, fitK);
      // cảnh quá rộng so với phần còn trống: thu nhỏ thêm (tới 0,62) thay vì để mẫu trôi ra ngoài mép trái
      const k2 = fitK < 0.8 ? Math.max(0.62, fitK) : k;
      let tx = (R.xL + R.xR) / 2 - k2 * (bb.x + bb.width / 2);
      if (tx + k2 * bb.x < R.xL) tx = R.xL - k2 * bb.x;
      return { k: k2, tx, ty: (R.yT + R.yB) / 2 - k2 * (bb.y + bb.height / 2) };
    }
    function fitApply(api, c) {
      const F = st.fit; F.k = c.k; F.tx = c.tx; F.ty = c.ty;
      F.g._extra = ` scale(${c.k})`; api.place(F.g, c.tx, c.ty);
      (st.items || []).forEach(d => { if (d._hx === undefined) return; d._extra = ` scale(${c.k * (d._bs || 1)})`; api.place(d, F.X(d._hx), F.Y(d._hy)); d._home = { x: d._x, y: d._y }; });
      (F.on || []).forEach(f => f(F));
    }
    function fit(api, g, ext, mode) {
      const F = st.fit = { k: 1, tx: 0, ty: 0, g, mode: mode || 'full', on: [], X(x) { return this.tx + this.k * x; }, Y(y) { return this.ty + this.k * y; } };
      try {
        if (ext) F.box = api.el('rect', { x: ext[0], y: ext[1], width: ext[2] - ext[0], height: ext[3] - ext[1], fill: 'none', 'pointer-events': 'none' }, g);
        const c = fitCalc(api, g, F.mode); if (c) fitApply(api, c);
      } catch (e) { /* chưa đo được thì giữ nguyên */ }
      return F;
    }
    // Đổi chế độ khi cột bên phải hiện bảng hoặc trống trở lại: cảnh trượt nhẹ sang chỗ mới
    function refit(api, mode, force) {
      const F = st.fit; if (!F || !F.g || !F.g.isConnected || (F.mode === mode && !force)) return;
      F.mode = mode; let c;
      try { const e = F.g._extra, x = F.g._x, y = F.g._y; F.g._extra = ''; api.place(F.g, 0, 0); c = fitCalc(api, F.g, mode); F.g._extra = e; api.place(F.g, x, y); } catch (e) { return; }
      if (!c) return;
      const a = { k: F.k, tx: F.tx, ty: F.ty }, t0 = performance.now(), id = F.anim = (F.anim || 0) + 1;
      const step = now => {
        if (st.fit !== F || F.anim !== id || !F.g.isConnected) return;
        const u = Math.min(1, (now - t0) / 260), e = 1 - Math.pow(1 - u, 3);
        fitApply(api, { k: a.k + (c.k - a.k) * e, tx: a.tx + (c.tx - a.tx) * e, ty: a.ty + (c.ty - a.ty) * e });
        if (u < 1) requestAnimationFrame(step);
      };
      fitApply(api, { k: a.k + (c.k - a.k) * 0.02, tx: a.tx, ty: a.ty }); requestAnimationFrame(step);
    }
    function clear(api) {
      if (st.g) st.g.remove();
      (st.items || []).forEach(x => x.remove()); st.items = [];
      if (st.fo) { st.fo.remove(); st.fo = null; }
      st.g = api.g(api.svg, 0, 0);
      return st.g;
    }
    function build(api) {
      st = { g: null, rows: [], obs: [], concl: {}, calc: [], runs: {}, info: {}, store: {}, means: parts.map(() => ({})), hint: null, data: parts.map(() => ({})), auto: null, miss: 0, blocked: parts.map(() => ({})), par: parts.map(p => { const o = {}; (p.params || []).forEach(q => { o[q.key] = q.value; }); return o; }) };
      const g = clear(api);
      api.text(g, 350, 250, cfg.icon || '🧪', 90);
      api.text(g, 350, 300, cfg.name, 26);
    }

    // ---------- bình chứa mẫu ----------
    // Bố cục chung của một phép thử (quy tắc rút ra từ HS 1.1): mẫu phóng to ở bên trái, cột bên phải là kệ lọ thuốc thử và nút thao tác.
    // nB = số lọ bày trên kệ, act = có nút thao tác. Trả về hình học cho vessels() và vị trí kệ, nút, tiêu đề, vùng căn.
    const isFlat = k => k === 'well' || k === 'pad' || k === 'cell';
    function layout(samples, kind, nB, act) {
      const n = samples.length, flat = isFlat(kind), L0 = 100, BS = 1.4, yr = 250;
      if (kind === 'cell') {   // một thị trường kính hiển vi lớn, nhãn hai bên; cột dụng cụ ở bên phải
        const rackW = 610, rackR = L0 + rackW, xr = k => rackR + 100 + 118 * k, right = nB ? xr(nB - 1) + 64 : rackR;
        return { G: { cx: L0 + 292, yb: 462, cy: 292, S: 1, gap: 0, lf: fs(17) }, flat: true, S: 1, BS, yr, xr, btn: null, rackW, title: [(L0 + right) / 2, 52], ext: [L0 - 10, 30, right + 10, 292 + 168 + 34] };
      }
      const S = flat ? (n <= 3 ? 1.9 : n === 4 ? 1.6 : 1.3) : (n <= 3 ? 1.7 : n === 4 ? 1.6 : n === 5 ? 1.4 : 1.2);
      const lf = fs(flat ? 16 : (S > 1.3 ? 18 : 16)), unit = flat ? 78 * S : 72 * S, edge = flat ? 120 * S : 112 * S, cap = !flat && n >= 6 ? 760 : 620;
      const need = Math.max.apply(null, samples.map(q => (q.s || q.n).length)) * lf * 0.6 + 14;
      let gap = Math.max(unit, Math.min(need, flat ? 190 : (n <= 3 ? 185 : 150)));
      if (n > 1 && gap * (n - 1) + edge > cap) gap = Math.max(flat ? 66 * S : 44 * S, (cap - edge) / (n - 1));
      const rackW = gap * (n - 1) + edge, cx = L0 + rackW / 2, rackR = L0 + rackW, cy = 300, yb = 462;
      const xr = k => rackR + 100 + 118 * k;
      let right = rackR, btn = null;
      if (nB) { right = xr(nB - 1) + 64; if (act) btn = [(xr(0) + xr(nB - 1)) / 2, 432]; }
      else if (act) { btn = [rackR + 125, flat ? cy : yb - 150]; right = rackR + 125 + 96; }
      const bottom = Math.max(flat ? cy + 55 * S + 26 : 522, btn ? btn[1] + 44 : 0);
      return { G: { cx, yb, cy, S, gap, lf }, flat, S, BS, yr, xr, btn, rackW, title: [(L0 + right) / 2, 52], ext: [L0 - 10, 30, right + 10, bottom] };
    }
    // Thị trường kính hiển vi: tế bào biểu bì vảy hành. Bốn «mẫu» là bốn vùng của tế bào (nhân, nhân con, tế bào chất, không bào);
    // set(màu) tô đúng vùng đó ở mọi tế bào trong thị trường. Trước khi soi, thị trường bị che.
    let cellN = 0;
    function cellField(api, g, samples, G) {
      const cx = G.cx || 392, cy = G.cy || 292, R = 168, lf = G.lf || fs(17), uid = 'hsCell' + (++cellN) + '_' + Date.now().toString(36);
      const defs = api.el('defs', {}, g), cp = api.el('clipPath', { id: uid }, defs); api.el('circle', { cx, cy, r: R - 2 }, cp);
      api.el('circle', { cx, cy, r: R + 10, fill: '#39434E' }, g);
      const disc = api.el('circle', { cx, cy, r: R, fill: '#FCFCF7' }, g);
      const fld = api.el('g', { 'clip-path': `url(#${uid})` }, g), reg = [[], [], [], []], WALL = '#9AA68A';
      const cell = (x, y, w, h, nx, ny) => {
        api.el('rect', { x, y, width: w, height: h, rx: 14, fill: '#FDFDF9', stroke: WALL, 'stroke-width': 4 }, fld);
        reg[2].push([api.el('rect', { x: x + 7, y: y + 7, width: w - 14, height: h - 14, rx: 10, fill: 'none', 'stroke-width': 9 }, fld), 'stroke']);
        reg[3].push([api.el('rect', { x: x + 12, y: y + 12, width: w - 24, height: h - 24, rx: 8, stroke: 'rgba(120,140,160,.4)', 'stroke-width': 1.2 }, fld), 'fill']);
        reg[2].push([api.el('ellipse', { cx: nx, cy: ny, rx: 41, ry: 33 }, fld), 'fill']);
        reg[2].push([api.el('path', { d: `M${nx + 34} ${ny - 10} Q${x + w * 0.66} ${y + h * 0.26} ${x + w - 9} ${y + h * 0.4}`, fill: 'none', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, fld), 'stroke']);
        reg[0].push([api.el('ellipse', { cx: nx, cy: ny, rx: 30, ry: 24, stroke: 'rgba(40,70,60,.55)', 'stroke-width': 1.6 }, fld), 'fill']);
        [[-10, -5, 8], [12, 8, 6.5]].forEach(q => reg[1].push([api.el('circle', { cx: nx + q[0], cy: ny + q[1], r: q[2], stroke: 'rgba(90,40,60,.45)', 'stroke-width': 1 }, fld), 'fill']));
      };
      cell(cx - 254, cy - 186, 300, 122, cx - 44, cy - 118); cell(cx + 50, cy - 186, 300, 122, cx + 104, cy - 112);
      cell(cx - 454, cy - 60, 300, 120, cx - 300, cy); cell(cx - 150, cy - 60, 300, 120, cx - 70, cy + 12); cell(cx + 154, cy - 60, 300, 120, cx + 330, cy);
      cell(cx - 350, cy + 64, 300, 122, cx - 104, cy + 116); cell(cx - 46, cy + 64, 300, 122, cx + 62, cy + 120);
      const paint = (i, col) => reg[i].forEach(q => q[0].setAttribute(q[1], col));
      ['#E3E7E0', '#D5DAD3', '#ECEFE8', '#FFFFFF'].forEach((c, i) => paint(i, c));
      const cover = api.g(g, 0, 0); api.el('circle', { cx, cy, r: R, fill: '#D9E0E7' }, cover);
      api.text(cover, cx, cy - 8, 'Chưa soi', fs(22), '#5B6B7B', 800); api.text(cover, cx, cy + 22, 'Kéo kính hiển vi tới tiêu bản', fs(15), '#5B6B7B', 700);
      // điểm chỉ của từng vùng trên tế bào ở giữa thị trường, và chỗ đặt nhãn hai bên
      const P = [[cx - 62, cy + 2, 37, -1, cy - 58], [cx - 80, cy + 7, 15, -1, cy + 74], [cx + 66, cy + 53, 17, 1, cy + 86], [cx + 66, cy - 6, 38, 1, cy - 46]];
      const lead = api.g(g, 0, 0); lead.style.display = 'none';   // đường chỉ dẫn chỉ hiện khi đã soi
      return samples.map((s, i) => {
        const q = P[i] || P[P.length - 1], side = q[3], lx = cx + side * (R + 26), ly = q[4], ax = i === 0 ? cx - 50 : i === 1 ? cx - 87 : q[0], ay = i === 0 ? cy - 5 : i === 1 ? cy + 12 : q[1];
        api.el('path', { d: `M${lx - side * 6} ${ly - 6} L${ax} ${ay}`, fill: 'none', stroke: '#1F4E79', 'stroke-width': 2 }, lead); api.el('circle', { cx: ax, cy: ay, r: 3, fill: '#1F4E79' }, lead);
        const tx = api.text(g, lx, ly, s.s || s.n, lf, '#1F4E79', 800); tx.setAttribute('text-anchor', side < 0 ? 'end' : 'start');
        return { x: cx, y: cy, top: cy - R, S: 1, gap: 0, flat: true, rx: q[0], ry: q[1], rr: q[2], tx: lx + side * 12, ty: ly - 24, ts: 22, node: disc,
          set: col => { cover.style.display = 'none'; lead.style.display = ''; paint(i, col); } };
      });
    }

    // G: { cx tâm ngang, yb đáy ống, cy tâm khay, S hệ số phóng to, gap khoảng cách hai mẫu, lf cỡ chữ nhãn }
    function vessels(api, g, samples, kind, G) {
      G = G || {};
      const n = samples.length, S = G.S || 1, yb = G.yb || 438, cy = G.cy || 430, gap = G.gap || Math.min(100, 540 / Math.max(1, n - 1)), x0 = (G.cx || 350) - gap * (n - 1) / 2, flat = kind === 'well' || kind === 'pad';
      const lf = (G.lf || fs(flat ? 14 : (S > 1 ? 18 : 15))) * (PH() > 1 && n >= 5 ? 1.25 : 1);   // điện thoại: nhãn to hơn, phần vừa-một-hàng ở cuối hàm sẽ thu lại nếu chật
      const labs = [];
      if (kind === 'cell') return cellField(api, g, samples, G);
      // Giá ống nghiệm bằng gỗ: hai tấm bên, tấm trên có lỗ cho ống xuyên qua, tấm đáy đỡ ống. Phần sau vẽ trước ống, mép trước của tấm trên vẽ sau ống.
      const W1 = '#EDD3A6', W2 = '#DDB67F', W3 = '#C79A62', WE = '#A47645', xl = x0 - 40 * S, xr2 = x0 + gap * (n - 1) + 40 * S, dd = 6 * S, yT = yb - 104 * S, sw = 1.3 * S;
      const topFace = y => api.el('path', { d: `M${xl} ${y} L${xr2} ${y} L${xr2 + dd} ${y - dd} L${xl + dd} ${y - dd} Z`, fill: W1, stroke: WE, 'stroke-width': sw, 'stroke-linejoin': 'round' }, g);
      const sideBoard = x => {
        api.el('path', { d: `M${x + 11 * S} ${yb - 120 * S} l${dd} ${-dd} l0 ${134 * S} l${-dd} ${dd} Z`, fill: W3, stroke: WE, 'stroke-width': sw, 'stroke-linejoin': 'round' }, g);
        api.el('rect', { x, y: yb - 120 * S, width: 11 * S, height: 134 * S, rx: 2.5 * S, fill: W2, stroke: WE, 'stroke-width': sw }, g);
      };
      const rackBack = () => {
        sideBoard(xr2);
        topFace(yb + 3 * S); api.el('rect', { x: xl, y: yb + 3 * S, width: xr2 - xl, height: 10 * S, fill: W2, stroke: WE, 'stroke-width': sw }, g);
        topFace(yT);
        samples.forEach((_, i) => api.el('ellipse', { cx: x0 + gap * i + dd / 2, cy: yT - dd / 2, rx: 17 * S, ry: 2.5 * S, fill: '#8A6540' }, g));
      };
      const rackFront = () => { api.el('rect', { x: xl, y: yT, width: xr2 - xl, height: 8 * S, fill: W2, stroke: WE, 'stroke-width': sw }, g); sideBoard(xl - 11 * S); };
      if (flat) api.el('rect', { x: x0 - 60 * S, y: cy - 55 * S, width: gap * (n - 1) + 120 * S, height: 110 * S, rx: 18 * S, fill: '#FFFFFF', stroke: '#D5DEE8', 'stroke-width': 3 }, g);
      else rackBack();
      const out = samples.map((s, i) => {
        const x = x0 + gap * i;
        if (flat) {
          const w = api.g(g, x, cy); w._extra = ` scale(${S})`; api.place(w);
          const r = Math.min(30, gap / S / 2 - 8);
          const c = kind === 'pad' ? api.el('rect', { x: -r, y: -r * 0.7, width: 2 * r, height: 1.4 * r, rx: 9, fill: s.c || '#F1F4F7', stroke: '#B9C6D3', 'stroke-width': 3 }, w)
            : api.el('circle', { cx: 0, cy: 0, r, fill: s.c || '#F1F4F7', stroke: '#D5DEE8', 'stroke-width': 3 }, w);
          // s.art: hình của chính mẫu vật trong giếng (hồ, lát củ, hạt cơm, bột, bông, giọt dung dịch); nhỏ thuốc thử thì mẫu đổi màu
          const art = kind === 'well' && s.art, ob = art ? api.g(w, 0, 0) : null, E = 'rgba(70,80,90,.6)';
          const drawArt = col => {
            ob.innerHTML = ''; const a = s.art, f = d => col || d;
            if (col && a !== 'sol') api.el('ellipse', { cx: 0, cy: 2, rx: r * 0.84, ry: r * 0.74, fill: col, opacity: 0.38 }, ob);
            if (a === 'sol') { api.el('ellipse', { cx: 0, cy: 1, rx: r * 0.72, ry: r * 0.64, fill: f('rgba(190,225,245,.62)'), stroke: col ? E : '#8DB9D8', 'stroke-width': 1.5 }, ob); api.el('path', { d: `M${-r * 0.42} ${-r * 0.2} q${r * 0.2} ${-r * 0.24} ${r * 0.5} ${-r * 0.16}`, fill: 'none', stroke: 'rgba(255,255,255,.9)', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, ob); }
            else if (a === 'paste') { api.el('path', { d: `M${-r * 0.66} ${r * 0.1} Q${-r * 0.7} ${-r * 0.5} ${-r * 0.1} ${-r * 0.5} Q${r * 0.7} ${-r * 0.56} ${r * 0.66} ${r * 0.05} Q${r * 0.6} ${r * 0.56} ${-r * 0.05} ${r * 0.5} Q${-r * 0.6} ${r * 0.5} ${-r * 0.66} ${r * 0.1} Z`, fill: f('#ECEEE4'), stroke: E, 'stroke-width': 1.3 }, ob); api.el('path', { d: `M${-r * 0.36} ${-r * 0.2} q${r * 0.2} ${-r * 0.18} ${r * 0.44} ${-r * 0.1}`, fill: 'none', stroke: 'rgba(255,255,255,.8)', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, ob); }
            else if (a === 'slice') { api.el('ellipse', { cx: 0, cy: 0, rx: r * 0.74, ry: r * 0.56, fill: f('#F4E3A1'), stroke: col ? E : '#B28D3A', 'stroke-width': 2.2 }, ob); api.el('ellipse', { cx: 0, cy: 0, rx: r * 0.56, ry: r * 0.4, fill: 'none', stroke: col ? 'rgba(255,255,255,.35)' : 'rgba(170,135,55,.5)', 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, ob); }
            else if (a === 'rice') [[-.36, -.16, 20], [.06, -.32, -15], [.4, -.05, 40], [-.1, .06, -30], [.26, .28, 10], [-.4, .26, -10], [0, .4, 25]].forEach(q => api.el('ellipse', { cx: q[0] * r, cy: q[1] * r, rx: r * 0.25, ry: r * 0.11, transform: `rotate(${q[2]} ${q[0] * r} ${q[1] * r})`, fill: f('#FFFFFA'), stroke: col ? 'rgba(255,255,255,.45)' : E, 'stroke-width': 1.1 }, ob));
            else if (a === 'flour') { api.el('path', { d: `M${-r * 0.72} ${r * 0.34} Q${-r * 0.46} ${-r * 0.6} 0 ${-r * 0.52} Q${r * 0.5} ${-r * 0.56} ${r * 0.72} ${r * 0.34} Q0 ${r * 0.58} ${-r * 0.72} ${r * 0.34} Z`, fill: f('#FBF7EA'), stroke: E, 'stroke-width': 1.3 }, ob); [[-.3, .05], [.1, -.2], [.32, .12], [-.05, .25], [-.2, -.25]].forEach(q => api.el('circle', { cx: q[0] * r, cy: q[1] * r, r: 1.3, fill: col ? 'rgba(255,255,255,.4)' : '#D8CFB8' }, ob)); }
            else if (a === 'cotton') [[-.32, .06, .34], [.06, -.22, .37], [.36, .08, .31], [.02, .26, .33], [-.1, -.02, .32]].forEach(q => api.el('circle', { cx: q[0] * r, cy: q[1] * r, r: q[2] * r, fill: f('#FFFFFF'), stroke: col ? 'rgba(90,60,20,.45)' : '#B4BFCA', 'stroke-width': 1.2 }, ob));
          };
          if (art) { c.setAttribute('fill', '#F1F4F7'); drawArt(s.c0 || null); }
          const ov = api.g(w, 0, 0);
          labs.push(api.text(g, x, cy - 55 * S - 10, s.s || s.n, lf, '#1F4E79', 800));
          return { x, y: cy, top: cy - 34 * S, S, gap, flat: true, set: (col, res) => { if (art) drawArt(col); else c.setAttribute('fill', col); ov.innerHTML = ''; if (res && res.pin) pin(api, ov, res.pin); }, node: c };
        }
        const wrap = api.g(g, x, yb); wrap._extra = ` scale(${S})`; api.place(wrap);
        const t = A.tube(api, wrap, 0, 0, { h: 140 });
        labs.push(api.text(g, x, yb + 24 * S + lf, s.s || s.n, lf, '#1F4E79', 800));
        const ov = api.g(t, 0, 0), edge = 'rgba(60,80,100,.55)';
        const heap = (col, h) => api.el('path', { d: `M-13 ${-15 - h} L-13 -15 A13 13 0 0 0 13 -15 L13 ${-15 - h} Q0 ${-22 - h} -13 ${-15 - h} Z`, fill: col, stroke: edge, 'stroke-width': 1.2 }, ov);
        // res: { solid } chất rắn dưới đáy ống · { ppt } kết tủa lắng và lơ lửng · { milky } vẩn đục · { layer } lớp nổi phía trên
        const set = (col, res) => {
          res = res || {}; ov.innerHTML = '';
          if (res.solid) { t.fill('', 0); heap(col, 26); return; }
          t.fill(res.clot ? (res.mc || 'rgba(252,252,246,.98)') : res.flake ? (res.mc || 'rgba(244,244,234,.93)') : res.milky ? (res.mc || 'rgba(250,250,246,.97)') : col, 0.55);
          if (res.layer) api.el('rect', { x: -13, y: -81, width: 26, height: 14, fill: res.layer, stroke: 'rgba(120,100,20,.5)', 'stroke-width': 1 }, ov);
          if (res.ppt) { heap(res.ppt, 16); [[-6, -44], [5, -52], [-3, -62], [7, -70], [-7, -74], [2, -38]].forEach(q => api.el('circle', { cx: q[0], cy: q[1], r: 2.2, fill: res.ppt, stroke: edge, 'stroke-width': 0.8 }, ov)); }
          // { milky } vẩn đục đều · { clot } khối đông đặc, trắng đục · { flake } tủa bông lơ lửng và lắng dần · { hot: 1..2 } hơi nóng bốc lên miệng ống
          if (res.clot) {   // khối đông đặc: một khối trắng đục liền, mặt trên gồ ghề, có vài vết nứt
            api.el('path', { d: 'M-13 -15 A13 13 0 0 0 13 -15 L13 -76 q-3 -4 -6 -1 q-3 3 -6 -1 q-3 -4 -7 0 q-3 3 -7 -2 Z', fill: res.lc || '#FFFFFF', stroke: 'rgba(120,120,100,.55)', 'stroke-width': 1 }, ov);
            ['M-8 -62 q4 6 1 12 q-3 5 2 10', 'M6 -68 q-3 7 1 13', 'M-3 -34 q5 4 2 10', 'M7 -44 q-4 5 -1 11'].forEach(d => api.el('path', { d, fill: 'none', stroke: 'rgba(140,140,120,.5)', 'stroke-width': 0.9, 'stroke-linecap': 'round' }, ov));
          }
          if (res.flake) {   // tủa bông: mảnh tủa trắng không đều lơ lửng trong dịch vẩn đục, một phần đã lắng xuống đáy
            api.el('path', { d: 'M-13 -15 A13 13 0 0 0 13 -15 L13 -24 q-4 -4 -8 -1 q-4 3 -8 -1 q-5 -3 -10 2 Z', fill: res.lc || '#FFFFFF', stroke: edge, 'stroke-width': 0.8 }, ov);
            [[-8, -34, 20, 1], [3, -41, -30, 1.2], [-4, -52, 10, .9], [6, -60, 40, 1.1], [-8, -68, -15, 1], [1, -74, 60, .8], [8, -47, 35, .9], [-1, -62, 5, 1.1], [-9, -45, 70, .8]].forEach(q => api.el('path', { d: 'M-3 0 L-1 -2.4 L2.6 -1.6 L3.4 1 L0.6 2.6 L-2 1.8 Z', transform: `translate(${q[0]} ${q[1]}) rotate(${q[2]}) scale(${q[3]})`, fill: res.lc || '#FFFFFF', stroke: 'rgba(110,115,105,.75)', 'stroke-width': 0.7, 'stroke-linejoin': 'round' }, ov));
          }
          if (res.hot) for (let b = 0; b < (res.hot > 1 ? 3 : 2); b++) { const q = api.el('path', { d: `M${-7 + b * 7} -151 q4 -5 0 -10 q-4 -5 0 -10${res.hot > 1 ? ' q4 -5 0 -10' : ''}`, fill: 'none', stroke: 'rgba(150,160,172,.85)', 'stroke-width': 1.7, 'stroke-linecap': 'round', class: 'hs-st' }, ov); q.style.animationDelay = (-b * 0.5) + 's'; }
          // { fib } sợi tủa trắng ở mặt phân cách hai lớp (0..3 hoặc 'bits' = vụn); { rod } que đang cuộn sợi
          if (res.fib === 'bits') [[-7, -62], [-1, -58], [6, -63], [2, -52], [-5, -50], [7, -55]].forEach(q => api.el('rect', { x: q[0], y: q[1], width: 3.2, height: 2, fill: '#FFFFFF', stroke: edge, 'stroke-width': 0.5 }, ov));
          else if (res.fib) for (let i = 0; i < res.fib * 2; i++) api.el('path', { d: `M${-10 + (i % 2) * 2} ${-65 + i * 2.6} q4 -3 8 0 t8 0`, fill: 'none', stroke: '#FFFFFF', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: res.fib > 1 ? 1 : .7 }, ov);
          // { fizz: 1..3 } bọt khí đang sủi trong ống (bọt chạy lên nhờ CSS .hs-fz)
          if (res.fizz) { for (let b = 0; b < res.fizz * 4; b++) { const q = api.el('circle', { cx: -9 + (b * 7) % 19, cy: -24 - (b * 11) % 26, r: 1.5 + (b % 3) * 0.7, fill: 'rgba(255,255,255,.92)', stroke: edge, 'stroke-width': 0.7, class: 'hs-fz' }, ov); q.style.animationDelay = (-(b * 0.19) % 1).toFixed(2) + 's'; } if (res.fizz > 1) [-9, -4.5, 0, 4.5, 9].forEach((x2, b) => api.el('circle', { cx: x2, cy: -82 - (b % 2), r: 2.6, fill: '#FFFFFF', stroke: edge, 'stroke-width': 0.7 }, ov)); }
          if (res.rod) { api.el('line', { x1: 9, y1: -150, x2: -2, y2: -66, stroke: '#9CC4DF', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, ov); api.el('ellipse', { cx: -1, cy: -70, rx: 7, ry: 9, fill: '#FFFFFF', stroke: edge, 'stroke-width': 0.9 }, ov); }
        };
        if (s.solid) set(s.c || '#FFFFFF', { solid: true }); else t.fill(s.c || A.LIQ, s.lv || 0.42);
        return { x, y: yb, top: yb - 148 * S, S, gap, set, node: t, solid: !!s.solid, c0: s.c };
      });
      if (!flat) rackFront();
      // Nhãn mẫu nằm trên một hàng: nhãn dài hơn khoảng cách hai mẫu thì thu nhỏ chữ; chỉ so le khi phải thu nhỏ quá 22%.
      let mw = 0; labs.forEach(tx => { let w0 = 0; try { w0 = tx.getComputedTextLength(); } catch (e) { w0 = 0; } if (!w0) w0 = tx.textContent.length * lf * 0.58; if (w0 > mw) mw = w0; });
      if (mw > gap - 8 && n > 1) { const k2 = (gap - 8) / mw; if (k2 >= 0.78) labs.forEach(tx => tx.setAttribute('font-size', (lf * k2).toFixed(1))); else labs.forEach((tx, i) => { if (i % 2) tx.setAttribute('y', +tx.getAttribute('y') + (flat ? -1 : 1) * lf * 1.25); }); }
      return out;
    }
    function actionBtn(api, g, label, at, cb) {
      const b = api.g(g, at ? at[0] : 700, at ? at[1] : 190), z = PH() > 1 ? 1.3 : 1;
      api.el('rect', { x: -70 * z, y: -26 * z, width: 140 * z, height: 52 * z, rx: 26 * z, fill: '#F2994A', stroke: '#C8742A', 'stroke-width': 3 }, b);
      api.text(b, 0, 7 * z, label, 19 * z, '#FFFFFF', 800);
      api.setOn(b, true); api.tapable(b, () => { b.style.display = 'none'; cb(); });
      return b;
    }

    // ---------- quyết định cách làm: chọn sai thì thấy ngay hậu quả ("Sai nhanh, học nhanh") ----------
    // Bảng chọn ở góc phải có che phần nào của cảnh (ở bố cục đầy màn hình) không? Không che thì giữ nguyên bố cục.
    function clearOf(api, card) {
      const F = st.fit; if (!F || !F.g || !F.g.isConnected || !card) return false;
      try {
        if (F.mode !== 'full') { const e = F.g._extra, x = F.g._x, y = F.g._y; F.g._extra = ''; api.place(F.g, 0, 0); const c = fitCalc(api, F.g, 'full'); F.g._extra = e; api.place(F.g, x, y); if (!c) return false; F.anim = (F.anim || 0) + 1; F.mode = 'full'; fitApply(api, c); }
        const r = card.getBoundingClientRect(), hit = n => { if (!n || n === F.box || n.style.display === 'none') return false; const b = n.getBoundingClientRect(); return b.width > 0 && b.right > r.left - 10 && b.left < r.right + 10 && b.bottom > r.top - 6 && b.top < r.bottom + 10; };
        return ![...F.g.children].concat(st.items || []).some(hit);
      } catch (e) { return false; }
    }
    function decide(api, pre, cb) {
      const todo = !pre ? [] : (Array.isArray(pre) ? pre : [pre]); let k = 0;
      const back = st.fit && st.fit.mode;
      const one = () => {
        if (k >= todo.length) { st.auto = null; if (todo.length && back) refit(api, back); cb(); return; }
        const p = todo[k], order = shuffle(p.o.map((_, i) => i)); let ctl;
        const arm = () => {
          api.say(p.q); setHint('Chọn một cách làm ở bảng bên phải');
          ctl = api.choices({
            label: p.label || 'Em chọn cách làm', items: order.map(i => ({ t: p.o[i].t, v: i })), value: null, onPick(v) {
              const o = p.o[v]; ctl.remove();
              if (o.ok) {
                NL.audio.play('pop'); st.rows.push([p.n || 'Cách làm', 'Lựa chọn', o.t]); k++;
                if (o.good) NL.learn.card({ kicker: '✅ Chọn đúng: ' + o.t, text: o.good, sub: o.goodSub || '', btn: 'Tiếp ➜' }, one); else one();
                return;
              }
              st.miss++; api.lesson({ title: o.title || 'Sai nhanh, học nhanh', text: o.bad, sub: o.sub || 'Em chọn lại cách làm nhé.', pic: typeof o.pic === 'function' ? o.pic() : o.pic }, arm);
            }
          });
          ctl.card.classList.add('hs-glow'); if (!clearOf(api, ctl.card)) refit(api, 'panel', true);
          st.auto = () => { ctl.set(p.o.findIndex(o => o.ok)); return 'decide'; };
        };
        arm();
      };
      one();
    }

    // ---------- ghi hiện tượng từng mẫu rồi kết luận (dùng chung cho mọi kiểu phép thử) ----------
    // vs[i] của vessels(): { x, y, top, S, gap, flat }. Cảnh tự vẽ có thể cho thẳng { rx, ry, rr } (vòng khoanh) và { tx, ty, ts } (dấu ✓).
    function recordObs(api, g, t, ti, samples, vs) {
      const P = v => ({
        rx: v.rx !== undefined ? v.rx : v.x, ry: v.ry !== undefined ? v.ry : (v.flat ? v.y : v.y - 50 * v.S), rr: v.rr || Math.min(46 * v.S, vs.length > 1 ? v.gap / 2 - 3 : 999),
        tx: v.tx !== undefined ? v.tx : v.x, ty: v.ty !== undefined ? v.ty : (v.flat ? v.y + 49 * v.S : v.top - 10), ts: v.ts || (v.flat ? 15 * v.S : 22 * v.S)
      });
      let i = 0, tbl = null; const done = [], opts = shuffle([...new Set(t.res.map(r => r.t).concat(t.more || []))]), p0 = P(vs[0]);
      const ring = api.el('circle', { cx: p0.rx, cy: p0.ry, r: p0.rr, fill: 'none', stroke: '#F2C94C', 'stroke-width': 5, 'stroke-dasharray': '8 6' }, g);
      const nextOne = () => {
        if (i >= samples.length) {
          ring.remove(); st.auto = null; if (ctl) ctl.remove();
          if (t.infer) {
            api.say('Từ các hiện tượng vừa ghi, em rút ra kết luận'); setHint('Trả lời câu hỏi kết luận ở khung bên phải');
            askIn(t.infer, '🧠 Kết luận', () => {
              st.concl[ti] = t.infer.o[t.infer.a];
              const fin = () => { api.say('Đã ghi xong phép thử này'); api.done(); };
              if (t.infer.more) NL.learn.card({ kicker: '🔬 ' + (t.infer.moreTitle || 'Giải thích kĩ hơn'), pic: typeof t.infer.pic === 'function' ? t.infer.pic() : t.infer.pic, text: t.infer.more, sub: t.infer.moreSub || '', btn: 'Đã hiểu ➜' }, fin); else fin();
            });
          } else { api.say('Đã ghi xong phép thử này'); api.done(); }
          return;
        }
        const q = P(vs[i]); ring.setAttribute('cx', q.rx); ring.setAttribute('cy', q.ry); ring.setAttribute('r', q.rr);
        api.say(`Em thấy gì ở mẫu «${samples[i].n}»? Chọn ở bảng bên phải`); setHint('Nhìn mẫu đang được khoanh, rồi chọn hiện tượng ở bảng bên phải');
      };
      const ctl = api.choices({
        label: 'Hiện tượng quan sát được', items: opts.map(o => ({ t: o, v: o })), value: null, onPick(v) {
          if (i >= samples.length) return;
          if (v !== t.res[i].t) { st.miss++; NL.game.toast('Chưa khớp. Em nhìn lại mẫu đang được khoanh nhé'); return; }
          const q = P(vs[i]); NL.audio.play('pop'); api.text(g, q.tx, q.ty, '✓', q.ts, '#2E9E5B');
          done.push([samples[i].s || samples[i].n, v]); tbl.set(done); st.obs.push([ti, samples[i].s || samples[i].n, v]);
          i++; nextOne();
        }
      });
      ctl.card.classList.add('hs-glow');
      tbl = api.table(['Mẫu', 'Hiện tượng']); tbl.card.classList.add('hs-tbl'); refit(api, 'panel', true);
      st.auto = () => { if (i < samples.length) { ctl.set(t.res[i].t); return 'pick'; } return false; };
      nextOne();
    }

    // ---------- phép thử có cảnh tự vẽ: học sinh tự tay kéo dụng cụ theo từng bước (đặt ghim, đưa đèn cồn tới ống…) ----------
    // t.stage(api, g, env) vẽ cảnh và trả về { title:[x,y], ext, vs, items:[{id,x,y,s,draw,hidden}], steps:[{item,to:[x,y],snap:[x,y],r,say,hint,before,run(done,el,env)}], ready, recExt, recTitle }
    function runStage(api, ti) {
      const t = tests[ti], samples = t.samples || cfg.samples, g = clear(api); badge(api);
      const env = { fs, PH, samples, vessels: (sm, kind, G) => vessels(api, g, sm, kind, G), say: m => api.say(m), wait: (sec, f) => api.wait(sec, f), toast: m => NL.game.toast(m), sound: n => NL.audio.play(n) };
      const sc = t.stage(api, g, env);
      const ttl = api.text(g, sc.title[0], sc.title[1], t.n, fs(22));
      const F = fit(api, g, sc.ext, 'full'), items = {};
      (sc.items || []).forEach(it => {
        const d = api.g(api.svg, F.X(it.x), F.Y(it.y)); d._hx = it.x; d._hy = it.y; d._bs = it.s || 1; d._extra = ` scale(${F.k * d._bs})`; api.place(d);
        it.draw(d); if (it.hidden) d.style.display = 'none'; st.items.push(d); items[it.id] = d;
      });
      // đưa một dụng cụ tới toạ độ của cảnh (và nhớ chỗ mới để khi căn lại bố cục nó không nhảy về chỗ cũ)
      env.move = (d, x, y, ms, cb) => { d._hx = x; d._hy = y; api.tween(d, F.X(x), F.Y(y), ms || 300, cb); };
      env.items = items;
      let k = 0;
      const next = () => {
        if (k >= sc.steps.length) {
          api.wait(0.5, () => {
            if (sc.recExt && F.box) { F.box.setAttribute('x', sc.recExt[0]); F.box.setAttribute('y', sc.recExt[1]); F.box.setAttribute('width', sc.recExt[2] - sc.recExt[0]); F.box.setAttribute('height', sc.recExt[3] - sc.recExt[1]); }
            if (sc.recTitle) ttl.setAttribute('x', sc.recTitle);
            (sc.recGone || []).forEach(e => e.remove());
            (sc.recHide || []).forEach(id => { if (items[id]) { api.setOn(items[id], false); items[id].style.display = 'none'; } });
            recordObs(api, g, t, ti, samples, sc.vs);
          });
          return;
        }
        const s = sc.steps[k++], d = items[s.item], sn = s.snap || s.to, target = {};
        const aim = () => Object.assign(target, { x: F.X(s.to[0]), y: F.Y(s.to[1]), r: (s.r || 90) * F.k, sx: F.X(sn[0]), sy: F.Y(sn[1]) });
        aim(); F.on.push(aim);
        if (s.before) s.before(d, env);
        d.style.display = ''; api.say(s.say); setHint(s.hint || s.say);
        api.setOn(d, true);
        hsDrag(api, d, { target, onDrop: () => { d._hx = sn[0]; d._hy = sn[1]; setHint('Em quan sát hiện tượng trên bàn'); s.run(next, d, env); } });
        // thả trượt thì dụng cụ về đúng chỗ nghỉ của nó (d._hx, d._hy), kể cả khi lúc được bật sáng nó còn đang trượt về kệ
        const rest = () => { if (d._on) d._home = { x: F.X(d._hx), y: F.Y(d._hy) }; }; rest(); F.on.push(rest);
      };
      decide(api, t.pre, () => { if (sc.ready) sc.ready(); next(); });
    }

    // ---------- phép thử nhiều bước, học sinh tự tay làm từng bước (chuẩn rút từ Khu 1, dùng cho Khu 2 đến 6) ----------
    // t.flow = danh sách bước. Mỗi bước học sinh kéo một thứ tới giá mẫu:
    //   { pour: { n, s, c }, only, to, say }                 kéo lọ; lọ rót vào các mẫu (only = chỉ số các mẫu được rót)
    //   { bath: 'Nồi cách thuỷ|đang sôi', seq, clock, ms }    kéo cả giá ống thả vào nồi; màu đổi dần theo seq; rồi kéo giá ra
    //   { tool: 'rod', n: 'Đũa thuỷ tinh', anim, only, seq, to, ms, say }   kéo dụng cụ tới giá mẫu
    //   { wait: 'Để yên cho tách lớp', seq, clock, ms }       chờ; hiện tượng đổi dần
    // to và mỗi phần tử của seq: một mảng theo mẫu; mỗi ô là màu, hoặc { c, ppt, milky, layer, solid }, hoặc null (giữ nguyên)
    // ov = { t, done }: chạy một phép thử phụ (mẫu lạ cạnh hai ống chuẩn) theo đúng chuỗi thao tác; xong thì gọi ov.done thay cho bước ghi hiện tượng
    function runFlow(api, ti, ov) {
      const t = ov ? ov.t : tests[ti], samples = t.samples || cfg.samples, g = clear(api), flat = isFlat(t.vessel);
      badge(api);
      const B = [], T = [];
      t.flow.forEach(s => { if (s.pour && !B.some(b => b.n === s.pour.n)) B.push(s.pour); if (s.tool && !T.some(x => x.n === s.n)) T.push(s); });
      (t.decoy || []).forEach(b => B.push(b));
      // t.bottles: bày nguyên cả kệ theo thứ tự cố định (ví dụ HS 1.1: năm lọ thuốc thử đứng yên một chỗ ở mọi phép thử)
      if (t.bottles) { B.length = 0; t.bottles.forEach(b => B.push(b)); }
      const Lo = layout(samples, t.vessel, Math.max(B.length, T.length, 1), false), BS = Lo.BS, xr = Lo.xr, yr = Lo.yr, yt = B.length ? 438 : yr + 60;
      const ttl = api.text(g, Lo.title[0], Lo.title[1], t.n, fs(22));
      const shelf = B.length ? api.el('rect', { x: xr(0) - 58, y: yr + 42 * BS, width: xr(B.length - 1) - xr(0) + 116, height: 9, rx: 4, fill: '#C99A6B' }, g) : null;
      const F = fit(api, g, Lo.ext, 'full');
      const item = (x, y, sc) => { const d = api.g(api.svg, F.X(x), F.Y(y)); d._hx = x; d._hy = y; d._bs = sc; d._extra = ` scale(${F.k * sc})`; api.place(d); st.items.push(d); return d; };
      // giá mẫu là một khối kéo được (để thả vào nồi cách thuỷ); toạ độ bên trong trùng toạ độ của cảnh
      const rk = item(0, 0, 1), vs = vessels(api, rk, samples, t.vessel, Lo.G);
      rk._ghostOff = () => ({ x: F.k * (vs[0].x + vs[vs.length - 1].x) / 2, y: F.k * (flat ? vs[0].y : vs[0].y - 70 * vs[0].S) });
      const lf = PH() > 1 ? 16 : 14;
      const bots = B.map((r, i) => { const d = item(xr(i), yr, BS); A.dropper(api, d, 0, 0, '', r.c); (r.s || r.n).split('|').forEach((ln, j) => api.text(d, 0, 61 + j * (lf + 2), ln, lf, '#1F4E79', 800)); return d; });
      const TS = 1.9, tf = PH() > 1 ? 12.5 : 10.5, lc = n => { const t = n.replace('|', ' '); return /^[A-ZĐ][a-zà-ỹ]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t; };
      const tools = T.map((s, i) => { const d = item(xr(i) + (B.length ? 0 : 0), yt, TS); (TOOL[s.tool] || TOOL.box)(api, d); (s.s || s.n).split('|').forEach((ln, j) => api.text(d, 0, 40 + j * (tf + 1), ln, tf, '#1F4E79', 800)); return d; });
      const all = vs.map((_, i) => i), mid = (vs[0].x + vs[vs.length - 1].x) / 2;
      samples.forEach((q, i) => { if (q.layer) vs[i].set(q.c, { layer: q.layer }); if (q.milky || q.clot || q.flake || q.hot) vs[i].set(q.c, q); });
      const put = (i, q) => { if (q === null || q === undefined) return; if (typeof q === 'string') vs[i].set(q, vs[i].solid ? { ppt: vs[i].c0 } : null); else vs[i].set(q.c, q); };
      const putAll = (arr, only) => { if (arr === null || arr === undefined) return; (only || all).forEach(i => put(i, Array.isArray(arr) ? arr[i] : arr)); };
      const staged = (seq, ms, clock, only, cb) => {
        let j = 0; const lab = clock ? api.text(g, Lo.title[0], Lo.title[1] + fs(27), '', fs(17), '#B3541E', 800) : null;
        const one = () => { if (j >= seq.length) { if (lab) lab.remove(); cb(); return; } putAll(seq[j], only); if (lab) lab.textContent = '⏱ ' + (clock[j] || ''); j++; api.wait((ms || 900) / 1000, one); };
        one();
      };
      const aimAt = (only, lift) => {
        const tg = {}, v1 = only && only.length === 1 ? vs[only[0]] : null;
        const f = () => Object.assign(tg, { x: F.X(v1 ? v1.x : mid), y: F.Y(flat ? vs[0].y : vs[0].y - 80 * vs[0].S), r: (v1 ? 120 : Lo.rackW / 2 + 60) * F.k, sx: F.X(v1 ? v1.x : mid), sy: F.Y((v1 || vs[0]).top - lift - (flat && lift > 0 ? 44 : 0)) });
        f(); F.on.push(f); return tg;
      };
      const offAll = () => bots.concat(tools).forEach(d => api.setOn(d, false));
      let k = 0;
      const finish = () => {
        vs.forEach((v, i) => v.set(t.res[i].c, t.res[i]));
        bots.concat(tools).forEach(d => { d.style.display = 'none'; }); if (shelf) shelf.remove();
        if (F.box) { F.box.setAttribute('width', Lo.G.cx * 2 - Lo.ext[0] * 2); ttl.setAttribute('x', Lo.G.cx); }
        api.wait(0.5, () => (ov ? ov.done(rk, vs) : recordObs(api, rk, t, ti, samples, vs)));
      };
      const next = () => {
        offAll();
        const pv = k ? t.flow[k - 1] : null; if (pv && pv.toast) NL.game.toast(pv.toast);
        if (k >= t.flow.length) { finish(); return; }
        const s = t.flow[k++];
        if (s.ask) { decide(api, s.ask, () => api.wait(0.32, next)); return; }
        if (s.info) { NL.learn.card({ kicker: '🔬 ' + s.info.k, text: s.info.t, sub: s.info.sub || '', btn: 'Đã hiểu ➜' }, () => api.wait(0.2, next)); return; }   // thẻ giải thích ngay tại bước vừa làm
        if (s.see) { seeStep(s); return; }   // câu chọn cách làm hỏi đúng tại bước thao tác mà nó thuộc về
        if (s.pour) pourStep(s); else if (s.bath) bathStep(s); else if (s.wait) { api.say(s.wait); setHint('Em quan sát hiện tượng trên bàn'); staged(s.seq || [s.to], s.ms, s.clock, s.only, next); } else toolStep(s);
      };
      // Ghi hiện tượng ngay giữa chuỗi thao tác (ví dụ lúc ống còn nóng), trước khi làm bước tiếp theo
      const seeStep = s => {
        const o = s.see, list = s.only || all, want = i => Array.isArray(o.res) ? o.res[i] : o.res, back = st.fit && st.fit.mode; let j = 0;
        const opts = shuffle([...new Set(list.map(want).concat(o.more || []))]);
        api.say(o.q || 'Em thấy gì lúc này? Chọn ở bảng bên phải'); setHint('Nhìn mẫu rồi chọn hiện tượng ở bảng bên phải');
        const ctl = api.choices({ label: 'Hiện tượng quan sát được', items: opts.map(x => ({ t: x, v: x })), value: null, onPick(v) {
          const i = list[j]; if (v !== want(i)) { st.miss++; NL.game.toast('Chưa khớp. Em nhìn lại mẫu trên bàn nhé'); return; }
          NL.audio.play('pop'); st.obs.push([ti, (samples[i].s || samples[i].n) + ' · ' + o.n, v]); j++;
          if (j >= list.length) { ctl.remove(); st.auto = null; if (back) refit(api, back); api.wait(0.32, next); }
        } });
        ctl.card.classList.add('hs-glow'); if (!clearOf(api, ctl.card)) refit(api, 'panel', true);
        st.auto = () => { if (j < list.length) { ctl.set(want(list[j])); return 'pick'; } return false; };
      };
      const pourStep = s => {
        const me = B.findIndex(b => b.n === s.pour.n), list = s.only || all, tg = aimAt(s.only, 34 + 40 * BS);
        api.say(s.say || `Kéo lọ ${s.pour.n} tới giá mẫu`); setHint(B.length > 1 ? 'Chọn đúng lọ trên kệ rồi kéo thả vào mẫu' : `Kéo lọ ${s.pour.n} đang sáng thả vào mẫu`);
        [me].concat(B.map((_, i) => i).filter(i => i !== me)).forEach(i => {
          const d = bots[i]; api.setOn(d, true);
          hsDrag(api, d, { target: tg, onDrop: () => {
            if (i !== me) { st.miss++; NL.game.toast(t.missSay ? t.missSay(B[i].n.replace('|', ' ')) : `Bước này chưa dùng lọ ${B[i].n.replace('|', ' ')}. Em đọc lại hướng dẫn rồi chọn lọ khác nhé`); api.tween(d, F.X(xr(i)), F.Y(yr), 300, () => api.setOn(d, true)); return; }
            offAll(); setHint('Em quan sát hiện tượng trên bàn');
            let j = 0;
            const drip = () => {
              if (j >= list.length) { api.tween(d, F.X(xr(me)), F.Y(yr), 400); api.wait(0.35, next); return; }
              const i2 = list[j], v = vs[i2];
              api.tween(d, F.X(v.x), F.Y(v.top - 34 - 40 * BS), 160, () => A.drop(api, rk, v.x, v.top - 30, v.top + 40 * v.S, s.pour.c, () => { put(i2, Array.isArray(s.to) ? s.to[i2] : (s.to === undefined ? s.pour.c : s.to)); NL.audio.play('pop'); j++; drip(); }));
            };
            drip();
          } });
        });
      };
      const shake = cb => { let n = 0; const w = () => { if (n >= 6) { api.tween(rk, F.X(0), F.Y(0), 70, cb); return; } api.tween(rk, F.X(n % 2 ? -9 : 9), F.Y(0), 70, w); n++; }; w(); };
      const toolStep = s => {
        const i = T.findIndex(x => x.n === s.n), d = tools[i], tg = aimAt(s.only, s.under ? -(vs[0].y - vs[0].top) - 52 : 46);
        d.style.display = ''; api.say(s.say || `Kéo ${lc(s.n)} tới giá mẫu`); setHint(s.hint || `Kéo ${lc(s.n)} đang sáng thả vào mẫu`);
        api.setOn(d, true);
        hsDrag(api, d, { target: tg, onDrop: () => {
          setHint('Em quan sát hiện tượng trên bàn'); NL.audio.play('bubble');
          const end = () => { api.tween(d, F.X(xr(i)), F.Y(yt), 350, () => { if (!t.flow.slice(k).some(x => x.n === s.n)) d.style.display = 'none'; }); api.wait(0.4, next); };
          const go = () => { if (s.seq) staged(s.seq, s.ms, s.clock, s.only, end); else api.wait((s.ms || 900) / 1000, () => { putAll(s.to, s.only); end(); }); };
          if (s.anim === 'shake') shake(go); else go();
        } });
      };
      const bathStep = s => {
        const S = vs[0].S, xa = vs[0].x - 62 * S, xb = vs[vs.length - 1].x + 62 * S, y1 = vs[0].y - 92 * S, y2 = vs[0].y + 19 * S, LIFT = 105, nm = lc(s.bath), nm1 = lc(s.bath.split('|')[0]);
        const bg = api.g(g, 0, 0);
        api.el('rect', { x: xa, y: y1, width: xb - xa, height: y2 - y1, rx: 12, fill: 'rgba(255,255,255,.4)', stroke: '#7FA6C4', 'stroke-width': 4 }, bg);
        api.el('rect', { x: xa + 4, y: y1 + 20 * S, width: xb - xa - 8, height: y2 - y1 - 20 * S - 4, rx: 9, fill: s.cold ? 'rgba(120,190,245,.5)' : 'rgba(110,185,235,.4)' }, bg);
        api.el('rect', { x: xb + 8, y: y2 - 82, width: PH() > 1 ? 156 : 132, height: 82, rx: 10, fill: '#4A5A6A' }, bg);
        api.el('circle', { cx: xb + 24, cy: y2 - 66, r: 6, fill: s.cold ? '#5BB4EA' : '#F2542D' }, bg);
        s.bath.split('|').forEach((ln, j) => api.text(bg, xb + (PH() > 1 ? 86 : 74), y2 - 36 + j * (PH() > 1 ? 23 : 19), ln, PH() > 1 ? 19 : 15, '#FFFFFF', 800));
        tools.forEach(d => { d._was = d.style.display; d.style.display = 'none'; });
        const tgt = dy => { const o = {}, f = () => Object.assign(o, { x: F.X(0), y: F.Y(dy), r: 120 * F.k, sx: F.X(0), sy: F.Y(dy) }); f(); F.on.push(f); return o; };
        // khung nét đứt chỉ rõ chỗ thả giá ống
        const zone = (dy, label) => { const z = api.g(bg, 0, 0), zy = vs[0].top + dy - 12, zh = vs[0].y + 16 * S - vs[0].top + 24; api.el('rect', { x: xa, y: zy, width: xb - xa, height: zh, rx: 14, fill: 'rgba(242,153,74,.10)', stroke: '#F2994A', 'stroke-width': 3.5, 'stroke-dasharray': '10 7' }, z); const tw = label.length * fs(16) * 0.56 + 26; api.el('rect', { x: (xa + xb) / 2 - tw / 2, y: zy - 14, width: tw, height: 28, rx: 14, fill: '#F2994A' }, z); api.text(z, (xa + xb) / 2, zy + 6, label, fs(16), '#FFFFFF', 800); return z; };
        api.say(s.say || `Em nhấc giá ống lên rồi kéo thả cả giá vào ${nm}`); setHint(`Kéo giá ống đang sáng thả vào ${nm1}`);
        rk._hy = -LIFT;
        api.tween(rk, F.X(0), F.Y(-LIFT), 350, () => {
          api.setOn(rk, true);
          hsDrag(api, rk, { target: tgt(0), onDrop: () => {
            rk._hy = 0; setHint('Em quan sát hiện tượng trên bàn'); NL.audio.play('bubble');
            staged(s.seq || [s.to], s.ms || 1000, s.clock, s.only, () => {
              api.say(s.outSay || `Đủ thời gian rồi. Em kéo giá ống lên khỏi ${nm1}`); setHint(`Kéo giá ống đang sáng lên khỏi ${nm1}`);
              api.setOn(rk, true); zone(-LIFT, '⬆ Thả giá ống vào khung này');
              hsDrag(api, rk, { target: tgt(-LIFT), onDrop: () => {
                rk._hy = -LIFT; bg.remove();
                api.wait(0.3, () => api.tween(rk, F.X(0), F.Y(0), 350, () => { rk._hy = 0; tools.forEach(d => { d.style.display = d._was || ''; }); next(); }));
              } });
            });
          } });
        });
      };
      decide(api, t.pre, next);
    }

    // ---------- phép thử định tính ----------
    // ---------- phép thử tự dựng hoàn toàn (kính hiển vi ảo, theo dõi nhiều ngày, lấy mẫu và đếm…), thêm 29/12/2026 cho 6 lab còn lại ----------
    // t.custom(api, g, env): bài tự vẽ cảnh vào g và tự điều khiển; khi xong gọi env.finish().
    // env cho dùng lại các phần chung của khung: căn bố cục, câu chọn cách làm, câu kết luận, ghi bảng, đồ kéo thả theo bố cục, móc cho bộ kiểm tự động.
    function runCustom(api, ti) {
      const t = tests[ti], g = clear(api); badge(api);
      const env = {
        t, ti, cfg, fs, PH, vn, shuffle, TOOL, store: st.store,
        say: m => api.say(m), hint: m => setHint(m), wait: (sec, f) => api.wait(sec, f), toast: m => NL.game.toast(m), sound: n => NL.audio.play(n),
        title: (x, y, str) => api.text(g, x, y, str || t.n, fs(22)),
        fit: (ext, mode) => fit(api, g, ext, mode || 'full'), refit: (mode, force) => refit(api, mode, force !== false), region: mode => region(api, mode),
        get F() { return st.fit; },
        // đồ vật kéo được: nằm ở lớp trên cùng, đặt theo toạ độ của cảnh (x, y); draw(d) vẽ hình quanh gốc (0, 0)
        item(x, y, draw, sc) { const F = st.fit, d = api.g(api.svg, F.X(x), F.Y(y)); d._hx = x; d._hy = y; d._bs = sc || 1; d._extra = ` scale(${F.k * d._bs})`; api.place(d); draw(d); st.items.push(d); return d; },
        move(d, x, y, ms, cb) { const F = st.fit; d._hx = x; d._hy = y; api.tween(d, F.X(x), F.Y(y), ms || 300, cb); },
        // kéo d tới điểm to = [x, y] của cảnh (bán kính bắt r); thả trúng thì d nằm ở snap rồi gọi onDrop(d)
        drag(d, to, r, snap, onDrop) {
          const F = st.fit, sn = snap || to, target = {};
          const aim = () => Object.assign(target, { x: F.X(to[0]), y: F.Y(to[1]), r: (r || 90) * F.k, sx: F.X(sn[0]), sy: F.Y(sn[1]) });
          aim(); F.on.push(aim); d.style.display = ''; api.setOn(d, true);
          hsDrag(api, d, { target, onDrop: () => { d._hx = sn[0]; d._hy = sn[1]; if (onDrop) onDrop(d); } });
          const rest = () => { if (d._on) d._home = { x: F.X(d._hx), y: F.Y(d._hy) }; }; rest(); F.on.push(rest);
        },
        tap(d, cb) { d.style.display = ''; api.setOn(d, true); api.tapable(d, cb); },
        decide: (pre, cb) => decide(api, pre, cb),
        ask: (f, kicker, cb, keep) => askIn(f, kicker || '🧠 Kết luận', cb, keep),
        card: (o, cb) => NL.learn.card(o, cb), lesson: (o, cb) => { st.miss++; api.lesson(o, cb); },
        button: (label, at, cb) => actionBtn(api, g, label, at, cb),
        obs: (name, value) => { st.obs.push([ti, name, value]); }, concl: str => { st.concl[ti] = str; },
        calc: (n, v) => st.calc.push([n, v]), miss: () => { st.miss++; },
        auto: f => { st.auto = f || null; },
        finish(msg) { st.auto = null; api.say(msg || 'Đã xong phần này'); api.done(); }
      };
      decide(api, t.pre, () => t.custom(api, g, env));
    }

    function runTest(api, ti) {
      if (tests[ti].custom) return runCustom(api, ti);
      if (tests[ti].stage) return runStage(api, ti);
      if (tests[ti].flow) return runFlow(api, ti);
      const t = tests[ti], samples = t.samples || cfg.samples, g = clear(api), shelf = !!(cfg.shelf && t.reagent);
      const flat = isFlat(t.vessel);
      badge(api);
      // cfg.shelfOrder: thứ tự bày lọ trên kệ (theo tên lọ), để hai nhãn dài không đứng cạnh nhau và kệ không trùng thứ tự phép thử
      const R0 = tests.filter(x => x.reagent), R = cfg.shelfOrder ? cfg.shelfOrder.map(n => R0.find(x => x.reagent.n === n)).filter(Boolean) : R0, nB = !t.reagent ? 0 : (shelf ? R.length : 1);
      const Lo = layout(samples, t.vessel, nB, !!(t.action || t.heat)), BS = Lo.BS, xr = Lo.xr, yr = Lo.yr;
      const ttl = api.text(g, Lo.title[0], Lo.title[1], t.n, fs(22));
      const vs = vessels(api, g, samples, t.vessel, Lo.G);
      if (nB) api.el('rect', { x: xr(0) - 58, y: yr + 42 * BS, width: xr(nB - 1) - xr(0) + 116, height: 9, rx: 4, fill: '#C99A6B' }, g);
      const F = fit(api, g, Lo.ext, 'full');
      // Lọ thuốc thử nằm ở lớp trên cùng (để kéo được) nên toạ độ phải đổi theo bố cục đã căn: F.X, F.Y, F.k
      const mk = (r, x, y) => { const d = api.g(api.svg, F.X(x), F.Y(y)); d._hx = x; d._hy = y; d._bs = BS; d._extra = ` scale(${F.k * BS})`; api.place(d); A.dropper(api, d, 0, 0, '', r.c); const lf = PH() > 1 ? 14.5 : 14; (r.s || r.n).split('|').forEach((ln, k) => api.text(d, 0, 61 + k * (lf + 2), ln, lf, '#1F4E79', 800)); st.items.push(d); return d; };
      // Lọ được bày sẵn ngay từ đầu, kể cả khi còn phải trả lời câu chọn cách làm
      const stock = !t.reagent ? [] : (shelf ? R.map((q, k) => mk(q.reagent, xr(k), yr)) : [mk(t.reagent, xr(0), yr)]);
      let bath = [];
      const finalCol = () => vs.forEach((v, i) => v.set(t.res[i].c, t.res[i]));
      const record = () => {
        // Không có kệ lọ: nút thao tác đã dùng xong nên cột bên phải trống, mẫu được căn lại cho to hơn khi ghi hiện tượng
        if (!nB && F.box) { F.box.setAttribute('width', Lo.G.cx * 2 - Lo.ext[0] * 2); ttl.setAttribute('x', Lo.G.cx); }
        recordObs(api, g, t, ti, samples, vs);
      };
      const act = () => {
        if (!t.action && !t.heat) { finalCol(); api.wait(0.5, record); return; }
        api.say(t.heat ? 'Chạm nút để đun cách thuỷ các mẫu' : (t.actionSay || 'Chạm nút để thực hiện')); setHint('Chạm nút màu cam trên bàn');
        actionBtn(api, g, t.action || '🔥 Đun', Lo.btn, () => {
          setHint('Chờ một chút để phản ứng xảy ra');
          if (t.bath && !flat) { const S = vs[0].S, xa = vs[0].x - 46 * S, xb = vs[vs.length - 1].x + 46 * S; bath = [api.el('rect', { x: xa, y: vs[0].y - 100 * S, width: xb - xa, height: 112 * S, rx: 10, fill: 'rgba(110,185,235,.32)', stroke: '#6FA8D6', 'stroke-width': 3 }, g), api.text(g, (xa + xb) / 2, vs[0].top - 14, t.bath, fs(14), '#2B6CA8', 800)]; }
          NL.audio.play('bubble'); NL.game.toast(t.heat ? 'Đang đun…' : 'Đang thực hiện…');
          api.wait(t.bath ? 2 : 1.2, () => { bath.forEach(x => x.remove()); finalCol(); NL.audio.play('ting'); api.wait(0.4, record); });
        });
      };
      const begin = () => {
      if (t.pre) api.say(t.say || (t.reagent ? `Kéo lọ ${t.reagent.n} tới các mẫu` : 'Làm theo nút trên bàn rồi ghi hiện tượng'));
      setHint(t.reagent ? `Kéo lọ ${t.reagent.n} đang sáng thả vào giá mẫu` : null);
      if (t.reagent) {
        const over = v => [F.X(v.x), F.Y(v.top - 34 - 40 * BS)];
        const pour = (d, hx, hy) => {
          let k = 0;
          const drip = () => {
            if (k >= vs.length) { api.tween(d, F.X(hx), F.Y(hy), 400); act(); return; }
            const v = vs[k], o = over(v); api.tween(d, o[0], o[1], 160, () => A.drop(api, g, v.x, v.top - 30, v.top + 40 * v.S, t.reagent.c, () => {
              if (t.heat || t.action) v.set(t.mid || t.reagent.c, v.solid ? { ppt: v.c0 } : (samples[k].layer ? { layer: samples[k].layer } : null)); else v.set(t.res[k].c, t.res[k]); NL.audio.play('pop'); k++; drip();
            }));
          };
          drip();
        };
        const mid = (vs[0].x + vs[vs.length - 1].x) / 2, target = {};
        const aim = () => { const o0 = over(vs[0]); Object.assign(target, { x: F.X(mid), y: F.Y(flat ? vs[0].y : vs[0].y - 80 * vs[0].S), r: (shelf ? Lo.rackW / 2 + 50 : 300) * F.k, sx: o0[0], sy: o0[1] }); };
        aim(); F.on.push(aim);
        if (shelf) {
          // kệ hoá chất: mọi lọ có tên sẵn; lọ đúng của phép thử này được tạo trước để kiểm thử tự động cầm đúng lọ
          const me = R.indexOf(t), all = [];
          [me].concat(R.map((_, k) => k).filter(k => k !== me)).forEach(k => {
            const d = stock[k]; all.push(d); api.setOn(d, true);
            hsDrag(api, d, { target, onDrop: () => {
              if (k !== me) { st.miss++; NL.game.toast(`Lọ ${R[k].reagent.n} dùng cho phép thử khác. Em chọn lại lọ thuốc thử nhé`); api.tween(d, F.X(xr(k)), F.Y(yr), 300, () => api.setOn(d, true)); return; }
              all.forEach(x => api.setOn(x, false)); pour(d, xr(k), yr);
            } });
          });
          api.say(t.say || 'Chọn đúng lọ thuốc thử trên kệ rồi kéo thả vào giá ống nghiệm'); setHint('Đọc tên phép thử, chọn lọ thuốc thử phù hợp trên kệ rồi kéo vào giá ống nghiệm');
        } else {
          const d = stock[0];
          api.setOn(d, true);
          hsDrag(api, d, { target, onDrop: () => pour(d, xr(0), yr) });
        }
      } else act();
      };
      decide(api, t.pre, begin);
    }

    // ---------- chuỗi thao tác đúng thứ tự ----------
    function runSeq(api) {
      const s = cfg.seq, g = clear(api); badge(api);
      api.text(g, 350, 60, s.title, fs(22));
      const sc = s.scene ? s.scene(api, g) : null;   // có hình dụng cụ: hình bên trái, thẻ thao tác xếp một cột bên phải
      const order = shuffle(s.items.map((_, i) => i));
      let next = 0; const cards = [];
      const seqAuto = () => { const c = cards[next]; if (!c) return false; c._tapCb(c); return 'seq'; };
      decide(api, s.pre, () => {
      if (s.pre) api.say('Chạm các thẻ theo đúng thứ tự thao tác');
      setHint('Chạm thẻ của việc phải làm đầu tiên, rồi lần lượt các việc sau');
      const W = sc ? 290 : 270, Hc = sc ? 70 : 88, wrap = Math.floor((sc ? 28 : 22) / PH());
      order.forEach((idx, k) => {
        const c = sc ? api.g(g, 495, 124 + k * 80) : api.g(g, 200 + (k % 2) * 300, 140 + Math.floor(k / 2) * 108);
        api.el('rect', { x: -W / 2, y: -Hc / 2, width: W, height: Hc, rx: 16, fill: '#FFFFFF', stroke: '#9FB4C8', 'stroke-width': 3 }, c);
        const words = s.items[idx].split(' '), lines = ['']; words.forEach(w => { if ((lines[lines.length - 1] + ' ' + w).length > wrap) lines.push(w); else lines[lines.length - 1] += (lines[lines.length - 1] ? ' ' : '') + w; });
        const lh = fs(sc ? 19 : 22);
        lines.forEach((ln, li) => api.text(c, 8, 6 + (li - (lines.length - 1) / 2) * lh, ln, fs(sc ? 16 : 17)));
        c._idx = idx; cards[idx] = c;
        const arm = () => { api.setOn(c, true); api.tapable(c, tap); };
        c._arm = arm;
        const tap = () => {
          if (c._idx !== next) { api.lesson({ title: 'Sai thứ tự thao tác', text: s.wrong || 'Thứ tự thao tác chưa đúng nên thí nghiệm không ra kết quả.', sub: 'Em nghĩ xem bước nào phải làm trước.' }, arm); return; }
          const finish = () => {
            next++; c.style.opacity = .45; api.text(c, -W / 2 + 20, 8, String(next), fs(22), '#2E9E5B');
            if (sc && sc.step) sc.step(next);
            if (next >= s.items.length) { st.auto = null; api.say(s.done || 'Đã làm xong đúng thứ tự'); api.done(); }
          };
          // thao tác này có một lựa chọn cách làm (ví dụ chọn acid để hoà tro): hỏi ngay tại bước đó, chọn xong mới tính là làm xong
          const q = s.ask && s.ask[c._idx];
          if (q) {
            cards.forEach(x => api.setOn(x, false));
            decide(api, q, () => { finish(); if (next < s.items.length) { cards.forEach(x => { if (x._idx >= next) x._arm(); }); st.auto = seqAuto; api.say('Chạm thẻ của thao tác tiếp theo'); setHint('Chạm thẻ của việc phải làm tiếp theo'); } });
          } else finish();
        };
      });
      cards.forEach(c => c._arm());
      fit(api, g, sc ? [15, 36, 645, 500] : null, 'full');
      st.auto = seqAuto;
      });
    }

    // ---------- mẫu lạ ----------
    // Học sinh tự làm lại phép thử với mẫu lạ, đặt cạnh ống chuẩn dương và ống chuẩn âm của chính phép thử đó, rồi mới kết luận.
    // Ống chuẩn dương = mẫu có hiện tượng rõ nhất (res.k lớn nhất), ống chuẩn âm = mẫu có res.k nhỏ nhất.
    function unkRefs(tt) {
      const sm = tt && (tt.samples || cfg.samples); if (!tt || !tt.res || !tt.flow || !sm) return null;
      let hi = 0, lo = 0; tt.res.forEach((q, j) => { if ((q.k || 0) > (tt.res[hi].k || 0)) hi = j; if ((q.k || 0) <= (tt.res[lo].k || 0)) lo = j; });
      return (tt.res[hi].k || 0) === (tt.res[lo].k || 0) ? null : { hi, lo, sm };
    }
    // Phép thử phụ gồm ba mẫu [mẫu lạ, chuẩn dương, chuẩn âm], đi qua đúng các thao tác của phép thử gốc (bỏ câu hỏi và thẻ giải thích đã gặp).
    // Mẫu lạ đổi màu theo mẫu gốc có cùng kết quả cuối; r.stop = mẫu dương tính yếu: chỉ theo ống chuẩn dương tới giai đoạn thứ r.stop rồi dừng ở màu của chính nó.
    function unkTest(u, tt, r, ref) {
      const hi = ref.hi, lo = ref.lo, sm = ref.sm, same = tt.res.findIndex(q => q.c === r.c), sx = same >= 0 ? same : (r.c !== tt.res[lo].c ? hi : lo), src = [sx, hi, lo];
      const cell = (a, stage) => {
        if (!Array.isArray(a)) return a;
        const o = [a[sx], a[hi], a[lo]];
        if (same < 0 && r.stop !== undefined && stage !== undefined && stage >= r.stop) o[0] = { c: r.c };
        return o;
      };
      const flow = [];
      tt.flow.forEach(s => {
        if (s.ask || s.info || s.see) return;
        const q = Object.assign({}, s); delete q.toast;
        if (s.only) { q.only = src.map((v, j) => (s.only.includes(v) ? j : -1)).filter(j => j >= 0); if (!q.only.length) return; }
        if (s.to !== undefined) q.to = cell(s.to);
        if (s.seq) q.seq = s.seq.map((a, j) => cell(a, j));
        flow.push(q);
      });
      const X = Object.assign({}, sm[sx], u.x || {}, { n: 'Mẫu lạ', s: 'Mẫu lạ' }); if (r.art || u.art) X.art = r.art || u.art;
      const std = (j, kind) => Object.assign({}, sm[j], { n: `Ống chuẩn ${kind}: ${sm[j].n}`, s: 'Chuẩn: ' + (sm[j].s || sm[j].n) });
      return { n: 'Mẫu lạ · ' + String(tt.n).replace(/^Phần [A-ZĐ] · /, ''), vessel: tt.vessel, decoy: tt.decoy, flow, samples: [X, std(hi, 'dương'), std(lo, 'âm')], res: [Object.assign({}, tt.res[sx], r), tt.res[hi], tt.res[lo]] };
    }
    function runUnknown(api) {
      const u = cfg.unknown, pick = u.pool[Math.floor(Math.random() * u.pool.length)];
      const jobs = pick.r.map((r, i) => { const tt = tests[u.tests ? u.tests[i] : 0]; return { r, tt, i, ref: !u.noRef && tt && (tt.vessel || '') === (u.vessel || '') ? unkRefs(tt) : null }; });
      const doable = jobs.filter(j => j.ref), seen = [];
      const ask = () => api.ask({ dock: true, kicker: '🔍 Mẫu lạ', q: u.q, options: u.pool.map(p => ({ t: p.label, ok: p === pick, why: pick.hint || 'Em so mẫu lạ với hai ống chuẩn đặt bên cạnh: mẫu lạ giống ống chuẩn nào hơn?' })), explain: pick.why || 'Đúng với hiện tượng quan sát được.' }, () => {
        st.unk = [u.short || 'Xác định mẫu lạ', pick.label, seen.join('; ')]; api.done();
      });
      // bảng tổng hợp: các ống của mẫu lạ đặt cạnh ống chuẩn (dùng khi mẫu lạ phải thử với nhiều thuốc thử, hoặc khi phép thử gốc không có chuỗi thao tác để làm lại)
      const summary = made => {
        const g = clear(api); badge(api); const us = [];
        jobs.forEach(j => {
          us.push({ n: j.tt ? j.tt.n : 'Phép thử', s: u.labels ? u.labels[j.i] : 'Phép thử ' + (j.i + 1), c: j.r.c, art: j.r.art || u.art, _res: j.r });
          const ref = j.ref || (j.tt && !u.noRef && (j.tt.vessel || '') === (u.vessel || '') ? unkRefs(Object.assign({ flow: [] }, j.tt)) : null); if (!ref) return;
          [ref.hi, ref.lo].forEach(q => us.push({ n: 'Ống chuẩn: ' + ref.sm[q].n, s: 'Chuẩn: ' + (ref.sm[q].s || ref.sm[q].n), c: j.tt.res[q].c, art: ref.sm[q].art, _res: j.tt.res[q], ref: true }));
        });
        const hasRef = us.some(q => q.ref), Lo = layout(us, u.vessel, 0, false);
        api.text(g, Lo.title[0], Lo.title[1], u.n, fs(22));
        const vs = vessels(api, g, us, u.vessel, Lo.G);
        vs.forEach((v, i) => v.set(us[i].c, us[i]._res));
        fit(api, g, Lo.ext, 'panel');
        api.say(made ? 'Đây là các ống mẫu lạ em vừa làm, đặt cạnh các ống chuẩn. Em so sánh rồi kết luận' : (hasRef ? 'Mình đã làm sẵn phép thử với mẫu lạ và đặt cạnh các ống chuẩn em vừa làm. Em so sánh rồi kết luận' : 'Mình đã làm sẵn các phép thử với mẫu lạ. Em quan sát rồi kết luận'));
        setHint('So màu của mẫu lạ với các ống chuẩn, rồi trả lời ở khung bên phải'); ask();
      };
      if (!doable.length) { summary(false); return; }
      let k = 0;
      const one = () => {
        const j = doable[k++], t2 = unkTest(u, j.tt, j.r, j.ref);
        runFlow(api, -1, { t: t2, done: () => {
          seen.push((doable.length > 1 ? (j.tt.short || j.tt.n) + ': ' : '') + (t2.res[0].t || ''));
          if (k < doable.length) { NL.game.toast('Xong thuốc thử thứ nhất. Em làm tiếp với thuốc thử còn lại'); api.wait(1.1, one); return; }
          if (doable.length > 1) { api.wait(0.9, () => summary(true)); return; }
          api.say('Em so ống mẫu lạ với hai ống chuẩn rồi kết luận'); setHint('So màu của mẫu lạ với hai ống chuẩn, rồi trả lời ở khung bên phải'); refit(api, 'panel', true); ask();
        } });
      };
      one();
    }

    // ---------- phép đo định lượng ----------
    const rnd = (v, res) => res ? Math.round(v / res) * res : v;
    function measure(p, s, xi, par) {
      let v = s.f(p.x.values[xi], xi, par);
      const nz = p.noise || {};
      if (nz.cv) v *= 1 + nz.cv * gauss();
      if (nz.sd) v += nz.sd * gauss();
      return +rnd(v, p.y.res).toFixed(4);
    }
    const xLab = (p, i) => p.x.labels ? p.x.labels[i] : vn(p.x.values[i]) + (p.x.unit ? ' ' + p.x.unit : '');
    function partRows(p, pi) {
      const d = st.data[pi], dp = p.y.dp || 0, rows = [];
      p.x.values.forEach((_, xi) => p.series.forEach((s, si) => {
        const a = (d[xi] || [])[si]; if (!a || !a.length) return;
        // kiểu học sinh tự đọc số: trung bình và sai số chuẩn chỉ hiện sau khi học sinh tự tính đúng trung bình
        const wait = p.read && !st.means[pi][xi];
        rows.push([xLab(p, xi)].concat(p.series.length > 1 ? [s.n] : [], [a.map(v => p.read ? vn(v) : vn(v, dp)).join(' · ')], (p.reps || 1) > 1 ? (wait ? ['…', '…'] : [vn(mean(a), dp + 1), vn(se(a), dp + 1)]) : []));
      }));
      return rows;
    }
    // cột số đo ghi rõ đại lượng và đơn vị, để bảng đứng riêng (ở thẻ kết quả, file Excel) vẫn đọc được
    const yHead = p => `${p.y.col || p.y.n}${p.y.unit ? ' (' + p.y.unit + ')' : ''}`;
    const partHead = p => [p.x.col || p.x.n].concat(p.series.length > 1 ? ['Dãy'] : [], (p.reps || 1) > 1 ? [yHead(p) + ': các lần đo', 'Trung bình', 'Sai số chuẩn (SE)'] : [yHead(p)]);
    const SE_NOTE = '<div class="hs-note"><b>Sai số chuẩn (SE)</b> = độ lệch chuẩn của các lần đo ÷ √(số lần đo). SE cho biết giá trị trung bình có thể lệch khoảng bao nhiêu; SE càng nhỏ thì trung bình càng đáng tin.</div>';
    // bảng số liệu của phần đo: tự thêm chú thích sai số chuẩn dưới bảng
    function partTable(api, p) {
      const t = api.table(partHead(p)), set0 = t.set; t.card.classList.add('hs-tbl', 'hs-num');
      if ((p.reps || 1) > 1) t.set = rows => { set0(rows); t.card.insertAdjacentHTML('afterbegin', SE_NOTE); };
      t.set([]); return t;
    }
    function partChart(p, pi) {
      const d = st.data[pi], f = p.plot ? p.plot.f : v => v, dp = p.plot ? (p.plot.dp || 0) : (p.y.dp || 0) + 1;
      const yLabel = p.plot ? p.plot.n : `${p.y.n}${p.y.unit ? ' (' + p.y.unit + ')' : ''}`;
      const got = p.x.values.map((_, xi) => xi).filter(xi => d[xi] && d[xi].every(a => a && a.length));
      // plot.base = chỉ số của mẫu làm mốc so sánh: trung bình ĐO ĐƯỢC của mẫu đó được đưa vào plot.f(v, mốc), không dùng số đặt sẵn của mô hình
      const b0 = p.plot && p.plot.base !== undefined ? (d[p.plot.base] || [])[0] : null, ref = b0 && b0.length ? mean(b0) : null;
      // đồ thị vẽ một đại lượng tính ra từ số đo (plot): chú giải không dùng tên dãy số đo gốc
      const nm = s => (p.plot && p.series.length === 1 ? (p.plot.legend || 'Trung bình các lần đo') : s.n);
      if (p.chart === 'bar') return { legend: p.series.length > 1, labels: got.map(xi => String(xLab(p, xi)).replace(' · ', '\n')), yLabel, max: (p.plot && p.plot.max) || p.y.max, series: p.series.map((s, si) => ({ name: nm(s), color: s.c || PAL[si], values: got.map(xi => +f(mean(d[xi][si]), ref, p.x.values[xi]).toFixed(dp)) })) };
      return { type: 'line', legend: p.series.length > 1, xMin: p.x.min, xMax: p.x.max, yMin: p.plot && p.plot.min !== undefined ? p.plot.min : p.y.min, yMax: p.plot && p.plot.max !== undefined ? p.plot.max : p.y.max, xLabel: `${p.x.n}${p.x.unit ? ' (' + p.x.unit + ')' : ''}`, yLabel, series: p.series.map((s, si) => ({ name: nm(s), color: s.c || PAL[si], points: got.map(xi => [p.x.values[xi], +f(mean(d[xi][si]), ref, p.x.values[xi]).toFixed(dp)]) })) };   // plot.f(v, mốc, x): đại lượng vẽ có thể tính từ số đo và giá trị x (ví dụ tốc độ = lượng cơ chất ÷ thời gian)
    }
    function runPart(api, pi) {
      const p = parts[pi], d = st.data[pi], reps = p.reps || 1, g = clear(api); badge(api);
      const par = st.par[pi], blocked = st.blocked[pi];
      let led, sc = null;
      if (p.scene) { sc = p.scene(api, g); api.text(g, sc.cx || 350, 60, p.title, fs(20)); led = api.text(g, sc.cx || 350, 100, '', fs(sc.cx ? 17 : 20), '#1F4E79', 800); }
      else {
        api.text(g, 350, 60, p.title, fs(20));
        api.el('rect', { x: 180, y: 150, width: 340, height: 170, rx: 22, fill: '#DCE7F1', stroke: '#9FB4C8', 'stroke-width': 4 }, g);
        api.el('rect', { x: 210, y: 180, width: 280, height: 70, rx: 12, fill: '#1E2A36' }, g);
        led = api.text(g, 350, 228, '– –', 34, '#59F28A', 800);
        api.text(g, 350, 292, `${p.y.n}${p.y.unit ? ' (' + p.y.unit + ')' : ''}`, fs(16), '#6C88A3', 700);
        api.text(g, 350, 380, p.icon || cfg.icon || '🧪', 60);
      }
      fit(api, g, null, 'panel');
      // ----- thao tác tay của phần đo (27/12/2026): cảnh trả về sc.hand(xi) = { at:[x,y], to:[x,y], snap, r, s, draw(d), say, hint } -----
      // Học sinh kéo dụng cụ tới đích thì lượt đo mới bắt đầu; không còn nút bấm làm thay thao tác
      const useHand = !!(sc && sc.hand);
      let hand = null;
      const dropHand = () => { if (!hand) return; const dd = hand; hand = null; api.setOn(dd, false); dd.remove(); const k = st.items.indexOf(dd); if (k >= 0) st.items.splice(k, 1); if (sc.unhand) sc.unhand(); };
      const armHand = (xi, onDrop) => {
        dropHand(); const h = sc.hand(xi); if (!h) return false;
        const F = st.fit, dd = api.g(api.svg, F.X(h.at[0]), F.Y(h.at[1])); dd._hx = h.at[0]; dd._hy = h.at[1]; dd._bs = h.s || 1; dd._extra = ` scale(${F.k * dd._bs})`; api.place(dd); h.draw(dd); st.items.push(dd); hand = dd;
        const tg = {}, sn = h.snap || h.to, aim = () => { if (hand === dd) Object.assign(tg, { x: F.X(h.to[0]), y: F.Y(h.to[1]), r: (h.r || 90) * F.k, sx: F.X(sn[0]), sy: F.Y(sn[1]) }); }; aim(); F.on.push(aim);
        if (h.say) api.say(h.say); if (h.hint) setHint(h.hint);
        api.setOn(dd, true);
        hsDrag(api, dd, { target: tg, onDrop: () => { hand = null; const k = st.items.indexOf(dd); if (k >= 0) st.items.splice(k, 1); api.wait(0.2, () => dd.remove()); onDrop(); } });
        return true;
      };
      const started = () => Object.keys(d).length > 0;
      const parTxt = () => (p.params || []).map(q => `${q.n} = ${vn(par[q.key])} ${q.unit || ''}`).join('; ');
      const show = (xi, vals) => {
        if (p.read) { led.textContent = xLab(p, xi) + ' · ' + (p.read.led || 'em đọc số đo'); if (sc && sc.show) sc.show(xi, vals); return; }
        led.textContent = (sc ? xLab(p, xi) + ':  ' : '') + vals.map((v, si) => (sc && p.series.length > 1 ? p.series[si].n + ' ' : '') + vn(v, p.y.dp || 0) + (sc && p.y.unit ? ' ' + p.y.unit : '')).join('  |  ');
        if (sc && sc.show) sc.show(xi, vals);
      };
      decide(api, started() ? null : p.pre, () => {
      let pctl = [];
      const lockPar = () => { pctl.forEach(c => c.remove()); pctl = []; if (p.params) api.panel(`<div style="font-size:13px;line-height:1.3">🔒 Giữ nguyên suốt thí nghiệm: <b>${parTxt()}</b></div>`); };
      if (p.params && !started()) pctl = p.params.map(q => api.choices({ label: `${q.n}${q.unit ? ' (' + q.unit + ')' : ''} · chọn rồi giữ nguyên`, items: q.values.map(v => ({ t: vn(v) + (q.unit ? ' ' + q.unit : ''), v })), value: q.value, onPick(v) { par[q.key] = v; } }));
      else if (p.params) lockPar();
      api.say(p.say || `Chọn giá trị ở bảng bên phải, rồi bấm ${p.verb || 'Đo'}. Mỗi giá trị đo ${reps} lần`);

      // ----- kiểu "run": mỗi lần bấm là một lượt làm trọn vẹn, số liệu ở mọi mốc tự ghi lần lượt -----
      if (p.mode === 'run') {
        let runs = st.runs[pi] || 0, busy = false, told = false, refreshHook = null;
        const maxR = Math.max(reps, p.maxReps || reps), verb = p.verb || 'Chạy một lượt';
        const card = api.panel(`<button class="btn small pop hs-go" type="button">▶ ${verb}</button><div class="warn-line" style="font-size:13px"></div>`);
        const tbl = partTable(api, p); refit(api, 'panel', true);
        const refresh = () => {
          tbl.set(partRows(p, pi));
          const more = runs >= reps && runs < maxR;
          card.querySelector('.hs-go').textContent = more ? `▶ ${p.verbMore || verb + ' nữa'}` : `▶ ${verb}`;
          card.querySelector('.hs-go').style.display = runs >= maxR ? 'none' : '';
          card.querySelector('.warn-line').textContent = runs >= maxR ? `Đã làm ${runs} lượt. Em xem đồ thị nhé` : (more ? `Đã làm ${runs} lượt (đủ tối thiểu ${reps}). Em có thể làm thêm, tối đa ${maxR} lượt, để trung bình đáng tin hơn; hoặc xem đồ thị` : `Đã làm ${runs}/${reps} lượt`);
          setHint(runs >= reps ? (more ? 'Làm thêm một lượt ở bảng bên phải, hoặc bấm «Xem đồ thị» ở góc dưới' : 'Bấm nút «Xem đồ thị» ở góc dưới') : `Bấm nút «${verb}» ở bảng bên phải`);
          if (runs >= reps) { told = true; api.done('Xem đồ thị ➜', true); }   // nút hiện lại sau mỗi lượt (bị ẩn trong lúc một lượt đang chạy)
        };
        const go = () => {
          if (busy) return;
          if (runs >= maxR) { NL.game.toast(`Đã đủ ${maxR} lượt rồi`); return; }
          if (pctl.length) lockPar();
          busy = true; api.hideNext(); setHint('Đang chạy, em theo dõi số đo trên bàn'); let xi = 0;   // đang chạy dở một lượt thì chưa cho sang đồ thị
          const tick = () => {
            const stop = xi < p.x.values.length && p.limit && p.limit.f(p.x.values[xi], par);
            if (xi >= p.x.values.length || stop) {
              if (stop) NL.game.toast(p.limit.say); busy = false; runs++; st.runs[pi] = runs; NL.audio.play('ting'); (refreshHook || refresh)();
              if (p.info && runs === 2 && !st.info[pi]) { st.info[pi] = true; NL.learn.card({ kicker: '🔎 ' + (p.infoTitle || 'Vì sao các lần đo không trùng nhau?'), text: p.info, btn: 'Đã hiểu ➜' }); }
              return;
            }
            if (!d[xi]) d[xi] = p.series.map(() => []);
            show(xi, p.series.map((s, si) => { const v = measure(p, s, xi, par); d[xi][si].push(v); return v; }));
            tbl.set(partRows(p, pi)); NL.audio.play('pop'); xi++; api.wait(p.tick || 0.45, tick);
          };
          tick();
        };
        card.querySelector('.hs-go').addEventListener('click', go);
        st.auto = () => { if (busy || runs >= reps) return false; go(); return 'measure'; };
        if (useHand) {
          // mỗi lượt: học sinh tự đặt dụng cụ vào chỗ (kéo thả) thì lượt đo mới chạy
          card.querySelector('.hs-go').style.display = 'none';
          const arm = () => { if (busy || runs >= maxR) { dropHand(); return; } armHand(0, go); };
          const refresh0 = refresh; refreshHook = () => {
            refresh0(); arm(); card.querySelector('.hs-go').style.display = 'none';
            setHint(runs >= maxR ? 'Bấm nút «Xem đồ thị» ở góc dưới' : (runs >= reps ? (p.handMore || 'Muốn làm thêm một lượt thì kéo dụng cụ đang sáng vào chỗ; hoặc bấm «Xem đồ thị» ở góc dưới') : (p.handHint || 'Kéo dụng cụ đang sáng vào chỗ để bắt đầu một lượt')));
          };
          st.auto = () => false;
          refreshHook(); return;
        }
        refresh(); return;
      }

      let xi = 0;
      const sel = api.choices({ label: p.x.pick || (p.x.n + (p.x.unit ? ` (${p.x.unit})` : '')), items: p.x.values.map((_, i) => ({ t: xLab(p, i), v: i })), value: 0, onPick(v) { xi = v; prepHand(); } });
      const card = api.panel(`<button class="btn small pop hs-go" type="button">📏 ${p.verb || 'Đo'}</button><div class="hs-kp" style="display:none"></div><div class="warn-line" style="font-size:13px"></div>`);
      // ----- học sinh tự đọc số trên dụng cụ rồi nhập bằng bàn phím số của trang (không gọi bàn phím điện thoại) -----
      const rd = p.read, means = st.means[pi], kpBox = card.querySelector('.hs-kp'), goBtn = card.querySelector('.hs-go');
      if (useHand) goBtn.style.display = 'none';
      let pend = null, kpVal = '', kpCb = null;
      const kpDraw = () => { kpBox.querySelector('.hs-kp-v').textContent = kpVal || '…'; };
      const kpOk = () => { const v = parseFloat(kpVal.replace(',', '.')); if (!kpVal || isNaN(v)) { NL.game.toast('Em nhập số trước đã'); return; } if (kpCb(v) === false) { kpVal = ''; kpDraw(); } };
      const kpAsk = (label, cb) => {
        kpVal = ''; kpCb = cb; goBtn.style.display = 'none'; kpBox.style.display = '';
        kpBox.innerHTML = `<div class="hs-kp-l">${label}</div><div class="hs-kp-d"><span class="hs-kp-v">…</span> <small>${p.y.unit || ''}</small></div><div class="hs-kp-g">${['1', '2', '3', '4', '5', '6', '⌫', '7', '8', '9', '0', ','].map(k => `<button type="button" class="hs-kp-k" data-k="${k}">${k}</button>`).join('')}<button type="button" class="hs-kp-ok">✔ Ghi</button></div>`;
        sel.card.style.display = 'none'; card.querySelector('.warn-line').style.display = 'none';
        kpBox.querySelectorAll('.hs-kp-k').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; if (k === '⌫') kpVal = kpVal.slice(0, -1); else if (k === ',') { if (kpVal && kpVal.indexOf(',') < 0) kpVal += ','; } else if (kpVal.length < 5) kpVal += k; NL.audio.play('click'); kpDraw(); }));
        kpBox.querySelector('.hs-kp-ok').addEventListener('click', kpOk);
        card.classList.add('hs-glow');
      };
      const kpHide = () => { kpBox.style.display = 'none'; kpBox.innerHTML = ''; goBtn.style.display = useHand ? 'none' : ''; card.classList.remove('hs-glow'); kpCb = null; sel.card.style.display = ''; card.querySelector('.warn-line').style.display = ''; };
      const askMean = i => {
        const a = d[i][0], m = Math.round(mean(a) * 10) / 10; pend = { xi: i, mean: m };
        api.say(`${xLab(p, i)}: em tính trung bình của ${a.length} lần đo`); setHint('Cộng các lần đo rồi chia cho số lần, nhập kết quả ở bảng bên phải');
        kpAsk(`Trung bình của ${a.map(v => vn(v)).join('; ')} là bao nhiêu? (lấy 1 chữ số thập phân)`, v => {
          if (Math.abs(v - m) > 0.051) { st.miss++; NL.game.toast('Chưa đúng. Trung bình = tổng các lần đo ÷ số lần đo'); return false; }
          means[i] = true; pend = null; kpHide(); NL.audio.play('ting'); refresh();
          if (p.info && !st.info[pi]) { st.info[pi] = true; NL.learn.card({ kicker: '🔎 ' + (p.infoTitle || 'Vì sao các lần đo không trùng nhau?'), text: p.info, btn: 'Đã hiểu ➜' }); }
        });
      };
      const tbl = partTable(api, p); refit(api, 'panel', true);
      const cap = rd ? reps : Math.max(reps, p.maxReps || reps);   // đo thường: được đo thêm tới maxReps lần cho mỗi giá trị
      const full = i => !!blocked[i] || (d[i] && d[i].every(a => a.length >= cap) && (!rd || means[i]));
      const okX = i => !blocked[i] && d[i] && d[i].every(a => a.length >= reps) && (!rd || means[i]);
      const refresh = () => {
        tbl.set(partRows(p, pi));
        const can = p.x.values.filter(x => !(p.limit && p.limit.f(x, par))).length;
        const n = p.x.values.filter((_, i) => okX(i)).length, need = Math.min(p.min || 3, p.x.values.length, can);
        card.querySelector('.warn-line').textContent = n >= need ? 'Đủ số liệu rồi. Em có thể đo thêm hoặc xem đồ thị' : `Cần đo đủ ${need} ${p.x.noun || 'giá trị'}, mỗi ${p.x.noun || 'giá trị'} ${reps} lần (đã xong ${n})`;
        setHint(n >= need ? 'Bấm nút «Xem đồ thị» ở góc dưới, hoặc đo thêm' : (useHand ? (p.handHint || 'Chọn một giá trị ở bảng bên phải rồi kéo dụng cụ đang sáng vào chỗ') : 'Chọn một giá trị ở bảng bên phải rồi bấm nút đo'));
        if (n >= need) api.done('Xem đồ thị ➜', true);
        prepHand();
      };
      // có thao tác tay: dụng cụ của giá trị đang chọn sáng lên để học sinh kéo; đang chờ nhập số hoặc đã đo đủ thì không sáng
      function prepHand() { if (!useHand) return; if (pend || full(xi) || blocked[xi]) { dropHand(); return; } armHand(xi, go); }
      const go = () => {
        if (pend) { NL.game.toast('Em nhập số đang đọc trước đã'); return; }
        if (blocked[xi]) { NL.game.toast(p.limit.say); return; }
        if (full(xi)) { NL.game.toast(p.x.noun ? `Đã đo đủ ${p.x.noun} này. Em chọn ${p.x.noun} khác nhé` : 'Giá trị này đã đo đủ. Em chọn giá trị khác nhé'); return; }
        if (p.limit && p.limit.f(p.x.values[xi], par)) { blocked[xi] = true; NL.game.toast(p.limit.say); refresh(); return; }
        if (pctl.length) lockPar();
        if (!d[xi]) d[xi] = p.series.map(() => []);
        if (rd) {
          // số thật của lần này (lẻ tới 0,1); học sinh đọc trên thước, được chấp nhận nếu lệch không quá rd.tol
          const i = xi, v = Math.round(measure(Object.assign({}, p, { y: Object.assign({}, p.y, { res: 0 }) }), p.series[0], i, par) * 10) / 10, n = d[i][0].length + 1;
          const want = rd.expect ? rd.expect(v, i) : v;
          pend = { xi: i, v: want }; show(i, [v]); NL.audio.play('pop');
          api.say(rd.say || 'Em đọc số đo trên dụng cụ rồi nhập vào bảng bên phải'); setHint(rd.hint || 'Đọc số đo rồi nhập ở bảng bên phải');
          kpAsk(`${xLab(p, i)} · lần ${n}/${reps}: ${rd.ask || 'em đọc được bao nhiêu?'}`, val => {
            if (Math.abs(val - want) > rd.tol + 1e-9) { st.miss++; NL.game.toast(rd.wrong || 'Chưa khớp với dụng cụ. Em đọc lại nhé'); return false; }
            d[i][0].push(val); pend = null; kpHide(); NL.audio.play('ting');
            if (d[i][0].length >= reps && reps > 1) askMean(i); else { if (reps === 1) means[i] = true; refresh(); }
          });
          return;
        }
        show(xi, p.series.map((s, si) => { const v = measure(p, s, xi, par); d[xi][si].push(v); return v; }));
        NL.audio.play('ting'); refresh();
        if (p.info && !st.info[pi] && d[xi][0].length === 2) { st.info[pi] = true; NL.learn.card({ kicker: '🔎 ' + (p.infoTitle || 'Vì sao các lần đo không trùng nhau?'), text: p.info, btn: 'Đã hiểu ➜' }); }
      };
      card.querySelector('.hs-go').addEventListener('click', go);
      st.auto = () => {
        if (pend) { kpVal = vn(pend.mean !== undefined ? pend.mean : (rd && rd.expect ? +(+pend.v).toFixed(2) : Math.round(pend.v))); kpOk(); return 'read'; }   // số đọc có nhịp riêng (ví dụ 0,5 phút) thì nhập đúng số đó
        const i = p.x.values.findIndex((_, k) => !full(k) && !okX(k)); if (i < 0) return false;
        if (useHand) { sel.set(i); xi = i; prepHand(); return 'pick'; }
        sel.set(i); go(); return 'measure';
      };
      // quay lại trạm khi còn ống đã đo đủ số lần nhưng chưa tính trung bình
      if (rd) { const j = p.x.values.findIndex((_, k) => d[k] && d[k][0].length >= reps && !means[k]); if (j >= 0) askMean(j); }
      refresh();
      });
    }
    function runChart(api, pi, isLast) {
      const p = parts[pi]; clear(api); badge(api); st.auto = null; setHint('Đọc đồ thị bên trái, rồi trả lời hoặc bấm nút ở góc dưới');
      st.fo = hsChart(api, { title: cfg.name, chart: partChart(p, pi), table: { head: partHead(p), rows: partRows(p, pi) } });
      const fin = () => { const t = partTable(api, p); t.set(partRows(p, pi)); if (st.fo && st.fo._relay) { st.fo._relay(); requestAnimationFrame(() => st.fo && st.fo._relay && st.fo._relay()); } api.done(isLast() ? 'Trả lời câu hỏi ➜' : 'Phần tiếp theo ➜', true); };
      const d = st.data[pi], got = p.x.values.map((_, xi) => xi).filter(xi => d[xi] && d[xi].every(a => a && a.length));
      const c = p.calc ? p.calc(got.map(xi => ({ x: p.x.values[xi], m: d[xi].map(mean) })), st.par[pi]) : null;
      if (c) askIn(c, '🧮 Tính từ số liệu của em', () => { st.calc = [[c.label || 'Kết quả tính', c.o[c.a]]]; fin(); }, true);
      else if (p.unknown) {
        const u = p.unknown, a = [0, 1, 2].map(() => +rnd(u.v + (p.noise && p.noise.sd ? p.noise.sd * gauss() : 0), p.y.res).toFixed(4));
        api.ask({ dock: true, kicker: '🔍 Mẫu lạ', q: `${u.n}: ba lần đo cho ${a.map(v => vn(v, p.y.dp || 0)).join('; ')} ${p.y.unit || ''}. ${u.q}`, options: u.o.map((t, i) => ({ t, ok: i === u.a, why: 'Em dóng giá trị trung bình lên đường chuẩn trên đồ thị.' })), explain: u.e || 'Đúng với đường chuẩn.' }, fin);
      } else fin();
    }

    // Dòng quan sát của các phép thử: [phép thử, mẫu, hiện tượng, kết luận]; kết luận là một dòng riêng sau các mẫu của phép thử
    function obsRows(nameOf) {
      const rows = [];
      tests.forEach((t, ti) => {
        const mine = st.obs.filter(o => o[0] === ti);
        mine.forEach(o => rows.push([nameOf(t), o[1], o[2], '']));
        if (mine.length && st.concl[ti]) rows.push([nameOf(t), '➜ Kết luận', '', st.concl[ti]]);
      });
      if (st.unk) rows.push([st.unk[0], 'Mẫu lạ', st.unk[2] || '', st.unk[1]]);
      return rows;
    }
    // Bảng xem lại ở bước «Kết quả»: ba cột (phép thử, mẫu, hiện tượng); mỗi câu kết luận là một dòng chạy hết bề ngang,
    // để cột không bị bóp hẹp vì một cột «Kết luận» gần như trống (trên điện thoại bảng từng tràn ngang)
    function reviewTable(card, rows) {
      // bài chỉ có một câu kết luận (đặt sau phép thử cuối) thì ghi «Kết luận» trơn, không gắn tên một phép thử
      const many = rows.filter(r => r[3] && r[1] !== 'Mẫu lạ').length > 1;
      const hd = cfg.reviewHead || ['Phép thử', 'Mẫu', 'Hiện tượng'];
      card.innerHTML = `<table><tr><th>${hd[0]}</th><th>${hd[1]}</th><th>${hd[2]}</th></tr>` + rows.map(r => (r[3]
        ? `<tr class="hs-concl"><td colspan="3"><b>${r[1] === 'Mẫu lạ' ? 'Mẫu lạ' + (r[2] ? ' (' + r[2] + ')' : '') : 'Kết luận' + (many ? ' · ' + r[0] : '')}:</b> ${r[3]}</td></tr>`
        : `<tr>${r.slice(0, 3).map(v => `<td>${v}</td>`).join('')}</tr>`)).join('') + '</table>';
    }
    function result() {
      const hasP = parts.length > 0, cp = hasP ? (cfg.chartPart || 0) : -1, short = x => x.short || x.label || x.n || x.title;
      let table, chart;
      if (hasP && tests.length) {
        // bài có cả phép đo và phép thử: một bảng chung, cột đầu là tên phần
        table = { head: ['Phần', 'Mẫu hoặc giá trị', 'Số đo hoặc hiện tượng', 'Trung bình', 'Sai số chuẩn (SE)'], rows: [] };
        const addP = (p, pi) => {
          const d = st.data[pi], dp = p.y.dp || 0;
          p.x.values.forEach((_, xi) => p.series.forEach((s, si) => { const a = (d[xi] || [])[si]; if (!a || !a.length) return; table.rows.push([short(p), xLab(p, xi) + (p.series.length > 1 ? ' · ' + s.n : ''), a.map(v => vn(v, dp)).join(' · ') + (p.y.unit ? ' ' + p.y.unit : ''), a.length > 1 ? vn(mean(a), dp + 1) : '', a.length > 1 ? vn(se(a), dp + 1) : '']); }));
        };
        const addT = (t, ti) => { st.obs.filter(o => o[0] === ti).forEach(o => table.rows.push([short(t), o[1], o[2], '', ''])); if (st.concl[ti]) table.rows.push([short(t), 'Kết luận', st.concl[ti], '', '']); };
        (cfg.order || tests.map((_, i) => 't' + i).concat(parts.map((_, i) => 'p' + i))).forEach(k => { const i = +k.slice(1); if (k[0] === 't') addT(tests[i], i); else if (k[0] === 'p') addP(parts[i], i); });
        chart = partChart(parts[cp], cp);
      } else if (hasP) {
        if (parts.length === 1) table = { head: partHead(parts[0]), rows: partRows(parts[0], 0) };
        else {
          // nhiều phần đo, mỗi phần một đại lượng riêng: từng dòng tự ghi đại lượng và đơn vị (không mượn tiêu đề cột của một phần cho phần khác)
          table = { head: ['Phần', 'Giá trị thay đổi', 'Số đo (các lần đo)', 'Trung bình', 'Sai số chuẩn (SE)'], rows: [] };
          parts.forEach((p, pi) => {
            const d = st.data[pi], dp = p.y.dp || 0, nm = p.short || (/^Phần [A-Z]/.exec(p.title || '') || ['Phần ' + 'ABCDEF'[pi]])[0];
            p.x.values.forEach((_, xi) => p.series.forEach((s, si) => {
              const a = (d[xi] || [])[si]; if (!a || !a.length) return;
              table.rows.push([nm, `${p.x.col || p.x.n}: ${xLab(p, xi)}${p.series.length > 1 ? ' · ' + s.n : ''}`, `${p.y.col || p.y.n}: ${a.map(v => (p.read ? vn(v) : vn(v, dp))).join(' · ')}${p.y.unit ? ' ' + p.y.unit : ''}`, a.length > 1 ? vn(mean(a), dp + 1) : '', a.length > 1 ? vn(se(a), dp + 1) : '']);
            }));
          });
        }
        chart = partChart(parts[cp], cp);
      } else {
        table = { head: cfg.resultHead || ['Phép thử', 'Mẫu', 'Hiện tượng', 'Kết luận'], rows: obsRows(short) };
        chart = cfg.resultChart ? cfg.resultChart(st.store) : null;
      }
      st.calc.forEach(c => table.rows.push([c[0], '', c[1]].concat(Array(Math.max(0, table.head.length - 3)).fill('')).slice(0, Math.max(3, table.head.length))));
      const parOf = (p, pi) => p.params ? p.params.map(q => `${q.n} = ${vn(st.par[pi][q.key])} ${q.unit || ''}`.trim()).join('; ') + ((p.reps || 1) > 1 ? `; lặp lại ${p.reps} lần` : '') : p.x.n;
      const sm0 = cfg.samples || (tests[0] && tests[0].samples) || [];
      return {
        title: cfg.name, paramLabel: cfg.paramLabel || (hasP ? 'Thông số em chọn' : 'Mẫu và phép thử'),
        param: cfg.param || (hasP ? parts.map(parOf).join('; ') : `${sm0.map(x => x.s || x.n).join(', ')} · ${tests.length} phép thử`),
        table, chart, conclusion: cfg.conclusion,
        note: (cfg.draft === false ? '' : 'Bản dựng thử: bài đang chờ thầy cô duyệt nội dung. ') + (cfg.note || '')
      };
    }

    // ---------- lắp các bước ----------
    const steps = [];
    const first = fn => api => {
      if (cfg.predict && !api.prediction && !st.asked) { st.asked = true; api.ask({ predict: true, q: cfg.predict.q, options: cfg.predict.o.map(t => ({ t })), low: cfg.lab && cfg.lab !== 'hs' ? false : undefined }); }
      fn(api);
    };
    // gợi ý đổi theo việc đang làm (st.hint); chưa có thì dùng gợi ý chung của bước
    const add = (o, dflt) => { const enter = o.enter; o.enter = api => { st.hint = null; enter(api); }; Object.defineProperty(o, 'hint', { get: () => (st && st.hint) || dflt }); steps.push(o); return o; };
    if (cfg.seq) add({ label: 'Quy trình', text: 'Chạm các thẻ theo đúng thứ tự thao tác', enter: api => runSeq(api) }, 'Chạm thẻ của việc phải làm đầu tiên, rồi lần lượt các việc sau');
    const addTest = ti => { const t = tests[ti]; add({ label: t.label || `Phép thử ${ti + 1}/${tests.length}`, text: t.say || (t.reagent ? `Kéo lọ ${t.reagent.n} tới các mẫu` : 'Làm theo nút trên bàn rồi ghi hiện tượng'), enter: api => runTest(api, ti) }, t.hint || (t.reagent ? `Kéo lọ ${t.reagent.n} đang sáng thả vào giá mẫu` : 'Chạm nút màu cam trên bàn')); };
    const addPart = pi => {
      const p = parts[pi], pre = p.label ? p.label + ' · ' : (parts.length > 1 ? `Phần ${pi + 1}/${parts.length} · ` : '');
      add({ label: pre + 'Đo', text: p.say || 'Chọn giá trị rồi đo', enter: api => runPart(api, pi) }, 'Chọn một giá trị ở bảng bên phải rồi bấm nút đo');
      const cs = add({ label: pre + 'Đồ thị', text: p.chartSay || 'Đọc đồ thị trung bình của các lần đo', enter: api => runChart(api, pi, () => steps[steps.length - 1] === cs) }, 'Xem xu hướng của các điểm trên đồ thị');
    };
    const order = cfg.order || tests.map((_, i) => 't' + i).concat(cfg.unknown ? ['u'] : [], parts.map((_, i) => 'p' + i));
    order.forEach(k => {
      if (k === 'u') add({ label: 'Mẫu lạ', text: 'Xác định mẫu lạ', enter: api => runUnknown(api) }, 'So màu của mẫu lạ với các mẫu chuẩn');
      else if (k[0] === 't') addTest(+k.slice(1)); else addPart(+k.slice(1));
    });
    if (cfg.order && cfg.unknown && !order.includes('u')) add({ label: 'Mẫu lạ', text: 'Xác định mẫu lạ', enter: api => runUnknown(api) }, 'So màu của mẫu lạ với các mẫu chuẩn');
    if (!parts.length) add({
      label: 'Kết quả', text: 'Xem lại bảng kết quả',
      enter(api) { const g = clear(api); badge(api); st.auto = null; api.text(g, 350, 240, '📋', 80); api.text(g, 350, 300, cfg.reviewTitle || 'Đã hoàn thành các phép thử', fs(24)); const t = api.table(cfg.reviewHead || ['Phép thử', 'Mẫu', 'Hiện tượng']); t.card.classList.add('hs-tbl', 'hs-review'); reviewTable(t.card, obsRows(x => x.short || x.label || x.n)); fit(api, g, null, 'panel'); api.done('Trả lời câu hỏi ➜', true); }
    }, 'Đọc lại bảng bên phải rồi bấm nút');
    steps[0].enter = first(steps[0].enter);
    steps[steps.length - 1].onNext = api => {
      if (st.fo) { st.fo.remove(); st.fo = null; }
      const pr = cfg.predict;
      const hasBank = !!(NL.QUIZ && NL.QUIZ[cfg.id] && NL.QUIZ[cfg.id].length); // có ngân hàng 10 câu thì rút 4 câu, thôi dùng câu tạm trong cấu hình
      api.wrapUp({ right: pr ? pr.o[pr.a] : null, truth: cfg.truth || '', sub: cfg.sub, measured: parts.length > 0, quiz: hasBank ? [] : (cfg.quiz || []), bank: hasBank ? 4 : 0, result: result() });
    };
    NL.lab.register(cfg.id, { goal: cfg.goal, clearSide: true, build, steps, auto: () => (st && st.auto ? st.auto() : false) });
    if (!NL.EXPERIMENTS.some(e => e.id === cfg.id)) NL.EXPERIMENTS.push({ id: cfg.id, floor: NL.FLOOR_4P || 5, lab7: cfg.lab || 'hs', ready: false, code: cfg.code, hook: cfg.hook, grade: cfg.grade, short: cfg.short || cfg.name, name: cfg.name, icon: cfg.icon });
  }
  return { define, list, fs, PH, vn, shuffle, gauss, stats: { mean, sd, se } };
})();
