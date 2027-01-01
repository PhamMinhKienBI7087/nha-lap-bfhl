// Phòng mô hình Lab Hóa sinh – khu 4 và khu 5: 4.1 DNA và RNA (toạ độ PDB 1BNA, 1EHZ); 5.2 Bốn bậc cấu trúc protein (PDB 4HHB, 1EMA).
(function () {
  const K = NL.hsKit;
  const GREY = 0x64748B;

  // =====================================================================================
  // 4.1 PHÂN TỬ DNA VÀ RNA
  // =====================================================================================
  NL.m3d.register('HSM41', {
    title: 'Phân tử DNA và RNA',
    tabs: [{ t: 'DNA mạch kép', v: 'dna' }, { t: 'Tách mạch, ghép cặp', v: 'zip' }, { t: 'RNA vận chuyển (tRNA)', v: 'rna' }],
    build(api, tab) { if (!K.ready(api, ['na'])) return; ({ dna, zip, rna })[tab](api); }
  });

  function resOf(d) { const ro = []; d.rc.forEach((c, r) => { for (let q = 0; q < c; q++) ro.push(r); }); return ro; }
  const RAINBOW = t => { const c = new THREE.Color(); c.setHSL(0.66 * (1 - t), 0.85, 0.55); return c.getHex(); };

  function dna(api) {
    const d = K.data.na.dna, m = d.meta, s = 0.002, U = 0.2, ro = resOf(d), n = d.e.length;   // 1 đơn vị cảnh = 5 Å
    api.view({ pos: [0, 1.2, 14.5], target: [0, 0, 0], min: 2.5, max: 45 });
    const strand = i => (d.res[ro[i]][0] === 'A' ? 0 : 1), SC = [0x60A5FA, 0xF87171];
    const pairOfRes = {}; d.bp.forEach(([a, b], k) => { pairOfRes[a] = k; pairOfRes[b] = k; });
    let mode = 'base', show = 2, focus = 0;
    const color = i => {
      if (mode === 'el') return null;
      if (mode === 'strand') return SC[strand(i)];
      const k = d.k[i]; return k === 'p' ? 0xFB923C : k === 's' ? 0xE5E7EB : K.BASE[d.res[ro[i]][3]];
    };
    const visible = i => (show === 2 || strand(i) === show) && (!focus || pairOfRes[ro[i]] === focus - 1);
    const all = K.cloud(api, d.e, d.p, d.b, { s, r: 0.34, rb: 0.13, color });
    const P = all.P;
    // ống khung đường – phosphate của từng mạch, nhãn đầu 5′ và 3′
    const tubes = d.bt.map((ix, t) => {
      const tb = K.tubeTrace(api, ix.map(i => P[i]), { r: 0.11, color: () => SC[t], sub: 6 });
      api.label(`<b>5′</b> mạch ${t + 1}`, [P[ix[0]].x, P[ix[0]].y, P[ix[0]].z], { color: '#' + SC[t].toString(16) });
      api.label(`<b>3′</b> mạch ${t + 1}`, [P[ix[ix.length - 1]].x, P[ix[ix.length - 1]].y, P[ix[ix.length - 1]].z], { color: '#' + SC[t].toString(16) });
      return tb;
    });
    // liên kết hydrogen Watson–Crick (đã xác định theo tên nguyên tử khi đóng gói dữ liệu)
    const hbPairs = []; for (let q = 0; q < d.hb.length; q += 2) hbPairs.push([P[d.hb[q]], P[d.hb[q + 1]], ro[d.hb[q]]]);
    const hb = K.hbonds(api, hbPairs, { r: 0.035, dots: 5 });
    // hai rãnh: phía hai nguyên tử C1′ của một cặp base là rãnh nhỏ, phía đối diện là rãnh lớn
    const mid = m.minor[5], gy = mid[0] * U;
    const lMin = api.label('Rãnh nhỏ', [mid[1] * 11 * U, gy, mid[2] * 11 * U]), lMaj = api.label('Rãnh lớn', [-mid[1] * 11 * U, gy, -mid[2] * 11 * U]);

    let hOn = true, tOn = true, info;
    function refresh() {
      all.setVisible(visible); all.paint();
      hb.set(hOn ? hbPairs.filter(p => (show === 2) && (!focus || pairOfRes[p[2]] === focus - 1)) : []);
      tubes.forEach((t, k) => { t.g.visible = tOn && !focus && (show === 2 || show === k); });
      lMin.show(!focus); lMaj.show(!focus);
      if (!focus) { info.set(`Đang xem cả đoạn DNA: <b>${d.bp.length} cặp base</b>, ${m.nAT} cặp A – T và ${m.nGC} cặp G – C, tổng cộng <b>${m.nhb} liên kết hydrogen</b> giữa hai mạch.`); return; }
      const [a, b, t] = d.bp[focus - 1], hs = hbPairs.filter(p => pairOfRes[p[2]] === focus - 1);
      const ds = hs.map(p => K.vn(p[0].distanceTo(p[1]) / U, 1) + ' Å').join('; ');
      info.set(`Cặp base số ${focus}: <b>${t[0]} – ${t[1]}</b> (nucleotide ${d.res[a][1]} của mạch 1 và ${d.res[b][1]} của mạch 2), nối bằng <b>${hs.length} liên kết hydrogen</b>. Khoảng cách giữa hai nguyên tử N, O ở hai đầu mỗi liên kết, đo trên toạ độ: ${ds}.`);
    }
    api.section('🧬 DNA mạch kép');
    api.note('<b>Vật thật:</b> một đoạn DNA mạch kép dạng B dài 12 cặp base, trình tự mỗi mạch là 5′-CGCGAATTCGCG-3′. Vị trí từng nguyên tử lấy từ tinh thể đo bằng tia X (PDB 1BNA, độ phân giải 1,9 Å). Tia X không thấy nguyên tử hydrogen nên mô hình chỉ có C, N, O, P.');
    api.choices({ label: 'Hiện', value: 2, items: [{ t: 'Cả hai mạch', v: 2 }, { t: 'Mạch 1', v: 0 }, { t: 'Mạch 2', v: 1 }], onPick: v => { show = v; refresh(); } });
    api.choices({ label: 'Kiểu vẽ', value: 0, items: [{ t: 'Cầu – que', v: 0 }, { t: 'Đặc (đúng kích cỡ nguyên tử)', v: 1 }], onPick: v => { all.setFill(!!v); } });
    let lg;
    const legends = {
      base: [[K.BASE.A, 'A'], [K.BASE.T, 'T'], [K.BASE.G, 'G'], [K.BASE.C, 'C'], [0xE5E7EB, 'đường deoxyribose'], [0xFB923C, 'nhóm phosphate']],
      strand: [[SC[0], 'mạch 1'], [SC[1], 'mạch 2']],
      el: [[0x3A3A3A, 'C'], [0x3050F8, 'N'], [0xFF2A2A, 'O'], [0xFF8000, 'P']]
    };
    api.choices({ label: 'Tô màu', value: 'base', items: [{ t: 'Theo loại base', v: 'base' }, { t: 'Theo mạch', v: 'strand' }, { t: 'Theo nguyên tố', v: 'el' }], onPick: v => { mode = v; all.paint(); lg && lg.set(legendHtml(legends[v])); } });
    lg = api.note(legendHtml(legends.base));
    api.toggle({ label: 'Liên kết hydrogen giữa hai mạch (chấm xanh)', value: true, onChange: v => { hOn = v; refresh(); } });
    api.toggle({ label: 'Ống nối các nhóm phosphate của từng mạch', value: true, onChange: v => { tOn = v; refresh(); } });
    api.section('🔎 Soi từng cặp base');
    api.slider({ label: 'Cặp base số (0 = cả phân tử)', min: 0, max: d.bp.length, value: 0, lazy: true, onInput: v => {
      focus = v; refresh();
      if (v) { const q = m.minor[v - 1], c = api.V(q[1] * q[3] * U, q[0] * U, q[2] * q[3] * U); api.flyTo(api.V(c.x * 0.2, c.y + 5.5, c.z * 0.2 + 0.01), api.V(c.x * 0.2, c.y, c.z * 0.2)); } else api.homeView();
    } });
    info = api.note('');
    api.section('📏 Số đo trên mô hình');
    api.note(`Đo trực tiếp trên toạ độ của đoạn DNA này: hai cặp base kề nhau cách <b>${K.vn(m.rise)} Å</b> và xoay <b>${K.vn(m.twist, 1)}°</b>, nên một vòng xoắn có <b>${K.vn(m.bpturn)} cặp base</b>, dài <b>${K.vn(m.pitch, 1)} Å</b>; đường kính tính qua các nguyên tử P là <b>${K.vn(m.diam, 1)} Å</b>; chiều xoắn là <b>xoắn phải</b>; hai mạch chạy <b>ngược chiều</b> nhau. Sách OpenStax Biology 2e (mục 14.\u20602) ghi số làm tròn: 10 cặp base mỗi vòng, mỗi vòng 3,4 nm, đường kính 2 nm.`);
    K.source(api, `Toạ độ: ${K.pdb('1BNA')}, Drew và cs. 1981 (PNAS, doi:10.1073/pnas.78.4.2179), dữ liệu RCSB PDB dùng tự do (CC0). Các số đo ở trên do Nhà Láp tính từ toạ độ.`);
    refresh();
  }
  // Tab «Tách mạch, ghép cặp»: mở dần hai mạch như mở khoá kéo (đếm liên kết hydrogen bị đứt), rồi tự chọn nucleotide để ghép mạch bổ sung
  function zip(api) {
    const d = K.data.na.dna, m = d.meta, s = 0.002, ro = resOf(d), n = d.e.length, nbp = d.bp.length, V3 = THREE.Vector3;
    api.view({ pos: [0, 1.2, 17], target: [0, 0, 0], min: 2.5, max: 50 });
    const strand = i => (d.res[ro[i]][0] === 'A' ? 0 : 1);
    const pairOfRes = {}; d.bp.forEach(([a, b], k) => { pairOfRes[a] = k; pairOfRes[b] = k; });
    // thứ tự các cặp base dọc theo trục xoắn, từ trên xuống
    const order = d.bp.map((_, k) => k).sort((p, q) => m.minor[q][0] - m.minor[p][0]), rank = []; order.forEach((k, r) => { rank[k] = r; });
    const color = i => { const k = d.k[i]; return k === 'p' ? 0xFB923C : k === 's' ? 0xE5E7EB : K.BASE[d.res[ro[i]][3]]; };
    let shown = null;   // khi đang chơi ghép cặp: tập nucleotide của mạch 2 đã được ghép
    const G = api.group(); let ry = 0;   // cả phân tử nằm trong một nhóm để xoay mặt chạc ba về phía người xem
    const all = K.cloud(api, d.e, d.p, d.b, { s, parent: G, r: 0.34, rb: 0.13, color, visible: i => strand(i) === 0 || !shown || shown.has(ro[i]) }), P = all.P, P0 = P.map(p => p.clone());
    // hướng tách của từng nucleotide: từ trục xoắn ra phía tâm của nó (theo phương ngang)
    const cen = {}, cnt = {}; for (let i = 0; i < n; i++) { const r = ro[i]; (cen[r] = cen[r] || new V3()).add(P0[i]); cnt[r] = (cnt[r] || 0) + 1; }
    Object.keys(cen).forEach(r => cen[r].multiplyScalar(1 / cnt[r]));
    const hbAll = []; for (let q = 0; q < d.hb.length; q += 2) hbAll.push([P[d.hb[q]], P[d.hb[q + 1]], pairOfRes[ro[d.hb[q]]]]);
    const nHb = k => hbAll.filter(h => h[2] === k).length;
    const hb = K.hbonds(api, hbAll, { parent: G, r: 0.035, dots: 5 });
    let open = 0, game = null, info, gInfo, lab = null;
    api.onFrame(dt => { let df = ry - G.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); G.rotation.y += Math.abs(df) < 0.002 ? df : df * Math.min(1, dt * 5); });
    function place() {
      // nucleotide đã tách: xoay quanh trục xoắn cho thẳng hàng với nucleotide cùng mạch ở chỗ chạc ba, rồi kéo ra xa trục (hai nửa khoá kéo đã mở)
      const kr = order[Math.min(open, nbp - 1)], ref = [0, 0];
      d.bp[kr].slice(0, 2).forEach(r => { ref[d.res[r][0] === 'A' ? 0 : 1] = Math.atan2(cen[r].z, cen[r].x); });
      ry = game || !open ? 0 : ref[0] - Math.PI; if (game) G.rotation.y = 0;   // mạch 1 xoè sang trái, mạch 2 sang phải
      for (let i = 0; i < n; i++) {
        const r = ro[i], rk = rank[pairOfRes[r]], p = P0[i];
        if (game || rk >= open) { P[i].copy(p); continue; }
        const f = ref[d.res[r][0] === 'A' ? 0 : 1], dl = Math.min(3.2, 0.8 + 0.45 * (open - rk)), dt = f - Math.atan2(cen[r].z, cen[r].x), c = Math.cos(dt), sn = Math.sin(dt);
        P[i].set(p.x * c - p.z * sn + Math.cos(f) * dl, p.y, p.x * sn + p.z * c + Math.sin(f) * dl);
      }
      all.paint();
      hb.set(hbAll.filter(h => (game ? shown.has(d.bp[h[2]][1]) : rank[h[2]] >= open)));
    }
    function say() {
      const broken = order.slice(0, open).reduce((a, k) => a + nHb(k), 0), last = open ? d.bp[order[open - 1]] : null;
      info.set(`Đã tách <b>${open}/${nbp}</b> cặp base · liên kết hydrogen đã đứt: <b>${broken}</b>, còn lại: <b>${m.nhb - broken}</b>.${last ? ` Cặp vừa tách: ${last[2][0]} – ${last[2][1]}, có ${nHb(order[open - 1])} liên kết hydrogen.` : ''}<br>Trong mỗi mạch, các nucleotide vẫn nối liền nhau: khi tách mạch chỉ có liên kết hydrogen giữa các cặp base bị đứt.`);
    }
    // ----- trò ghép cặp -----
    const PUR = 'AG', PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };
    function ask() {
      if (lab) { lab.remove(); lab = null; }
      if (game.q >= nbp) { gInfo.set(`🎉 <b>Hoàn thành.</b> Em đã ghép đủ ${nbp} cặp base với <b>${m.nhb} liên kết hydrogen</b>; sai ${game.wrong} lần. Mạch mới bổ sung với mạch khuôn và chạy ngược chiều với nó.`); game.done = true; return; }
      const [a] = d.bp[order[game.q]], X = d.res[a][3], c = cen[a];
      lab = api.label(`Vị trí ${game.q + 1}: base <b>${X}</b> của mạch khuôn`, [c.x * 1.9, c.y, c.z * 1.9], { color: '#FDE047' });
      gInfo.set(`Vị trí <b>${game.q + 1}/${nbp}</b> (đếm từ trên xuống): mạch khuôn có base <b>${X}</b>. Nucleotide nào bắt cặp với nó? Bấm một trong bốn nút A, T, G, C.`);
    }
    function start() { game = { q: 0, wrong: 0 }; shown = new Set(); open = 0; zs.set(0, true); place(); say(); ask(); }
    function choose(Y) {
      if (!game || game.done) { api.toast('Bấm «Bắt đầu ghép mạch bổ sung» trước nhé'); return; }
      const [a, b] = d.bp[order[game.q]], X = d.res[a][3];
      if (PAIR[X] === Y) { shown.add(b); api.beep(784, 0.12, 'sine', 0.1); place(); const k = nHb(order[game.q]); game.q++; ask(); if (!game.done) gInfo.set(`✅ Đúng: ${X} – ${Y}, ${k} liên kết hydrogen. ` + gInfo.el.innerHTML); return; }
      game.wrong++; api.beep(220, 0.15, 'square', 0.05);
      const pX = PUR.includes(X), pY = PUR.includes(Y);
      gInfo.set(`❌ <b>${X} – ${Y} không ghép được.</b> ` + (pX && pY ? `${X} và ${Y} đều là base hai vòng: ghép với nhau thì cặp quá rộng. Chuỗi xoắn kép chỉ đều đặn khi một base hai vòng (A, G) luôn ghép với một base một vòng (T, C).` : !pX && !pY ? `${X} và ${Y} đều là base một vòng: ghép với nhau thì cặp quá hẹp. Chuỗi xoắn kép chỉ đều đặn khi một base hai vòng (A, G) luôn ghép với một base một vòng (T, C).` : 'Cỡ thì vừa (một base hai vòng, một base một vòng), nhưng trong DNA, A chỉ bắt cặp với T (2 liên kết hydrogen) và G chỉ bắt cặp với C (3 liên kết hydrogen).') + ` Em chọn lại cho vị trí ${game.q + 1}.`);
    }
    api.section('🤐 Mở khoá kéo');
    api.note('<b>Vật thật:</b> đoạn DNA 12 cặp base của tab «DNA mạch kép» (PDB 1BNA). Số liên kết hydrogen của từng cặp đếm trên toạ độ; cách hai mạch xoè ra khi tách chỉ là minh hoạ.');
    const zs = api.slider({ label: 'Số cặp base đã tách (từ trên xuống)', min: 0, max: nbp, value: 0, lazy: true, onInput: v => { if (game) { game = null; shown = null; if (lab) { lab.remove(); lab = null; } gInfo.set('Đã dừng trò ghép cặp.'); } open = v; place(); say(); } });
    info = api.note('');
    api.section('🧩 Tự ghép mạch bổ sung');
    api.note('Mạch 2 được cất đi, chỉ còn mạch 1 làm khuôn. Em chọn đúng nucleotide cho từng vị trí thì nucleotide thật của mạch 2 hiện ra cùng các liên kết hydrogen của nó.');
    api.button('▶️ Bắt đầu ghép mạch bổ sung', start);
    ['A', 'T', 'G', 'C'].forEach(Y => api.button('Nucleotide ' + Y, () => choose(Y), 'ghost'));
    gInfo = api.note('Chưa bắt đầu.');
    K.legend(api, [[K.BASE.A, 'A'], [K.BASE.T, 'T'], [K.BASE.G, 'G'], [K.BASE.C, 'C'], [0xE5E7EB, 'đường'], [0xFB923C, 'phosphate'], [0x67E8F9, 'liên kết hydrogen']]);
    K.source(api, `Toạ độ: ${K.pdb('1BNA')}, Drew và cs. 1981 (PNAS, doi:10.1073/pnas.78.4.2179). Hai mạch giữ nhau bằng liên kết hydrogen giữa các cặp base; A – T có 2, G – C có 3 liên kết hydrogen; base hai vòng (purine: A, G) luôn ghép với base một vòng (pyrimidine: T, C) nên chuỗi xoắn có đường kính đều; đun nóng thì hai mạch tách nhau: OpenStax Biology 2e, mục 14.2.`);
    place(); say();
  }

  const legendHtml = items => items.map(([c, t]) => `<span style="white-space:nowrap;margin-right:10px">${K.dot(c)}${t}</span>`).join(' ');

  function rna(api) {
    const d = K.data.na.trna, m = d.meta, s = 0.0012, ro = resOf(d), n = d.e.length, nr = d.res.length;   // 1 đơn vị cảnh ≈ 8,3 Å
    api.view({ pos: [0, 0.5, 15], target: [0, 0, 0], min: 2.5, max: 45 });
    let mode = 'base';
    const isMod = r => !/^[ACGU]$/.test(d.res[r][2]);
    const color = i => {
      const r = ro[i];
      if (mode === 'el') return null;
      if (mode === 'rb') return RAINBOW(r / (nr - 1));
      if (mode === 'mod') return isMod(r) ? 0xF472B6 : GREY;
      const k = d.k[i]; return k === 'p' ? 0xFB923C : k === 's' ? 0xE5E7EB : K.BASE[d.res[r][3]];
    };
    const all = K.cloud(api, d.e, d.p, d.b, { s, r: 0.36, rb: 0.14, color }), P = all.P;
    const tb = K.tubeTrace(api, d.bt[0].map(i => P[i]), { r: 0.085, color: i => RAINBOW(i / (nr - 1)), sub: 5 });
    const hbPairs = []; for (let q = 0; q < d.hb.length; q += 2) hbPairs.push([P[d.hb[q]], P[d.hb[q + 1]]]);
    const hb = K.hbonds(api, hbPairs, { r: 0.024, dots: 4 });
    const cen = nums => { const c = api.V(0, 0, 0); let k = 0; for (let i = 0; i < n; i++) if (nums.includes(d.res[ro[i]][1])) { c.add(P[i]); k++; } return c.multiplyScalar(1 / k); };
    const lab = (t, nums, col) => { const c = cen(nums); api.label(t, [c.x, c.y, c.z], { color: col }); };
    lab('<b>Bộ ba đối mã</b> (vị trí 34–36)', [34, 35, 36], '#FDE047'); lab('<b>Đầu 3′</b> …C–C–A', [75, 76], '#F87171'); lab('<b>Đầu 5′</b>', [1], '#60A5FA');
    api.section('🧬 RNA vận chuyển');
    api.note(`<b>Vật thật:</b> phân tử RNA vận chuyển amino acid phenylalanine (tRNA-Phe) của nấm men, một mạch đơn dài <b>${m.nres} nucleotide</b> tự gập lại thành hình chữ L. Toạ độ từ tinh thể đo bằng tia X (PDB 1EHZ, độ phân giải 1,93 Å).`);
    const legends = {
      base: [[K.BASE.A, 'A'], [K.BASE.U, 'U'], [K.BASE.G, 'G'], [K.BASE.C, 'C'], [0xE5E7EB, 'đường ribose'], [0xFB923C, 'nhóm phosphate']],
      rb: [[RAINBOW(0), 'đầu 5′'], [RAINBOW(0.5), 'giữa mạch'], [RAINBOW(1), 'đầu 3′']],
      mod: [[0xF472B6, 'nucleotide đã biến đổi'], [GREY, 'A, U, G, C thường']],
      el: [[0x3A3A3A, 'C'], [0x3050F8, 'N'], [0xFF2A2A, 'O'], [0xFF8000, 'P']]
    };
    let lg;
    api.choices({ label: 'Tô màu', value: 'base', items: [{ t: 'Theo loại base', v: 'base' }, { t: 'Từ đầu 5′ đến đầu 3′', v: 'rb' }, { t: 'Nucleotide biến đổi', v: 'mod' }, { t: 'Theo nguyên tố', v: 'el' }], onPick: v => { mode = v; all.paint(); lg.set(legendHtml(legends[v])); } });
    lg = api.note(legendHtml(legends.base));
    api.choices({ label: 'Kiểu vẽ', value: 0, items: [{ t: 'Cầu – que', v: 0 }, { t: 'Đặc', v: 1 }], onPick: v => all.setFill(!!v) });
    api.toggle({ label: 'Liên kết hydrogen giữa các base (chấm xanh)', value: true, onChange: v => hb.set(v ? hbPairs : []) });
    api.toggle({ label: 'Ống nối các nhóm phosphate', value: true, onChange: v => { tb.g.visible = v; } });
    api.section('📏 Đọc trên toạ độ');
    api.note(`Mạch đơn nhưng nhiều đoạn tự bắt cặp với nhau: đếm được <b>${m.nhb} liên kết hydrogen</b> giữa các base (hai nguyên tử N, O của hai base cách nhau không quá 3,2 Å). Bộ ba đối mã ở vị trí 34–36 là <b>Gm–A–A</b> (Gm là G gắn thêm nhóm methyl). Đầu 3′ kết thúc bằng <b>A–C–C–A</b>. Có <b>${m.nmod} nucleotide</b> đã bị biến đổi hoá học sau phiên mã (${m.modtypes.length} kiểu), bật «Nucleotide biến đổi» để thấy.`);
    api.note('So với DNA: đường là ribose (có thêm nhóm –OH ở carbon số 2′), base U thay cho T, và phân tử chỉ có một mạch.');
    K.source(api, `Toạ độ: ${K.pdb('1EHZ')}, Shi và Moore 2000 (RNA, doi:10.1017/S1355838200000364), dữ liệu RCSB PDB dùng tự do (CC0). Số đếm ở trên do Nhà Láp tính từ toạ độ.`);
  }

  // =====================================================================================
  // 5.2 BỐN BẬC CẤU TRÚC PROTEIN
  // =====================================================================================
  // Nhóm amino acid theo hình 3.23 của OpenStax Biology 2e (mục 3.4)
  const AAG = [['GAVLMIP', 0x94A3B8, 'không phân cực, mạch thẳng hoặc nhánh'], ['FYW', 0xA78BFA, 'có vòng thơm'], ['STCNQ', 0x34D399, 'phân cực, không tích điện'], ['KRH', 0x60A5FA, 'tích điện dương'], ['DE', 0xF87171, 'tích điện âm']];
  const aaColor = c => (AAG.find(g => g[0].includes(c)) || AAG[0])[1];
  const AA1 = { G: 'Gly', A: 'Ala', V: 'Val', L: 'Leu', M: 'Met', I: 'Ile', P: 'Pro', F: 'Phe', Y: 'Tyr', W: 'Trp', S: 'Ser', T: 'Thr', C: 'Cys', N: 'Asn', Q: 'Gln', K: 'Lys', R: 'Arg', H: 'His', D: 'Asp', E: 'Glu' };

  NL.m3d.register('HSM52', {
    title: 'Bốn bậc cấu trúc protein',
    tabs: [{ t: 'Bậc 1', v: 'b1' }, { t: 'Bậc 2', v: 'b2' }, { t: 'Bậc 3', v: 'b3' }, { t: 'Bậc 4', v: 'b4' }],
    build(api, tab) { if (!K.ready(api, ['hb'])) return; ({ b1: prim, b2: sec, b3: tert, b4: quat })[tab](api); }
  });
  const HB_SRC = api => K.source(api, `Toạ độ hemoglobin người: ${K.pdb('4HHB')}, Fermi và cs. 1984 (J Mol Biol, doi:10.1016/0022-2836(84)90472-8), dữ liệu RCSB PDB dùng tự do (CC0). Cách chia bốn bậc, nhóm amino acid và bệnh hồng cầu hình liềm: OpenStax Biology 2e, mục 3.4.`);

  function prim(api) {
    const H = K.data.hb, T = api.T;
    api.view({ pos: [0, 0, 21], target: [0, 0, 0], min: 3, max: 45 });
    let ci = 1, sick = false, grp = null, labs = [];
    const PER = 20, DX = 0.66, DY = 1.2;
    const posOf = (i, n) => { const row = Math.floor(i / PER), col = i % PER, x = (row % 2 ? PER - 1 - col : col) - (PER - 1) / 2; return new T.Vector3(x * DX, ((Math.ceil(n / PER) - 1) / 2 - row) * DY, 0); };
    let info;
    function draw() {
      if (grp) { api.root.remove(grp); grp.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.map && o.material.map.dispose(); o.material && o.material.dispose && o.material.dispose(); }); }
      labs.forEach(l => l.remove()); labs = [];
      grp = api.group();
      const ch = H.chains[ci]; let seq = ch.seq; if (sick && ci === 1) seq = seq.slice(0, 5) + 'V' + seq.slice(6);
      const n = seq.length, P = Array.from({ length: n }, (_, i) => posOf(i, n));
      const bd = K.beads(api, n, { r: 0.27, parent: grp, color: i => (sick && ci === 1 && i === 5 ? 0xFACC15 : aaColor(seq[i])) }); bd.set(P);
      for (let i = 0; i < n; i++) { const sp = api.textSprite(seq[i], { size: 48, h: 0.36, color: '#0F172A' }); sp.position.copy(P[i]).add(new T.Vector3(0, 0, 0.3)); grp.add(sp); }
      labs.push(api.label('<b>Đầu N</b> (số 1)', [P[0].x - 0.9, P[0].y + 0.5, 0]), api.label(`<b>Đầu C</b> (số ${n})`, [P[n - 1].x, P[n - 1].y - 0.6, 0]));
      if (ci === 1) labs.push(api.label(sick ? 'Số 6: <b>Val</b> (hồng cầu hình liềm)' : 'Số 6: <b>Glu</b>', [P[5].x, P[5].y + 0.55, 0], { color: '#FDE047' }));
      info.set(`Chuỗi ${ci === 1 ? 'β' : 'α'} của hemoglobin người gồm <b>${n} amino acid</b> nối với nhau bằng liên kết peptide, viết bằng kí hiệu một chữ cái, đọc từ đầu N đến đầu C theo đường gấp khúc. ${ci === 1 ? (sick ? 'Ở người mang bệnh hồng cầu hình liềm, amino acid số 6 của chuỗi β là <b>valine</b> thay cho glutamic acid: chỉ một amino acid bị thay mà hình dạng và chức năng của cả phân tử đổi theo.' : 'Amino acid số 6 của chuỗi β là <b>glutamic acid (Glu, E)</b>.') : ''}`);
    }
    api.section('🔤 Bậc 1: trình tự amino acid');
    api.note('<b>Vật thật:</b> trình tự amino acid của hemoglobin người, đọc từ tệp toạ độ PDB 4HHB. Bậc 1 là thứ tự các amino acid trong chuỗi polypeptide.');
    api.choices({ label: 'Chuỗi', value: 1, items: [{ t: 'Chuỗi α (141 amino acid)', v: 0 }, { t: 'Chuỗi β (146 amino acid)', v: 1 }], onPick: v => { ci = v; draw(); } });
    api.toggle({ label: 'Thay amino acid số 6 của chuỗi β: Glu → Val (bệnh hồng cầu hình liềm)', value: false, onChange: v => { sick = v; if (ci !== 1) api.toast('Em chọn chuỗi β để thấy vị trí số 6 nhé'); draw(); } });
    info = api.note('');
    K.legend(api, AAG.map(g => [g[1], g[2] + ' (' + g[0].split('').join(', ') + ')']), 'Màu hạt theo nhóm R của amino acid');
    api.note('Sách OpenStax ghi chuỗi β dài 147 amino acid; đếm trên tệp toạ độ 4HHB thì chuỗi β có 146 amino acid. Nhà Láp ghi theo tệp toạ độ.');
    HB_SRC(api);
    draw();
  }

  function sec(api) {
    const H = K.data.hb, T = api.T;
    let which = 'a', grp = null, info, hOn = true, hb, pairs;
    function draw() {
      if (grp) { api.root.remove(grp); grp.traverse(o => { o.geometry && o.geometry.dispose(); }); }
      grp = api.group();
      const d = which === 'a' ? H.helix : H.gfp.sheet, s = 0.0028, names = d.nm.split(',');
      // đưa đoạn mạch về giữa cảnh
      const c = [0, 0, 0]; for (let i = 0; i < d.p.length; i++) c[i % 3] += d.p[i] / (d.p.length / 3);
      const p = d.p.map((v, i) => v - c[i % 3]);
      const cl = K.cloud(api, d.el, p, d.b, { s, r: 0.3, rb: 0.12, parent: grp, color: i => (names[i] === 'CB' ? 0x22C55E : null) });
      pairs = []; for (let q = 0; q < d.hb.length; q += 2) pairs.push([cl.P[d.hb[q]], cl.P[d.hb[q + 1]]]);
      hb = K.hbonds(api, pairs, { r: 0.028, dots: 5, parent: grp }); if (!hOn) hb.set([]);
      // dải mờ đi qua các Cα cho dễ thấy đường đi của mạch
      const ca = []; let run = [], last = null;
      names.forEach((nm, i) => { if (nm !== 'CA') return; if (last != null && d.ri[i] !== last + 1) { ca.push(run); run = []; } run.push(cl.P[i]); last = d.ri[i]; }); ca.push(run);
      ca.forEach(r => { if (r.length > 1) { const tb = K.tubeTrace(api, r, { r: 0.13, color: () => (which === 'a' ? K.SS.H : K.SS.E), parent: grp, sub: 8 }); tb.g.traverse(o => { if (o.material) o.material.opacity = 0.28; }); } });
      const ax = ca[0][ca[0].length - 1].clone().sub(ca[0][0]).normalize(); grp.quaternion.setFromUnitVectors(ax, new T.Vector3(0, 1, 0));
      if (which === 'a') { api.view({ pos: [9, 1, 12.5], target: [0, 0, 0], min: 2, max: 40 }); info.set(`<b>Xoắn α</b>: đoạn amino acid ${d.lo}–${d.hi} của chuỗi β hemoglobin người. Nhóm C=O của amino acid thứ i nối bằng liên kết hydrogen với nhóm N–H của amino acid thứ i + 4, nên mạch cuộn thành lò xo. Trên đoạn này đếm được <b>${d.hb.length / 2} liên kết hydrogen</b> như vậy. Theo OpenStax, mỗi vòng xoắn có 3,6 amino acid và các nhóm R (ở đây chỉ vẽ nguyên tử carbon đầu tiên, màu lục) chĩa ra ngoài.`); }
      else { api.view({ pos: [0, 2, 13], target: [0, 0, 0], min: 2, max: 40 }); info.set(`<b>Phiến gấp β</b>: ba đoạn mạch nằm cạnh nhau (amino acid ${d.strands.map(x => x[0] + '–' + x[1]).join(', ')}) của protein huỳnh quang lục GFP ở sứa <i>Aequorea victoria</i>. Các đoạn mạch duỗi thẳng, xếp song song hoặc đối song, giữ nhau bằng liên kết hydrogen giữa nhóm C=O của mạch này và nhóm N–H của mạch bên cạnh: ở đây có <b>${d.hb.length / 2} liên kết</b>.`); }
      api.homeView(true);
    }
    api.section('🌀 Bậc 2: xoắn α và phiến gấp β');
    api.note('<b>Vật thật:</b> khung chuỗi polypeptide (các nguyên tử N, Cα, C, O) của hai đoạn protein có thật. Bậc 2 do liên kết hydrogen giữa các nhóm của <b>mạch khung</b> tạo ra, chưa cần đến nhóm R.');
    api.choices({ label: 'Xem', value: 'a', items: [{ t: 'Xoắn α (hemoglobin)', v: 'a' }, { t: 'Phiến gấp β (GFP)', v: 'b' }], onPick: v => { which = v; draw(); } });
    api.toggle({ label: 'Liên kết hydrogen (chấm xanh)', value: true, onChange: v => { hOn = v; hb.set(v ? pairs : []); } });
    info = api.note('');
    K.legend(api, [[0x3A3A3A, 'C'], [0x3050F8, 'N'], [0xFF2A2A, 'O'], [0x22C55E, 'carbon đầu tiên của nhóm R']]);
    api.note('Tia X không thấy nguyên tử hydrogen, nên mỗi liên kết hydrogen được vẽ từ nguyên tử O đến nguyên tử N ở hai đầu (khoảng cách không quá 3,5 Å).');
    K.source(api, `Toạ độ: ${K.pdb('4HHB')} (hemoglobin người) và ${K.pdb('1EMA')} (GFP, Ormö và cs. 1996, Science), dữ liệu RCSB PDB dùng tự do (CC0). Quy luật i → i + 4 và 3,6 amino acid mỗi vòng: OpenStax Biology 2e, mục 3.4.`);
    draw();
  }

  function chainTube(api, ch, s, parent, mode, base) {
    const n = ch.seq.length;
    return K.tubeTrace(api, ch.ca, { s, r: 0.2, parent, sub: 4, color: i => (mode === 'ss' ? K.SS[ch.ss[i]] : mode === 'rb' ? RAINBOW(i / (n - 1)) : base) });
  }
  function heme(api, h, s, parent) { const e = h.el.split(','); return K.cloud(api, e, h.p, h.b, { s: s / 10, r: 0.3, rb: 0.13, parent, color: i => (e[i] === 'Fe' ? 0xF97316 : e[i] === 'C' ? 0xFDA4AF : null) }); }

  function tert(api) {
    const H = K.data.hb, T = api.T, s = 0.02, ch = H.chains[1], n = ch.seq.length;
    api.view({ pos: [0, 1, 14], target: [0, 0, 0], min: 2.5, max: 40 });
    const g = api.group();
    // đưa chuỗi β về giữa cảnh
    const c = [0, 0, 0]; for (let i = 0; i < ch.ca.length; i++) c[i % 3] += ch.ca[i] / n;
    g.position.set(-c[0] * s, -c[1] * s, -c[2] * s);
    let mode = 'ss', tube = chainTube(api, ch, s, g, mode);
    const hm = heme(api, H.hemes[1], s, g);
    const P0 = Array.from({ length: n }, (_, i) => K.vec(api, ch.ca, i, s));
    // dạng duỗi ngẫu nhiên dùng khi biến tính: mỗi bước dài đúng bằng khoảng cách hai Cα kề nhau
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const P1 = [P0[0].clone().add(new T.Vector3(-3, 0, 0))], dir = new T.Vector3(1, 0, 0), step = 3.8 * s * 10;
    for (let i = 1; i < n; i++) { dir.add(new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(1.5)).normalize(); const q = P1[i - 1].clone().add(dir.clone().multiplyScalar(step)); if (q.length() > 6.5) dir.sub(q.normalize().multiplyScalar(0.9)).normalize(); P1.push(P1[i - 1].clone().add(dir.clone().multiplyScalar(step))); }
    const cm = P1.reduce((a, p) => a.add(p), new T.Vector3()).multiplyScalar(1 / n), c0 = P0.reduce((a, p) => a.add(p), new T.Vector3()).multiplyScalar(1 / n); P1.forEach(p => p.sub(cm).add(c0));
    const bd = K.beads(api, n, { r: 0.19, parent: g, color: i => K.SS[ch.ss[i]] }); bd.g.visible = false;
    const cur = P0.map(p => p.clone()); let den = false, busy = false, info;
    const A3 = v => [v.x, v.y, v.z], hc = hm.center();
    const l6 = api.label('Amino acid số 6 (Glu)', A3(P0[5]), { parent: g }), lh = api.label('Nhóm heme có nguyên tử <b>Fe</b>', A3(hc), { parent: g }), lN = api.label('Đầu N', A3(P0[0]), { parent: g }), lC = api.label('Đầu C', A3(P0[n - 1]), { parent: g });
    const say = () => info.set(den ? 'Chuỗi đã <b>biến tính</b>: nhiệt độ cao, pH lạ hoặc hoá chất làm chuỗi duỗi ra, mất hình dạng không gian nên mất chức năng. Trình tự amino acid (bậc 1) vẫn còn nguyên: vẫn 146 hạt theo đúng thứ tự cũ. Hình dạng duỗi ở đây chỉ là minh hoạ, không phải toạ độ đo được.' : `Chuỗi β gồm <b>${n} amino acid</b> cuộn gập thành một khối gọn có túi ôm nhóm heme. Hình dạng này do các nhóm R tương tác với nhau: liên kết ion, tương tác kị nước, liên kết hydrogen, cầu disulfide. Trên toạ độ, nguyên tử Fe của heme nằm cách nguyên tử N của histidine số 92 là 2,2 Å.`);
    function go(to) {
      if (busy) return; busy = true; tube.g.visible = false; bd.g.visible = true; hm.g.visible = false; [l6, lh, lN, lC].forEach(l => l.show(false));
      const A = to ? P0 : P1, B = to ? P1 : P0;
      K.tween(api, 2.2, k => { for (let i = 0; i < n; i++) cur[i].lerpVectors(A[i], B[i], k); bd.set(cur); }, () => { busy = false; den = !!to; if (!den) { bd.g.visible = false; tube.g.visible = true; hm.g.visible = true; [l6, lh, lN, lC].forEach(l => l.show(true)); } say(); });
    }
    api.section('🧶 Bậc 3: hình dạng không gian của một chuỗi');
    api.note('<b>Vật thật:</b> chuỗi β của hemoglobin người cùng nhóm heme của nó (PDB 4HHB, 1,74 Å). Ống đi qua các nguyên tử Cα của từng amino acid.');
    api.choices({ label: 'Tô màu ống', value: 'ss', items: [{ t: 'Xoắn α / đoạn nối', v: 'ss' }, { t: 'Từ đầu N đến đầu C', v: 'rb' }], onPick: v => { mode = v; g.remove(tube.g); tube.g.traverse(o => o.geometry && o.geometry.dispose()); tube = chainTube(api, ch, s, g, mode); tube.g.visible = !den && !busy; } });
    K.legend(api, [[K.SS.H, 'đoạn xoắn α'], [K.SS.C, 'đoạn nối'], [0xFDA4AF, 'heme'], [0xF97316, 'Fe']]);
    api.button('🔥 Làm biến tính', () => { if (!den) go(true); }, '');
    api.button('↩️ Bỏ tác nhân, cho cuộn gập lại', () => { if (den) go(false); }, 'ghost');
    info = api.note(''); say();
    HB_SRC(api);
  }

  function quat(api) {
    const H = K.data.hb, s = 0.017, COL = [0x60A5FA, 0xF87171, 0x38BDF8, 0xFB7185], NAME = ['α₁', 'β₁', 'α₂', 'β₂'];
    api.view({ pos: [0, 1, 17], target: [0, 0, 0], min: 3, max: 45 });
    let mode = 'chain';
    const parts = H.chains.map((ch, k) => {
      const g = api.group(), n = ch.seq.length, c = [0, 0, 0]; for (let i = 0; i < ch.ca.length; i++) c[i % 3] += ch.ca[i] / n;
      g.userData.dir = api.V(c[0], c[1], c[2]).normalize(); g.userData.tube = chainTube(api, ch, s, g, mode, COL[k]); heme(api, H.hemes[k], s, g);
      api.part(g, { name: `Chuỗi ${NAME[k]}`, rows: [['Số amino acid', n], ['Loại chuỗi', k % 2 ? 'β (hemoglobin subunit beta)' : 'α (hemoglobin subunit alpha)'], ['Đi kèm', '1 nhóm heme, 1 nguyên tử Fe']], text: 'Mỗi chuỗi là một polypeptide đã có đủ bậc 1, 2, 3; bốn chuỗi ghép lại mới thành phân tử hemoglobin hoạt động.', focus: false });
      return g;
    });
    const frac = Math.round(H.chains.reduce((a, c) => a + c.ss.split('H').length - 1, 0) / H.chains.reduce((a, c) => a + c.seq.length, 0) * 100);
    api.section('🧩 Bậc 4: nhiều chuỗi ghép lại');
    api.note(`<b>Vật thật:</b> phân tử hemoglobin người (dạng không mang oxygen), PDB 4HHB, độ phân giải 1,74 Å. Đếm trên toạ độ: <b>2 chuỗi α</b> (mỗi chuỗi 141 amino acid) và <b>2 chuỗi β</b> (mỗi chuỗi 146 amino acid), tổng cộng 574 amino acid; <b>4 nhóm heme</b>, mỗi nhóm một nguyên tử Fe; khoảng <b>${frac}%</b> số amino acid nằm trong các đoạn xoắn α, không có phiến gấp β.`);
    api.slider({ label: 'Tách bốn chuỗi ra xa nhau', min: 0, max: 100, value: 0, unit: '%', onInput: v => parts.forEach(g => g.position.copy(g.userData.dir).multiplyScalar(v / 100 * 3.2)) });
    api.choices({ label: 'Tô màu', value: 'chain', items: [{ t: 'Theo chuỗi', v: 'chain' }, { t: 'Xoắn α / đoạn nối', v: 'ss' }], onPick: v => { mode = v; parts.forEach((g, k) => { g.remove(g.userData.tube.g); g.userData.tube.g.traverse(o => o.geometry && o.geometry.dispose()); g.userData.tube = chainTube(api, H.chains[k], s, g, mode, COL[k]); }); } });
    K.legend(api, NAME.map((t, k) => [COL[k], 'chuỗi ' + t]).concat([[0xFDA4AF, 'heme'], [0xF97316, 'Fe']]));
    api.note('Chạm vào một chuỗi để xem thông tin của chuỗi đó. Không phải protein nào cũng có bậc 4: chỉ những protein gồm từ hai chuỗi polypeptide trở lên.');
    HB_SRC(api);
  }
})();
