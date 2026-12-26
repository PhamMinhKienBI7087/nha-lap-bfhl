// Hình vẽ dụng cụ dùng chung cho các bàn thí nghiệm (SVG, toạ độ khung 1000×560).
window.NL = window.NL || {};
NL.art = (function () {
  const GLASS = '#8FBBD8', LIQ = 'rgba(150,210,245,.55)';

  // Ống nghiệm, miệng ở trên, đáy tròn tại (0,0). fill(color, k) đổ chất lỏng cao k (0..1)
  function tube(api, parent, x, y, opt) {
    opt = opt || {};
    const h = opt.h || 150, w = opt.w || 30, g = api.g(parent, x, y);
    const r = w / 2;
    const liq = api.el('path', { d: '', fill: opt.color || LIQ }, g);
    api.el('path', { d: `M${-r} ${-h} L${-r} ${-r} A${r} ${r} 0 0 0 ${r} ${-r} L${r} ${-h}`, fill: 'rgba(220,240,255,.25)', stroke: GLASS, 'stroke-width': 3.5 }, g);
    api.el('rect', { x: -r + 4, y: -h + 8, width: 4, height: h - r - 14, rx: 2, fill: 'rgba(255,255,255,.7)' }, g);
    if (opt.label) api.text(g, 0, opt.labelY || -h - 10, opt.label, 15, '#1F4E79', 800);
    g.fill = (color, k) => {
      if (!k) { liq.setAttribute('d', ''); return; }
      const top = -r - (h - r - 6) * k;
      liq.setAttribute('d', `M${-r + 2} ${top} L${-r + 2} ${-r} A${r - 2} ${r - 2} 0 0 0 ${r - 2} ${-r} L${r - 2} ${top} Z`);
      liq.setAttribute('fill', color);
    };
    if (opt.k) g.fill(opt.color || LIQ, opt.k);
    return g;
  }

  // Pipette: đầu nhọn ở (0,0), bóp cao su phía trên. fill(color) / empty()
  function pipette(api, parent, x, y, opt) {
    opt = opt || {};
    const g = api.g(parent, x, y), L = opt.len || 150;
    const liq = api.el('rect', { x: -4, y: -46, width: 8, height: 0, fill: 'transparent' }, g);
    api.el('path', { d: `M-2 0 L-6 -24 L-6 ${-L + 30} L6 ${-L + 30} L6 -24 L2 0 Z`, fill: 'rgba(220,240,255,.45)', stroke: GLASS, 'stroke-width': 2.5 }, g);
    api.el('rect', { x: -11, y: -L - 8, width: 22, height: 42, rx: 11, fill: opt.bulb || '#E5534B' }, g);
    g.fill = color => { liq.setAttribute('y', -60); liq.setAttribute('height', 50); liq.setAttribute('fill', color); };
    g.empty = () => liq.setAttribute('fill', 'transparent');
    return g;
  }

  // Lọ hoá chất có nhãn. Đáy ở (0,0)
  function bottle(api, parent, x, y, label, color, opt) {
    opt = opt || {};
    const g = api.g(parent, x, y), w = opt.w || 70, h = opt.h || 90;
    api.el('rect', { x: -w / 2, y: -h, width: w, height: h, rx: 12, fill: 'rgba(220,240,255,.35)', stroke: GLASS, 'stroke-width': 3 }, g);
    api.el('rect', { x: -w / 2 + 4, y: -h * 0.62, width: w - 8, height: h * 0.62 - 4, rx: 9, fill: color }, g);
    api.el('rect', { x: -w / 4, y: -h - 16, width: w / 2, height: 18, rx: 4, fill: opt.cap || '#4A5A6A' }, g);
    api.el('rect', { x: -w / 2 + 6, y: -h * 0.55, width: w - 12, height: 26, rx: 5, fill: '#fff', opacity: .92 }, g);
    api.text(g, 0, -h * 0.55 + 18, label, opt.font || 13, '#1F4E79', 800);
    return g;
  }

  // Lọ nhỏ giọt (Lugol, thuốc nhuộm). Đầu nhỏ giọt ở (0,0) phía dưới khi cầm
  function dropper(api, parent, x, y, label, color) {
    const g = api.g(parent, x, y);
    api.el('rect', { x: -18, y: -10, width: 36, height: 50, rx: 8, fill: color, stroke: '#7A5A2A', 'stroke-width': 2 }, g);
    api.el('rect', { x: -7, y: -34, width: 14, height: 26, rx: 4, fill: '#333' }, g);
    api.el('rect', { x: -14, y: 6, width: 28, height: 16, rx: 3, fill: '#fff', opacity: .9 }, g);
    api.text(g, 0, 19, label, 10, '#5A3A10', 800);
    return g;
  }

  // Một giọt rơi từ (x,y1) xuống (x,y2) rồi gọi done
  function drop(api, parent, x, y1, y2, color, done) {
    const d = api.el('ellipse', { cx: x, cy: y1, rx: 5, ry: 7, fill: color }, parent);
    const t0 = performance.now();
    const f = now => {
      const k = Math.min(1, (now - t0) / 380);
      d.setAttribute('cy', y1 + (y2 - y1) * k * k);
      if (k < 1) requestAnimationFrame(f); else { d.remove(); done && done(); }
    };
    requestAnimationFrame(f);
  }

  // ---- đổi màu dần qua một dãy màu (#rrggbb) trong ms mili giây ----
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  function fade(set, cols, ms, cb) {
    const t0 = performance.now(), n = cols.length - 1;
    const f = now => {
      // mốc thời gian của khung hình có thể sớm hơn t0 một chút (khung bắt đầu trước lúc gọi fade): chặn u ở 0 để không lấy màu ở vị trí -1
      const u = Math.max(0, Math.min(1, (now - t0) / ms)), q = Math.min(n - 1e-6, u * n), i = Math.floor(q);
      set(mix(cols[i], cols[i + 1], q - i));
      if (u < 1) requestAnimationFrame(f); else { set(cols[n]); cb && cb(); }
    };
    requestAnimationFrame(f);
  }

  // Đèn cồn. Gốc (0,0) là đầu bấc; thân đèn ở phía dưới, cao 94. fire(true/false) châm hoặc tắt lửa
  function lamp(api, parent, x, y) {
    const g = api.g(parent, x, y);
    const fl = api.g(g, 0, 0); fl.style.display = 'none';
    const f1 = api.el('path', { d: 'M0 -46 Q17 -19 10 -4 Q0 5 -10 -4 Q-17 -19 0 -46 Z', fill: '#F5A623', opacity: .92 }, fl);
    api.el('path', { d: 'M0 -27 Q8 -11 4 -3 Q0 1 -4 -3 Q-8 -11 0 -27 Z', fill: '#FFE9A8' }, fl);
    api.el('animateTransform', { attributeName: 'transform', type: 'scale', values: '1 1;1.1 0.92;0.94 1.07;1 1', dur: '0.45s', repeatCount: 'indefinite' }, f1);
    api.el('rect', { x: -5, y: -2, width: 10, height: 16, rx: 2, fill: '#F4F1E6', stroke: '#B9B39A', 'stroke-width': 1.5 }, g);
    api.el('rect', { x: -11, y: 10, width: 22, height: 13, rx: 3, fill: '#8A8F98' }, g);
    api.el('path', { d: 'M-12 22 Q-46 38 -46 68 L-46 86 Q-46 94 -38 94 L38 94 Q46 94 46 86 L46 68 Q46 38 12 22 Z', fill: 'rgba(220,240,255,.5)', stroke: GLASS, 'stroke-width': 3 }, g);
    api.el('path', { d: 'M-43 62 L43 62 L43 85 Q43 91 37 91 L-37 91 Q-43 91 -43 85 Z', fill: 'rgba(120,165,245,.5)' }, g);
    g.fire = on => { fl.style.display = on ? '' : 'none'; };
    return g;
  }

  // Ống nghiệm kẹp nằm ngang, miệng hơi chúc xuống (đun chất rắn). Gốc của nhóm là tâm đáy ống (đầu kín, bên trái); miệng ở bên phải.
  // o: { L dài, w đường kính, tilt góc chúc, solid màu chất rắn, plug màu bông ở miệng, paper màu giấy ở miệng, stopper nút có ống dẫn }
  function htube(api, parent, x, y, o) {
    o = o || {};
    const L = o.L || 150, w = o.w || 30, r = w / 2, g = api.g(parent, x, y); g._extra = ` rotate(${o.tilt === undefined ? 7 : o.tilt})`; api.place(g);
    const sol = api.el('path', { d: `M3 2 Q4 ${r - 2} ${r} ${r - 2} L${r + 40} ${r - 2} Q${r + 26} 1 ${r + 8} -1 Q8 -3 3 2 Z`, fill: o.solid || 'none', stroke: 'rgba(60,80,100,.5)', 'stroke-width': 1.2 }, g);
    if (!o.solid) sol.style.display = 'none';
    const dr = api.g(g, 0, 0); dr.style.display = 'none';
    [[L - 78, r - 5], [L - 66, r - 7], [L - 55, r - 5], [L - 70, -r + 6], [L - 58, -r + 7], [L - 86, r - 6]].forEach(q => api.el('ellipse', { cx: q[0], cy: q[1], rx: 3.2, ry: 2.4, fill: 'rgba(110,175,235,.9)', stroke: 'rgba(60,110,170,.6)', 'stroke-width': .8 }, dr));
    let plug = null, paper = null;
    if (o.plug) plug = api.el('rect', { x: L - 36, y: -r + 3, width: 28, height: w - 6, rx: 10, fill: o.plug, stroke: '#B9C0CA', 'stroke-width': 1.5 }, g);
    api.el('path', { d: `M${L} ${-r} L${r} ${-r} A${r} ${r} 0 0 0 ${r} ${r} L${L} ${r}`, fill: 'rgba(220,240,255,.22)', stroke: GLASS, 'stroke-width': 3.5 }, g);
    api.el('ellipse', { cx: L, cy: 0, rx: 3, ry: r + 1.5, fill: 'none', stroke: GLASS, 'stroke-width': 3 }, g);
    api.el('rect', { x: r + 6, y: -r + 4, width: L - r - 50, height: 3.5, rx: 2, fill: 'rgba(255,255,255,.7)' }, g);
    if (o.stopper) api.el('rect', { x: L - 9, y: -r - 2, width: 17, height: w + 4, rx: 4, fill: '#B97A4A', stroke: '#8A5A2E', 'stroke-width': 1.5 }, g);
    if (o.paper) paper = api.el('rect', { x: L + 6, y: -r - 8, width: 9, height: w + 14, rx: 2, fill: o.paper, stroke: 'rgba(60,60,80,.55)', 'stroke-width': 1.2 }, g);
    g.setSolid = c => { sol.style.display = ''; sol.setAttribute('fill', c); };
    g.setPlug = c => plug && plug.setAttribute('fill', c);
    g.setPaper = c => paper && paper.setAttribute('fill', c);
    g.drops = on => { dr.style.display = on ? '' : 'none'; };
    g.L = L; g.w = w;
    return g;
  }

  // Giá sắt có kẹp giữ một ống nghiệm nằm ngang. (x,y) là tâm đáy ống; z phóng to cả bộ. Mặt bàn ở dưới đáy ống 136·z.
  // Trả về { tube, mouth:[x,y], plug:[x,y], paper:[x,y], wick:[x,y] chỗ đặt đầu bấc đèn cồn, table: y mặt bàn, vapour(on), show(on) }
  function hrig(api, parent, x, y, o) {
    o = o || {};
    const z = o.z || 1, L = o.L || 150, tilt = o.tilt === undefined ? 7 : o.tilt, rad = tilt * Math.PI / 180;
    const w = api.g(parent, x, y); w._extra = ` scale(${z})`; api.place(w);
    const cx = L * 0.72, cy = cx * Math.tan(rad);
    api.el('rect', { x: cx + 14, y: -78, width: 8, height: 214, rx: 3, fill: '#7B8794' }, w);
    api.el('rect', { x: cx - 42, y: 126, width: 120, height: 11, rx: 4, fill: '#56616D' }, w);
    api.el('rect', { x: cx + 8, y: cy - 9, width: 20, height: 18, rx: 4, fill: '#56616D' }, w);
    api.el('rect', { x: cx - 8, y: cy - 23, width: 14, height: 46, rx: 5, fill: '#8A96A3' }, w);
    const holder = api.g(w, 0, 0);
    const t = htube(api, holder, 0, 0, Object.assign({}, o, { L, tilt }));
    api.el('rect', { x: cx - 8, y: cy + 12, width: 14, height: 9, rx: 3, fill: '#6B7682' }, w);
    const P = (lx, ly) => [x + z * (lx * Math.cos(rad) - ly * Math.sin(rad)), y + z * (lx * Math.sin(rad) + ly * Math.cos(rad))];
    const mouth = P(L, 0), vp = api.g(parent, mouth[0], mouth[1]); vp._extra = ` scale(${z})`; api.place(vp); vp.style.display = 'none';
    [[4, 0], [14, .5], [24, 1]].forEach(q => {
      const pth = api.el('path', { d: `M${q[0]} -4 q7 -10 0 -20 q-7 -10 0 -20 q7 -10 0 -20`, fill: 'none', stroke: o.gas || 'rgba(150,170,190,.85)', 'stroke-width': 3, 'stroke-linecap': 'round' }, vp);
      api.el('animate', { attributeName: 'opacity', values: '0;1;0', dur: '1.4s', begin: q[1] + 's', repeatCount: 'indefinite' }, pth);
    });
    return { tube: t, z, mouth, plug: P(L - 22, 0), paper: P(L + 10, 0), wick: [x + z * 14, y + z * 42], table: y + z * 136, vapour: on => { vp.style.display = on ? '' : 'none'; }, show: on => { holder.style.display = on ? '' : 'none'; } };
  }

  // Bọt khí nổi lên trong ống (x, từ y0 lên y1) trong ms mili giây; rate = số bọt mỗi giây
  function bubbles(api, parent, x, y0, y1, ms, rate) {
    const t0 = performance.now(); let last = 0;
    const one = () => {
      const c = api.el('circle', { cx: x + (Math.random() * 8 - 4), cy: y0, r: 2.6 + Math.random() * 1.6, fill: 'rgba(255,255,255,.85)', stroke: 'rgba(70,120,170,.7)', 'stroke-width': 1 }, parent), s = performance.now();
      const f = now => { const k = Math.min(1, (now - s) / 520); c.setAttribute('cy', y0 + (y1 - y0) * k); if (k < 1) requestAnimationFrame(f); else c.remove(); };
      requestAnimationFrame(f);
    };
    const loop = now => { if (now - t0 > ms) return; if (now - last > 1000 / (rate || 6)) { last = now; one(); } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  return { tube, pipette, bottle, dropper, drop, fade, lamp, htube, hrig, bubbles, LIQ, GLASS };
})();
