// Khung dựng chung cho các thí nghiệm Lab Hóa sinh (tầng 4′).
// Mỗi thí nghiệm là một cấu hình trong js/lab-hs-data.js, gồm các khối:
//   seq   : chuỗi thao tác phải làm đúng thứ tự
//   tests : phép thử định tính (nhỏ thuốc thử, đun, tự ghi hiện tượng), có thể kèm mẫu lạ
//   parts : phép đo định lượng (chọn giá trị, đo lặp lại, bảng trung bình ± sai số chuẩn, đồ thị)
// draft: true nghĩa là số liệu mô phỏng chưa đối chiếu với tài liệu; web hiện nhãn "bản dựng thử".
window.NL = window.NL || {};
NL.hs = (function () {
  const A = NL.art;
  const PAL = ['#5BB4EA', '#F2994A', '#3FB37F', '#B36AE2'];
  const vn = (v, dp) => (dp === undefined ? String(v) : (+v).toFixed(dp)).replace('.', ',');
  const gauss = () => { let u = 0, w = 0; while (!u) u = Math.random(); while (!w) w = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w); };
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const sd = a => a.length < 2 ? 0 : Math.sqrt(a.reduce((s, v) => s + (v - mean(a)) * (v - mean(a)), 0) / (a.length - 1));
  const se = a => sd(a) / Math.sqrt(a.length);
  const list = {};

  function define(cfg) {
    list[cfg.id] = cfg;
    let st;
    const tests = cfg.tests || [], parts = cfg.parts || [];

    function badge(api) {
      if (cfg.draft === false) return;
      api.panel('<div style="font-size:13px;line-height:1.3">🚧 Bản dựng thử: số liệu mô phỏng đang chờ kiểm định với tài liệu</div>');
    }
    function clear(api) {
      if (st.g) st.g.remove();
      st.g = api.g(api.svg, 0, 0);
      return st.g;
    }
    function build(api) {
      st = { g: null, rows: [], data: parts.map(() => ({})), auto: null, miss: 0, blocked: parts.map(() => ({})), par: parts.map(p => { const o = {}; (p.params || []).forEach(q => { o[q.key] = q.value; }); return o; }) };
      const g = clear(api);
      api.text(g, 350, 250, cfg.icon || '🧪', 90);
      api.text(g, 350, 300, cfg.name, 26);
    }

    // ---------- bình chứa mẫu ----------
    function vessels(api, g, samples, kind) {
      const n = samples.length, gap = Math.min(100, 540 / Math.max(1, n - 1)), x0 = 350 - gap * (n - 1) / 2;
      if (kind === 'well') api.el('rect', { x: x0 - 60, y: 372, width: gap * (n - 1) + 120, height: 110, rx: 18, fill: '#FFFFFF', stroke: '#D5DEE8', 'stroke-width': 3 }, g);
      else api.el('rect', { x: x0 - 40, y: 430, width: gap * (n - 1) + 80, height: 24, rx: 6, fill: '#C99A6B' }, g);
      return samples.map((s, i) => {
        const x = x0 + gap * i, up = i % 2 ? 22 : 0;
        if (kind === 'well') {
          const c = api.el('circle', { cx: x, cy: 430, r: Math.min(30, gap / 2 - 8), fill: s.c || '#F1F4F7', stroke: '#D5DEE8', 'stroke-width': 3 }, g);
          api.text(g, x, 366 - up, s.s || s.n, 14, '#1F4E79', 800);
          return { x, y: 430, top: 396, set: col => c.setAttribute('fill', col), node: c };
        }
        const t = A.tube(api, g, x, 438, { label: s.s || s.n, labelY: -170 - up, h: 140 });
        t.fill(s.c || A.LIQ, 0.42);
        return { x, y: 438, top: 290, set: col => t.fill(col, 0.55), node: t };
      });
    }
    function actionBtn(api, g, label, cb) {
      const b = api.g(g, 700, 190);
      api.el('rect', { x: -70, y: -26, width: 140, height: 52, rx: 26, fill: '#F2994A', stroke: '#C8742A', 'stroke-width': 3 }, b);
      api.text(b, 0, 7, label, 19, '#FFFFFF', 800);
      api.setOn(b, true); api.tapable(b, () => { b.style.opacity = .35; cb(); });
      return b;
    }

    // ---------- quyết định cách làm: chọn sai thì thấy ngay hậu quả ("Sai nhanh, học nhanh") ----------
    function decide(api, pre, cb) {
      const todo = !pre ? [] : (Array.isArray(pre) ? pre : [pre]); let k = 0;
      const one = () => {
        if (k >= todo.length) { st.auto = null; cb(); return; }
        const p = todo[k]; let ctl;
        const arm = () => {
          api.say(p.q);
          ctl = api.choices({
            label: p.label || 'Em chọn cách làm', items: p.o.map((o, i) => ({ t: o.t, v: i })), value: null, onPick(v) {
              const o = p.o[v]; ctl.remove();
              if (o.ok) { NL.audio.play('pop'); st.rows.push([p.n || 'Cách làm', 'Lựa chọn', o.t]); k++; one(); return; }
              st.miss++; api.lesson({ title: o.title || 'Sai nhanh, học nhanh', text: o.bad, sub: o.sub || 'Em chọn lại cách làm nhé.' }, arm);
            }
          });
          st.auto = () => { ctl.set(p.o.findIndex(o => o.ok)); return 'decide'; };
        };
        arm();
      };
      one();
    }

    // ---------- phép thử định tính ----------
    function runTest(api, ti) {
      const t = tests[ti], samples = t.samples || cfg.samples, g = clear(api);
      badge(api);
      api.text(g, 350, 60, t.n, 20);
      const vs = vessels(api, g, samples, t.vessel);
      const tbl = api.table(['Mẫu', 'Hiện tượng']); let done = [];
      const finalCol = () => vs.forEach((v, i) => v.set(t.res[i].c));
      const record = () => {
        let i = 0; const opts = [...new Set(t.res.map(r => r.t))];
        const ring = api.el('circle', { cx: 0, cy: 0, r: 46, fill: 'none', stroke: '#F2C94C', 'stroke-width': 5, 'stroke-dasharray': '8 6' }, g);
        const nextOne = () => {
          if (i >= samples.length) {
            ring.remove(); st.auto = null; if (ctl) ctl.remove();
            if (t.infer) {
              const f = t.infer;
              api.ask({ dock: true, kicker: '🧠 Kết luận', q: f.q, options: f.o.map((x, k) => ({ t: x, ok: k === f.a, why: f.why || 'Em đối chiếu với hiện tượng ở mẫu đối chứng.' })), explain: f.e || '' }, () => { st.rows.push([t.n, 'Kết luận', f.o[f.a]]); api.say('Đã ghi xong phép thử này'); api.done(); });
            } else { api.say('Đã ghi xong phép thử này'); api.done(); }
            return;
          }
          ring.setAttribute('cx', vs[i].x); ring.setAttribute('cy', vs[i].y - (t.vessel === 'well' ? 0 : 50));
          api.say(`Em thấy gì ở mẫu «${samples[i].n}»? Chọn ở bảng bên phải`);
        };
        const ctl = api.choices({
          label: 'Hiện tượng quan sát được', items: opts.map(o => ({ t: o, v: o })), value: null, onPick(v) {
            if (i >= samples.length) return;
            if (v !== t.res[i].t) { st.miss++; NL.game.toast('Chưa khớp. Em nhìn lại mẫu đang được khoanh nhé'); return; }
            NL.audio.play('pop'); api.text(g, vs[i].x, vs[i].y + 34, '✓', 20, '#2E9E5B');
            done.push([samples[i].n, v]); tbl.set(done); st.rows.push([t.n, samples[i].n, v]);
            i++; nextOne();
          }
        });
        st.auto = () => { if (i < samples.length) { ctl.set(t.res[i].t); return 'pick'; } return false; };
        nextOne();
      };
      const act = () => {
        if (!t.action && !t.heat) { finalCol(); api.wait(0.5, record); return; }
        api.say(t.heat ? 'Chạm nút để đun cách thuỷ các mẫu' : (t.actionSay || 'Chạm nút để thực hiện'));
        actionBtn(api, g, t.action || '🔥 Đun', () => {
          NL.audio.play('bubble'); NL.game.toast(t.heat ? 'Đang đun…' : 'Đang thực hiện…');
          api.wait(1.2, () => { finalCol(); NL.audio.play('ting'); api.wait(0.4, record); });
        });
      };
      const begin = () => {
      if (t.pre) api.say(t.say || (t.reagent ? `Kéo lọ ${t.reagent.n} tới các mẫu` : 'Làm theo nút trên bàn rồi ghi hiện tượng'));
      if (t.reagent) {
        const d = A.dropper(api, g, 700, 300, t.reagent.s || t.reagent.n, t.reagent.c);
        api.setOn(d, true);
        api.draggable(d, {
          target: { x: 350, y: 300, r: 300, sx: vs[0].x, sy: vs[0].top - 70 }, onDrop: () => {
            let k = 0;
            const drip = () => {
              if (k >= vs.length) { api.tween(d, 700, 300, 400); act(); return; }
              const v = vs[k]; api.tween(d, v.x, v.top - 70, 160, () => A.drop(api, g, v.x, v.top - 30, v.top + 30, t.reagent.c, () => {
                v.set((t.heat || t.action) ? (t.mid || t.reagent.c) : t.res[k].c); NL.audio.play('pop'); k++; drip();
              }));
            };
            drip();
          }
        });
      } else act();
      };
      decide(api, t.pre, begin);
    }

    // ---------- chuỗi thao tác đúng thứ tự ----------
    function runSeq(api) {
      const s = cfg.seq, g = clear(api); badge(api);
      api.text(g, 350, 60, s.title, 22);
      const order = s.items.map((_, i) => i).sort(() => Math.random() - 0.5);
      let next = 0; const cards = [];
      decide(api, s.pre, () => {
      if (s.pre) api.say('Chạm các thẻ theo đúng thứ tự thao tác');
      order.forEach((idx, k) => {
        const col = k % 2, row = Math.floor(k / 2), c = api.g(g, 200 + col * 300, 140 + row * 108);
        api.el('rect', { x: -135, y: -44, width: 270, height: 88, rx: 16, fill: '#FFFFFF', stroke: '#9FB4C8', 'stroke-width': 3 }, c);
        const words = s.items[idx].split(' '), lines = ['']; words.forEach(w => { if ((lines[lines.length - 1] + ' ' + w).length > 26) lines.push(w); else lines[lines.length - 1] += (lines[lines.length - 1] ? ' ' : '') + w; });
        lines.forEach((ln, li) => api.text(c, 0, -8 + li * 22 - (lines.length - 1) * 8, ln, 17));
        c._idx = idx; cards[idx] = c;
        const arm = () => { api.setOn(c, true); api.tapable(c, tap); };
        c._arm = arm;
        const tap = () => {
          if (c._idx !== next) { api.lesson({ title: 'Sai thứ tự thao tác', text: s.wrong || 'Thứ tự thao tác chưa đúng nên thí nghiệm không ra kết quả.', sub: 'Em nghĩ xem bước nào phải làm trước.' }, arm); return; }
          next++; c.style.opacity = .45; api.text(c, -112, -18, String(next), 22, '#2E9E5B');
          if (next >= s.items.length) { st.auto = null; st.rows.push([s.title, 'Thứ tự thao tác', 'Hoàn thành']); api.say(s.done || 'Đã làm xong đúng thứ tự'); api.done(); }
        };
      });
      cards.forEach(c => c._arm());
      st.auto = () => { const c = cards[next]; if (!c) return false; c._tapCb(c); return 'seq'; };
      });
    }

    // ---------- mẫu lạ ----------
    function runUnknown(api) {
      const u = cfg.unknown, g = clear(api); badge(api);
      const pick = u.pool[Math.floor(Math.random() * u.pool.length)];
      api.text(g, 350, 60, u.n, 20);
      const vs = vessels(api, g, pick.r.map((r, i) => ({ n: u.tests ? tests[u.tests[i]].n : 'Phép thử', s: u.labels ? u.labels[i] : 'Phép thử ' + (i + 1), c: r.c })), u.vessel);
      vs.forEach((v, i) => v.set(pick.r[i].c));
      api.say('Mình đã làm sẵn các phép thử với mẫu lạ. Em quan sát rồi kết luận');
      api.ask({ kicker: '🔍 Mẫu lạ', q: u.q, options: u.pool.map(p => ({ t: p.label, ok: p === pick, why: 'Em so màu với các ống chuẩn vừa làm.' })), explain: pick.why || 'Đúng với hiện tượng quan sát được.' }, () => {
        st.rows.push([u.n, 'Kết luận', pick.label]); api.done();
      });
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
        rows.push([xLab(p, xi)].concat(p.series.length > 1 ? [s.n] : [], [a.map(v => vn(v, dp)).join(' · ')], (p.reps || 1) > 1 ? [vn(mean(a), dp + 1), vn(se(a), dp + 1)] : []));
      }));
      return rows;
    }
    const partHead = p => [p.x.n].concat(p.series.length > 1 ? ['Dãy'] : [], (p.reps || 1) > 1 ? ['Các lần đo', 'Trung bình', 'SE'] : [p.y.n]);
    function partChart(p, pi) {
      const d = st.data[pi], f = p.plot ? p.plot.f : v => v, dp = p.plot ? (p.plot.dp || 0) : (p.y.dp || 0) + 1;
      const yLabel = p.plot ? p.plot.n : `${p.y.n}${p.y.unit ? ' (' + p.y.unit + ')' : ''}`;
      const got = p.x.values.map((_, xi) => xi).filter(xi => d[xi] && d[xi].every(a => a && a.length));
      if (p.chart === 'bar') return { labels: got.map(xi => xLab(p, xi)), yLabel, series: p.series.map((s, si) => ({ name: s.n, color: s.c || PAL[si], values: got.map(xi => +f(mean(d[xi][si])).toFixed(dp)) })) };
      return { type: 'line', xLabel: `${p.x.n}${p.x.unit ? ' (' + p.x.unit + ')' : ''}`, yLabel, series: p.series.map((s, si) => ({ name: s.n, color: s.c || PAL[si], points: got.map(xi => [p.x.values[xi], +f(mean(d[xi][si])).toFixed(dp)]) })) };
    }
    function runPart(api, pi) {
      const p = parts[pi], d = st.data[pi], reps = p.reps || 1, g = clear(api); badge(api);
      api.text(g, 350, 60, p.title, 20);
      const par = st.par[pi], blocked = st.blocked[pi];
      let led, sc = null;
      if (p.scene) { sc = p.scene(api, g); led = api.text(g, 350, 100, '', 20, '#1F4E79', 800); }
      else {
        api.el('rect', { x: 180, y: 150, width: 340, height: 170, rx: 22, fill: '#DCE7F1', stroke: '#9FB4C8', 'stroke-width': 4 }, g);
        api.el('rect', { x: 210, y: 180, width: 280, height: 70, rx: 12, fill: '#1E2A36' }, g);
        led = api.text(g, 350, 228, '– –', 34, '#59F28A', 800);
        api.text(g, 350, 292, `${p.y.n}${p.y.unit ? ' (' + p.y.unit + ')' : ''}`, 16, '#6C88A3', 700);
        api.text(g, 350, 380, p.icon || cfg.icon || '🧪', 60);
      }
      const started = () => Object.keys(d).length > 0;
      const parTxt = () => (p.params || []).map(q => `${q.n} = ${vn(par[q.key])} ${q.unit || ''}`).join('; ');
      decide(api, started() ? null : p.pre, () => {
      let pctl = [];
      const lockPar = () => { pctl.forEach(c => c.remove()); pctl = []; if (p.params) api.panel(`<div style="font-size:13px;line-height:1.3">🔒 Giữ nguyên suốt thí nghiệm: <b>${parTxt()}</b></div>`); };
      if (p.params && !started()) pctl = p.params.map(q => api.choices({ label: `${q.n}${q.unit ? ' (' + q.unit + ')' : ''} · chọn một giá trị rồi giữ nguyên`, items: q.values.map(v => ({ t: vn(v) + (q.unit ? ' ' + q.unit : ''), v })), value: q.value, onPick(v) { par[q.key] = v; } }));
      else if (p.params) lockPar();
      let xi = 0;
      const sel = api.choices({ label: p.x.n + (p.x.unit ? ` (${p.x.unit})` : ''), items: p.x.values.map((_, i) => ({ t: xLab(p, i), v: i })), value: 0, onPick(v) { xi = v; } });
      const card = api.panel(`<button class="btn small pop hs-go" type="button">📏 ${p.verb || 'Đo'}</button><div class="warn-line" style="font-size:13px"></div>`);
      const tbl = api.table(partHead(p));
      const full = i => !!blocked[i] || (d[i] && d[i].every(a => a.length >= reps));
      const okX = i => !blocked[i] && d[i] && d[i].every(a => a.length >= reps);
      const refresh = () => {
        tbl.set(partRows(p, pi));
        const can = p.x.values.filter(x => !(p.limit && p.limit.f(x, par))).length;
        const n = p.x.values.filter((_, i) => okX(i)).length, need = Math.min(p.min || 3, p.x.values.length, can);
        card.querySelector('.warn-line').textContent = n >= need ? 'Đủ số liệu rồi. Em có thể đo thêm hoặc xem đồ thị' : `Cần đo đủ ${need} giá trị, mỗi giá trị ${reps} lần (đã xong ${n})`;
        if (n >= need) api.done('Xem đồ thị ➜', true);
      };
      const go = () => {
        if (blocked[xi]) { NL.game.toast(p.limit.say); return; }
        if (full(xi)) { NL.game.toast('Giá trị này đã đo đủ. Em chọn giá trị khác nhé'); return; }
        if (p.limit && p.limit.f(p.x.values[xi], par)) { blocked[xi] = true; NL.game.toast(p.limit.say); refresh(); return; }
        if (pctl.length) lockPar();
        if (!d[xi]) d[xi] = p.series.map(() => []);
        const vals = p.series.map((s, si) => { const v = measure(p, s, xi, par); d[xi][si].push(v); return v; });
        led.textContent = (sc ? xLab(p, xi) + ':  ' : '') + vals.map((v, si) => (sc && p.series.length > 1 ? p.series[si].n + ' ' : '') + vn(v, p.y.dp || 0) + (sc && p.y.unit ? ' ' + p.y.unit : '')).join('  |  ');
        if (sc && sc.show) sc.show(xi, vals);
        NL.audio.play('ting'); refresh();
      };
      card.querySelector('.hs-go').addEventListener('click', go);
      api.say(p.say || `Chọn giá trị ở bảng bên phải, rồi bấm ${p.verb || 'Đo'}. Mỗi giá trị đo ${reps} lần`);
      st.auto = () => {
        const i = p.x.values.findIndex((_, k) => !full(k)); if (i < 0) return false;
        sel.set(i); go(); return 'measure';
      };
      refresh();
      });
    }
    function runChart(api, pi) {
      const p = parts[pi]; clear(api); badge(api); st.auto = null;
      api.table(partHead(p)).set(partRows(p, pi));
      st.fo = api.showChart({ title: cfg.name, chart: partChart(p, pi), table: { head: partHead(p), rows: partRows(p, pi) } });
      const fin = () => api.done(pi < parts.length - 1 ? 'Phần tiếp theo ➜' : 'Trả lời câu hỏi ➜', true);
      const d = st.data[pi], got = p.x.values.map((_, xi) => xi).filter(xi => d[xi] && d[xi].every(a => a && a.length));
      const c = p.calc ? p.calc(got.map(xi => ({ x: p.x.values[xi], m: d[xi].map(mean) })), st.par[pi]) : null;
      if (c) {
        api.ask({ dock: true, kicker: '🧮 Tính từ số liệu của em', q: c.q, options: c.o.map((t, i) => ({ t, ok: i === c.a, why: c.why || 'Em xem lại công thức rồi thay số.' })), explain: c.e || '' }, () => { st.rows.push([p.title, 'Kết quả tính', c.o[c.a]]); fin(); });
      } else if (p.unknown) {
        const u = p.unknown, a = [0, 1, 2].map(() => +rnd(u.v + (p.noise && p.noise.sd ? p.noise.sd * gauss() : 0), p.y.res).toFixed(4));
        api.ask({ dock: true, kicker: '🔍 Mẫu lạ', q: `${u.n}: ba lần đo cho ${a.map(v => vn(v, p.y.dp || 0)).join('; ')} ${p.y.unit || ''}. ${u.q}`, options: u.o.map((t, i) => ({ t, ok: i === u.a, why: 'Em dóng giá trị trung bình lên đường chuẩn trên đồ thị.' })), explain: u.e || 'Đúng với đường chuẩn.' }, fin);
      } else fin();
    }

    function result() {
      const hasP = parts.length > 0, cp = hasP ? (cfg.chartPart || 0) : -1;
      const tRows = st.rows.slice();
      let table, chart;
      if (hasP) {
        table = { head: ['Phần'].concat(partHead(parts[cp])), rows: [] };
        parts.forEach((p, pi) => { if (partHead(p).length === partHead(parts[cp]).length) partRows(p, pi).forEach(r => table.rows.push([p.title].concat(r))); });
        tRows.forEach(r => table.rows.push(r.concat(Array(Math.max(0, table.head.length - r.length)).fill(''))));
        chart = partChart(parts[cp], cp);
      } else {
        table = { head: ['Phép thử', 'Mẫu', 'Hiện tượng'], rows: tRows };
        const t0 = tests[cfg.chartTest || 0], sm = t0.samples || cfg.samples;
        chart = { labels: sm.map(s => s.s || s.n), yLabel: 'Mức phản ứng (0 = âm tính)', max: 4, series: [{ name: t0.n, color: PAL[0], values: t0.res.map(r => r.k || 0) }] };
      }
      return {
        title: cfg.name, param: cfg.param || (hasP ? parts.map((p, pi) => p.x.n + (p.params ? ' (giữ nguyên: ' + p.params.map(q => `${q.n} = ${vn(st.par[pi][q.key])} ${q.unit || ''}`).join('; ') + ')' : '')).join('; ') : tests.map(t => t.n).join('; ')),
        table, chart, conclusion: cfg.conclusion,
        note: (cfg.draft === false ? '' : 'Bản dựng thử: số liệu mô phỏng chưa đối chiếu với tài liệu. ') + (cfg.note || '')
      };
    }

    // ---------- lắp các bước ----------
    const steps = [];
    const first = fn => api => {
      if (cfg.predict && !api.prediction && !st.asked) { st.asked = true; api.ask({ predict: true, q: cfg.predict.q, options: cfg.predict.o.map(t => ({ t })) }); }
      fn(api);
    };
    if (cfg.seq) steps.push({ label: 'Quy trình', text: 'Chạm các thẻ theo đúng thứ tự thao tác', hint: 'Chạm thẻ của việc phải làm đầu tiên, rồi lần lượt các việc sau', enter: api => runSeq(api) });
    tests.forEach((t, ti) => steps.push({
      label: `Phép thử ${ti + 1}/${tests.length}`, text: t.say || (t.reagent ? `Kéo lọ ${t.reagent.n} tới các mẫu` : 'Làm theo nút trên bàn rồi ghi hiện tượng'),
      hint: t.reagent ? `Kéo lọ ${t.reagent.n} đang sáng thả vào giá mẫu` : 'Chạm nút màu cam trên bàn', enter: api => runTest(api, ti)
    }));
    if (cfg.unknown) steps.push({ label: 'Mẫu lạ', text: 'Xác định mẫu lạ', hint: 'So màu của mẫu lạ với các mẫu chuẩn', enter: api => runUnknown(api) });
    parts.forEach((p, pi) => {
      steps.push({ label: parts.length > 1 ? `Phần ${pi + 1}/${parts.length} · Đo` : 'Đo', text: p.say || 'Chọn giá trị rồi đo', hint: 'Chọn một giá trị ở bảng bên phải rồi bấm nút đo', enter: api => runPart(api, pi) });
      steps.push({ label: parts.length > 1 ? `Phần ${pi + 1}/${parts.length} · Đồ thị` : 'Đồ thị', text: p.chartSay || 'Đọc đồ thị trung bình của các lần đo', hint: 'Xem xu hướng của các điểm trên đồ thị', enter: api => runChart(api, pi) });
    });
    if (!parts.length) steps.push({
      label: 'Kết quả', text: 'Xem lại bảng kết quả', hint: 'Đọc lại bảng bên phải rồi bấm nút',
      enter(api) { const g = clear(api); badge(api); st.auto = null; api.text(g, 350, 240, '📋', 80); api.text(g, 350, 300, 'Đã hoàn thành các phép thử', 24); api.table(['Phép thử', 'Mẫu', 'Hiện tượng']).set(st.rows); api.done('Trả lời câu hỏi ➜', true); }
    });
    steps[0].enter = first(steps[0].enter);
    steps[steps.length - 1].onNext = api => {
      if (st.fo) { st.fo.remove(); st.fo = null; }
      const pr = cfg.predict;
      const hasBank = !!(NL.QUIZ && NL.QUIZ[cfg.id] && NL.QUIZ[cfg.id].length); // có ngân hàng 10 câu thì rút 4 câu, thôi dùng câu tạm trong cấu hình
      api.wrapUp({ right: pr ? pr.o[pr.a] : null, truth: cfg.truth || '', sub: cfg.sub, quiz: hasBank ? [] : (cfg.quiz || []), bank: hasBank ? 4 : 0, result: result() });
    };
    NL.lab.register(cfg.id, { goal: cfg.goal, clearSide: true, build, steps, auto: () => (st && st.auto ? st.auto() : false) });
    if (!NL.EXPERIMENTS.some(e => e.id === cfg.id)) NL.EXPERIMENTS.push({ id: cfg.id, floor: NL.FLOOR_4P || 5, lab7: 'hs', ready: false, code: cfg.code, hook: cfg.hook, grade: cfg.grade, short: cfg.short || cfg.name, name: cfg.name, icon: cfg.icon });
  }
  return { define, list, stats: { mean, sd, se } };
})();
