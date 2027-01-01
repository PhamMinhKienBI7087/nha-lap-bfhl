// Bộ dựng dùng chung cho 16 mô hình của Phòng mô hình Lab Hóa sinh.
// Dữ liệu toạ độ nằm ở js/models/data/hsd-*.js (lấy từ RCSB PDB và ChEBI, đóng gói bằng mã Python), chỉ tải khi mở mô hình.
(function () {
  const D = {}, wait = {};
  const C3 = () => NL.chem3d;
  const VDW = { H: 1.2, C: 1.7, N: 1.55, O: 1.52, P: 1.8, S: 1.8, I: 1.98, F: 1.47 };
  const SS = { H: 0xF472B6, E: 0xFACC15, C: 0xCBD5E1 };
  const CHAIN = [0x60A5FA, 0xF87171, 0x34D399, 0xFBBF24, 0xA78BFA, 0xF472B6, 0x22D3EE, 0xFB923C];
  const BASE = { A: 0x22C55E, T: 0xEF4444, U: 0xF97316, G: 0xFACC15, C: 0x3B82F6 };

  // ---------- dữ liệu ----------
  function put(name, obj) { D[name] = obj; (wait[name] || []).forEach(f => f(obj)); delete wait[name]; }
  function load(name) {
    if (D[name]) return Promise.resolve(D[name]);
    return new Promise((ok, bad) => {
      if (!wait[name]) {
        wait[name] = [];
        const s = document.createElement('script'); s.src = 'js/models/data/hsd-' + name + '.js';
        s.onerror = () => { delete wait[name]; s.remove(); bad(new Error('Không tải được ' + name)); };
        document.head.appendChild(s);
      }
      wait[name].push(ok);
    });
  }
  // Dùng ở đầu build(): chưa đủ dữ liệu thì hiện lời chờ, tải xong tự dựng lại đúng tab đang mở.
  function ready(api, names) {
    if (names.every(n => D[n])) return true;
    const tab = api.tab, note = api.note('⏳ Đang tải dữ liệu toạ độ của mô hình…');
    Promise.all(names.map(load)).then(() => { if (note.el.isConnected) api.setTab(tab); })
      .catch(() => { if (note.el.isConnected) note.set('⚠️ Không tải được dữ liệu của mô hình. Em kiểm tra mạng rồi mở lại mô hình nhé.'); });
    return false;
  }
  const vec = (api, p, i, s) => new api.T.Vector3(p[i * 3] * s, p[i * 3 + 1] * s, p[i * 3 + 2] * s);

  // ---------- phân tử nhỏ: từng nguyên tử là một vật chọn được ----------
  // m = { e: 'COH…', p: toạ độ Å × 100, b: [i, j, bậc × 10, …] }; o = { parent, at, fill, k (phóng), hideH, color(i, el) }
  function molecule(api, m, o = {}) {
    const k = o.k || 1, s = 0.01 * k, n = m.e.length, g = api.group(o.parent, o.at), pos = [], atoms = [], bonds = [];
    for (let i = 0; i < n; i++) pos.push(vec(api, m.p, i, s));
    for (let i = 0; i < n; i++) {
      const el = m.e[i];
      if (o.hideH && el === 'H') { atoms.push(null); continue; }
      const a = C3().atom(api, el, pos[i], g, { fill: o.fill, scale: k, seg: o.seg || 20 });
      if (o.fill) a.scale.setScalar(k);
      const c = o.color && o.color(i, el); if (c != null) a.material.color.setHex(c);
      a.userData.i = i; atoms.push(a);
    }
    if (!o.fill) for (let q = 0; q < m.b.length; q += 3) {
      const i = m.b[q], j = m.b[q + 1];
      if (o.hideH && (m.e[i] === 'H' || m.e[j] === 'H')) continue;
      const b = C3().bond(api, pos[i], pos[j], m.b[q + 2] / 10, g, { r: 0.085 * k }); b.userData.ij = [i, j]; bonds.push(b);
    }
    const nb = i => { const r = []; for (let q = 0; q < m.b.length; q += 3) { if (m.b[q] === i) r.push(m.b[q + 1]); else if (m.b[q + 1] === i) r.push(m.b[q]); } return r; };
    return { g, pos, atoms, bonds, m, nb, paint(fn) { atoms.forEach((a, i) => { if (!a) return; const c = fn(i, m.e[i]); a.material.color.setHex(c != null ? c : (C3().CPK[m.e[i]] || 0xCCCCCC)); }); } };
  }
  // nguyên tử "kị nước": C chỉ nối với C, H (và H gắn vào C đó); còn lại là phần phân cực
  function hydrophobic(m) {
    const n = m.e.length, nbs = Array.from({ length: n }, () => []);
    for (let q = 0; q < m.b.length; q += 3) { nbs[m.b[q]].push(m.b[q + 1]); nbs[m.b[q + 1]].push(m.b[q]); }
    const hc = i => m.e[i] === 'C' && nbs[i].every(j => m.e[j] === 'C' || m.e[j] === 'H');
    return Array.from({ length: n }, (_, i) => m.e[i] === 'H' ? hc(nbs[i][0]) : hc(i));
  }

  // ---------- nhiều nguyên tử: gộp thành InstancedMesh ----------
  // e: chuỗi kí hiệu, p: toạ độ nguyên × s, b: [i, j, …] (stride 2 hoặc 3); o = { s, parent, fill, k, r, rb, color(i) }
  function cloud(api, e, p, b, o = {}) {
    const T = api.T, s = o.s || 0.01, n = e.length, g = api.group(o.parent), P = [], k = o.k || 1;
    for (let i = 0; i < n; i++) P.push(vec(api, p, i, s));
    let colorFn = o.color, fill = !!o.fill, visFn = o.visible || null;
    const col = i => { const c = colorFn && colorFn(i); return c != null ? c : (C3().CPK[e[i]] || 0xCCCCCC); };
    const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), c = new T.Color(), Y = new T.Vector3(0, 1, 0), d = new T.Vector3(), mid = new T.Vector3(), h = new T.Vector3();
    const sph = new T.InstancedMesh(new T.SphereGeometry(1, o.seg || 12, 9), new T.MeshStandardMaterial({ roughness: 0.42, metalness: 0.06 }), n);
    sph.frustumCulled = false; sph.userData.noPick = true; g.add(sph);
    const st = o.stride || 2, nbd = b ? Math.floor(b.length / st) : 0;
    let cyl = null;
    if (nbd) { cyl = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 7, 1, true), new T.MeshStandardMaterial({ roughness: 0.5, metalness: 0.04 }), nbd * 2); cyl.frustumCulled = false; cyl.userData.noPick = true; g.add(cyl); }
    function paint() {
      for (let i = 0; i < n; i++) {
        const r = visFn && !visFn(i) ? 0 : fill ? (VDW[e[i]] || 1.8) * s * 100 * k : (o.r || 0.3) * s * 100 * k;
        M.compose(P[i], Q.identity(), S.set(r, r, r)); sph.setMatrixAt(i, M); sph.setColorAt(i, c.setHex(col(i)));
      }
      sph.instanceMatrix.needsUpdate = true; if (sph.instanceColor) sph.instanceColor.needsUpdate = true;
      if (!cyl) return;
      cyl.visible = !fill;
      const rb = (o.rb || 0.12) * s * 100 * k;
      for (let q = 0; q < nbd; q++) {
        const i = b[q * st], j = b[q * st + 1], w = visFn && !(visFn(i) && visFn(j)) ? 0 : rb; mid.lerpVectors(P[i], P[j], 0.5);
        [i, j].forEach((a, hf) => {
          d.subVectors(mid, P[a]); const len = d.length(); Q.setFromUnitVectors(Y, d.normalize());
          M.compose(h.lerpVectors(P[a], mid, 0.5), Q, S.set(w, len, w)); cyl.setMatrixAt(q * 2 + hf, M); cyl.setColorAt(q * 2 + hf, c.setHex(col(a)));
        });
      }
      cyl.instanceMatrix.needsUpdate = true; if (cyl.instanceColor) cyl.instanceColor.needsUpdate = true;
    }
    paint();
    return { g, P, sph, cyl, paint, setColor(fn) { colorFn = fn; paint(); }, setFill(v) { fill = !!v; paint(); }, setVisible(fn) { visFn = fn; }, center() { const c = new T.Vector3(); P.forEach(p => c.add(p)); return c.multiplyScalar(1 / n); } };
  }

  // ---------- mạch polymer: ống đi qua các điểm (Cα của protein, P của acid nucleic) ----------
  // pts: mảng Vector3 hoặc mảng số (kèm o.s); o = { r, br: chỗ đứt, color(i), sub, parent, caps }
  function tubeTrace(api, src, o = {}) {
    const T = api.T, g = api.group(o.parent);
    const pts = src[0] && src[0].isVector3 ? src : Array.from({ length: src.length / 3 }, (_, i) => vec(api, src, i, o.s || 0.1));
    const n = pts.length, cuts = [0].concat(o.br || [], [n]), col = new T.Color(), rs = o.rad || 8, r = o.r || 0.1;
    const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.1, transparent: true });
    const cAt = i => (o.color ? o.color(i) : 0xCBD5E1);
    for (let q = 0; q + 1 < cuts.length; q++) {
      const a = cuts[q], seg = pts.slice(a, cuts[q + 1]); if (seg.length < 2) continue;
      const tub = Math.max(4, Math.round((seg.length - 1) * (o.sub || 3)));   // o.sub có thể là số lẻ (1,5 đoạn cho mỗi amino acid)
      const geo = new T.TubeGeometry(new T.CatmullRomCurve3(seg, false, 'centripetal'), tub, r, rs, false);
      const cnt = geo.attributes.position.count, cols = new Float32Array(cnt * 3);
      for (let v = 0; v < cnt; v++) {
        const ring = Math.floor(v / (rs + 1)), ri = a + Math.min(seg.length - 1, Math.round(ring / tub * (seg.length - 1)));
        col.setHex(cAt(ri)); cols[v * 3] = col.r; cols[v * 3 + 1] = col.g; cols[v * 3 + 2] = col.b;
      }
      geo.setAttribute('color', new T.BufferAttribute(cols, 3));
      g.add(new T.Mesh(geo, mat));
      if (o.caps !== false) [0, seg.length - 1].forEach(e => { const m = new T.Mesh(new T.SphereGeometry(r, 10, 8), new T.MeshStandardMaterial({ color: cAt(a + e), roughness: 0.38, metalness: 0.1, transparent: true })); m.position.copy(seg[e]); g.add(m); });
    }
    return { g, pts };
  }
  // chuỗi hạt: mỗi mắt xích một quả cầu, đổi vị trí được từng khung hình (dùng khi cho mạch biến đổi hình dạng)
  function beads(api, n, o = {}) {
    const T = api.T, g = api.group(o.parent), r = o.r || 0.16;
    const sph = new T.InstancedMesh(new T.SphereGeometry(1, 12, 9), new T.MeshStandardMaterial({ roughness: 0.4, metalness: 0.08 }), n);
    const lnk = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 6, 1, true), new T.MeshStandardMaterial({ roughness: 0.5, metalness: 0.05 }), Math.max(1, n - 1));
    sph.frustumCulled = lnk.frustumCulled = false; sph.userData.noPick = lnk.userData.noPick = true; g.add(sph, lnk);
    const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), c = new T.Color(), Y = new T.Vector3(0, 1, 0), d = new T.Vector3(), mid = new T.Vector3(), br = new Set(o.br || []);
    let colorFn = o.color || (() => 0x93C5FD);
    function set(P) {
      for (let i = 0; i < n; i++) { M.compose(P[i], Q.identity(), S.set(r, r, r)); sph.setMatrixAt(i, M); }
      for (let i = 0; i + 1 < n; i++) {
        d.subVectors(P[i + 1], P[i]); const len = d.length(), w = br.has(i + 1) ? 0 : r * 0.55;
        Q.setFromUnitVectors(Y, d.normalize()); M.compose(mid.lerpVectors(P[i], P[i + 1], 0.5), Q, S.set(w, len, w)); lnk.setMatrixAt(i, M);
      }
      sph.instanceMatrix.needsUpdate = true; lnk.instanceMatrix.needsUpdate = true;
    }
    function paint(fn) {
      if (fn) colorFn = fn;
      for (let i = 0; i < n; i++) { sph.setColorAt(i, c.setHex(colorFn(i))); if (i + 1 < n) lnk.setColorAt(i, c.setHex(colorFn(i))); }
      sph.instanceColor.needsUpdate = true; if (lnk.instanceColor) lnk.instanceColor.needsUpdate = true;
    }
    paint();
    return { g, sph, lnk, set, paint };
  }
  // liên kết hydrogen: các chấm nối cặp điểm
  function hbonds(api, pairs, o = {}) {
    const dz = C3().dashes(api, Math.max(1, pairs.length), o.color || 0x67E8F9, o.parent, { dots: o.dots || 4, r: o.r || 0.045 });
    dz.set(pairs); return dz;
  }

  // sân khấu cho một phân tử nhỏ: đổi phân tử thì dọn phân tử cũ cùng các nhãn của nó
  function stage(api) {
    let cur = null, labs = [];
    const drop = o => { o.parent && o.parent.remove(o); o.traverse(x => { x.geometry && x.geometry.dispose(); x.material && x.material.dispose && x.material.dispose(); }); };
    return {
      get mol() { return cur; },
      show(m, o) { this.clear(); cur = molecule(api, m, o); return cur; },
      label(t, pos, o) { const l = api.label(t, Array.isArray(pos) ? pos : [pos.x, pos.y, pos.z], o); labs.push(l); return l; },
      clear() { if (cur) { drop(cur.g); cur = null; } labs.forEach(l => l.remove()); labs = []; },
      drop
    };
  }
  // danh sách kề, vòng và khoảng cách trên đồ thị liên kết của một phân tử
  function graph(m) {
    const n = m.e.length, nb = Array.from({ length: n }, () => []);
    for (let q = 0; q < m.b.length; q += 3) { nb[m.b[q]].push(m.b[q + 1]); nb[m.b[q + 1]].push(m.b[q]); }
    const dist = src => { const d = new Array(n).fill(-1), qu = [].concat(src); qu.forEach(i => { d[i] = 0; }); for (let h = 0; h < qu.length; h++) nb[qu[h]].forEach(j => { if (d[j] < 0) { d[j] = d[qu[h]] + 1; qu.push(j); } }); return d; };
    // liên kết nằm trong vòng: bỏ liên kết đó đi mà hai đầu vẫn tới được nhau
    const ringBonds = () => { const out = []; for (let q = 0; q < m.b.length; q += 3) { const u = m.b[q], v = m.b[q + 1], seen = new Set([u]), st = [u]; let ok = false; while (st.length && !ok) { const x = st.pop(); for (const y of nb[x]) { if (x === u && y === v) continue; if (y === v) { ok = true; break; } if (!seen.has(y)) { seen.add(y); st.push(y); } } } if (ok) out.push([u, v]); } return out; };
    return { nb, dist, ringBonds };
  }

  // ---------- lời và bảng ----------
  const dot = c => `<i style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#${c.toString(16).padStart(6, '0')};margin:0 5px 0 0;vertical-align:-1px"></i>`;
  function legend(api, items, title) { return api.note((title ? `<b>${title}</b><br>` : '') + items.map(([c, t]) => `<span style="white-space:nowrap;margin-right:10px">${dot(c)}${t}</span>`).join(' ')); }
  // Thầy Kiên dặn 26/12/2026 (19:30): không hiện ô «Dữ liệu và nguồn» trong mô hình và thí nghiệm.
  // Nguồn vẫn ghi đủ trong mã và trong sổ nguồn của Project; thêm ?nguon=1 vào đường dẫn thì ô hiện lại, để người soát nội dung đối chiếu.
  const SHOW_SRC = /[?&]nguon=1(&|$)/.test(location.search);
  function source(api, html) { if (!SHOW_SRC) return { el: null, set() {} }; return api.note(`<span data-nofmt style="font-size:12px;line-height:1.35;display:block;opacity:.92">📚 <b>Dữ liệu và nguồn:</b> ${html}</span>`); }   // data-nofmt: giữ nguyên dấu chấm trong DOI, số mục sách, tên giấy phép (vn.js không đổi thành dấu phẩy)
  const vn = (v, d) => C3().fmtVN(v, d);
  const pdb = id => `<a href="https://www.rcsb.org/structure/${id}" target="_blank" rel="noopener">PDB ${id}</a>`;
  const chebi = id => `<a href="https://www.ebi.ac.uk/chebi/searchId.do?chebiId=${id}" target="_blank" rel="noopener">${id}</a>`;
  const cleanName = s => String(s || '').replace(/<[^>]+>/g, '');
  // chuyển động mượt: chạy fn(k) với k đi từ 0 đến 1 trong dur giây
  function tween(api, dur, fn, done) {
    let t = 0; const f = api.onFrame(dt => { t = Math.min(1, t + dt / dur); const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; fn(e, t); if (t >= 1) { api.offFrame(f); done && done(); } });
    return f;
  }

  // ---------- đăng kí 16 mô hình của Phòng mô hình Lab Hóa sinh ----------
  const LIST = [
    ['HSM11', '1.1', 'Vai trò các nguyên tố đa lượng, vi lượng', '🧮'], ['HSM12', '1.2', 'Nguyên tử carbon và mạch carbon', '⚛️'],
    ['HSM13', '1.3', 'Phân tử nước và liên kết hydrogen', '💧'], ['HSM14', '1.4', 'Tính chất và vai trò sinh học của nước', '🌊'],
    ['HSM21', '2.1', 'Đường đơn và đường đôi', '🍬'], ['HSM22', '2.2', 'Đường đa: dự trữ và cấu trúc', '🥔'],
    ['HSM31', '3.1', 'Các loại lipid', '🧈'], ['HSM32', '3.2', 'Phospholipid tự xếp thành lớp kép', '🫧'],
    ['HSM41', '4.1', 'Phân tử DNA và RNA', '🧬'], ['HSM42', '4.2', 'DNA trong xác định huyết thống và truy tìm tội phạm', '🔍'],
    ['HSM51', '5.1', 'Amino acid và liên kết peptide', '🔗'], ['HSM52', '5.2', 'Bốn bậc cấu trúc protein', '🧶'],
    ['HSM61', '6.1', 'Cấu trúc và cơ chế tác động của enzyme', '🧩'], ['HSM62', '6.2', 'Enzyme làm giảm năng lượng hoạt hoá', '⛰️'],
    ['HSM63', '6.3', 'Chất ức chế và điều hoà hoạt động enzyme', '🚦'], ['HSM64', '6.4', 'Phân tử ATP và chu trình ATP – ADP', '🔋']
  ];
  // Mô hình nào đăng kí xong thì mới thêm vào danh sách NL.MODELS, nhờ đó bục của nó trong phòng mô hình mới mở; mô hình chưa dựng vẫn hiện «đang được xây dựng».
  const reg0 = NL.m3d.register;
  NL.m3d.register = function (id, def) {
    const it = LIST.find(x => x[0] === id);
    if (it && !NL.MODELS.find(m => m.id === id)) NL.MODELS.push({ id, no: it[1], floor: '4p', lab: 'hs', short: it[2], name: it[2], icon: it[3] });
    if (it) {   // phòng mô hình đã được dựng trước khi tệp này chạy, nên mở bục của mô hình ngay tại đây
      const sc = (NL.scenes || {})['lab7-hs-mh'], key = 'hs-' + it[1];
      const tr = sc && (sc.triggers || []).find(t => t.stand === key), ob = sc && (sc.objects || []).find(o => o.kind === 'stand' && o.key === key);
      if (tr) { tr.type = 'model'; tr.model = id; delete tr.text; delete tr.label; }
      if (ob) { ob.open = true; ob.model = id; }
    }
    if (it && def && def.build && !def.build.hsFit) { const b0 = def.build; def.build = function (api, tab) { fit(api); return b0.call(def, api, tab); }; def.build.hsFit = true; }
    return reg0.apply(this, arguments);
  };
  // Bảng điều khiển nằm đè lên phần bên phải của khung 3D: dịch khung nhìn để tâm mô hình rơi vào giữa phần còn trống.
  let lastApi = null;
  function fit(api) {
    lastApi = api;
    try {
      const cv = api.el.querySelector('.m3d-cv'), sd = api.el.querySelector('.m3d-side'); if (!cv || !sd) return;
      // bên phải có bảng điều khiển, bên trái có thể có khung «Ảnh thật»: đưa tâm mô hình vào giữa phần còn trống
      const w = cv.clientWidth || 1, ph = api.el.querySelector('.m3d-photo'), sw = api.el.classList.contains('side-off') ? 0 : sd.offsetWidth + 14;
      const off = Math.max(-0.4, Math.min(0.22, (sw - (ph ? ph.offsetWidth : 0)) / 2 / w));
      // mở «Ảnh thật» thì phần trống hẹp lại: thu cảnh theo đúng tỉ lệ đó để mô hình vẫn nằm trọn trong phần còn trống
      const free0 = Math.max(1, w - (sd.offsetWidth + 14)), free = w - (ph ? ph.offsetWidth : 0) - sw;
      api.camera.zoom = ph ? Math.max(0.5, Math.min(1, 0.9 * free / free0)) : 1;   // 0,9: chừa lề, vì có cảnh vốn rộng hơn phần trống một chút
      api.camera.setViewOffset(1, 1, off, 0, 1, 1);
    } catch (e) { /* mô hình đã đóng */ }
  }
  window.addEventListener('resize', () => { if (lastApi) setTimeout(() => fit(lastApi), 80); });

  NL.hsKit = { put, load, ready, data: D, vec, molecule, stage, graph, fit, hydrophobic, cloud, tubeTrace, beads, hbonds, legend, source, vn, pdb, chebi, cleanName, tween, dot, VDW, SS, CHAIN, BASE, LIST };
})();
