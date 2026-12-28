/* Fuel math, shared by the Fuel page (nutrition/), Today, and the Fuel chip on program pages.
   Pure functions over the nutrition_v1 state, lifted unchanged from nutrition/index.html
   (2026-09-25) so every surface computes the same numbers. The Fuel page is the only
   writer of nutrition_v1; everything here only reads. */
(function () {
  "use strict";
  const KEY = "nutrition_v1";
  const pad = (n) => String(n).padStart(2, "0");
  const dstr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => dstr(new Date());
  const parseD = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return dstr(d); };
  const mondayOf = (s) => { const d = parseD(s); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return dstr(d); };
  const r0 = (n) => Math.round(n || 0);
  const num = (v) => { const n = parseFloat(v); return isFinite(n) ? n : 0; };

  function read() {
    try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }

  /* ---------------------------------------------------------------- macros */
  function foodMacros(S, food, qty) {
    const f = S.foods && S.foods[food]; if (!f) return { k: 0, p: 0, f: 0, c: 0 };
    const m = f.unit === "each" ? qty : qty / 100;
    return { k: f.per.k * m, p: f.per.p * m, f: f.per.f * m, c: f.per.c * m };
  }
  function sumMacros(S, items) {
    return (items || []).reduce((a, it) => { const m = foodMacros(S, it.food, num(it.g)); a.k += m.k; a.p += m.p; a.f += m.f; a.c += m.c; return a; }, { k: 0, p: 0, f: 0, c: 0 });
  }
  const mealMacros = (S, meal) => sumMacros(S, meal.items);

  /* ---------------------------------------------------------------- targets */
  function weightOn(S, date) {
    // 7-day trailing average of weigh-ins ending on `date`; else the latest weigh-in before it.
    const W = S.weights || {};
    const keys = Object.keys(W).filter((d) => d <= date).sort();
    if (!keys.length) return null;
    const from = addDays(date, -6);
    const win = keys.filter((d) => d >= from).map((d) => W[d]);
    if (win.length) return { w: win.reduce((a, b) => a + b, 0) / win.length, n: win.length, latest: W[keys[keys.length - 1]] };
    return { w: W[keys[keys.length - 1]], n: 0, latest: W[keys[keys.length - 1]], stale: keys[keys.length - 1] };
  }
  /* Protein is fixed at 1 g per lb of goal weight (Ryan, 2026-12-28: 220), so it doesn't drift with the scale.
     Fat is set in grams, for one day or for every day; carbs are whatever calories are left. */
  const proteinG = (p, w) => (p.goalLb ? r0(p.goalLb) : r0(w * p.proteinPerLb));
  function targets(S, date) {
    const d = S.days && S.days[date], kept = date < today() && d && d.tgt;
    const t = kept ? { mode: "kept", kcal: d.tgt.k, p: d.tgt.p, f: d.tgt.f, c: d.tgt.c } : baseTargets(S, date); if (!t) return null;
    const p = S.profile;
    const g = d && d.fatG != null ? d.fatG : !kept && p.mode !== "manual" && p.fatG != null ? p.fatG : null;
    if (g != null) t.f = Math.max(0, Math.min(r0(g), Math.floor((t.kcal - t.p * 4) / 9)));
    t.c = Math.max(0, r0((t.kcal - t.p * 4 - t.f * 9) / 4));
    return t;
  }
  /* Same calories, live trade: when one of fat or carbs runs past its target, the other gives way.
     Extra protein comes out of carbs first. If neither can give, the target stays and the day reads over. */
  function flex(t, eaten) {
    if (!t) return t;
    const pool = t.kcal - Math.max(t.p, eaten.p) * 4;
    let f = Math.max(t.f, eaten.f), c = (pool - f * 9) / 4;
    if (eaten.c > c) { c = eaten.c; f = (pool - c * 4) / 9; }
    if (f < eaten.f || f < 0 || c < 0) return Object.assign({}, t, { moved: false });
    f = r0(f); c = r0(c);
    return Object.assign({}, t, { f, c, moved: Math.abs(f - t.f) >= 2 || Math.abs(c - t.c) >= 4 });
  }
  function baseTargets(S, date) {
    const p = S.profile; if (!p) return null;
    if (p.mode === "manual") {
      const kcal = r0(p.manual.kcal), P = r0(p.manual.p), F = r0(p.manual.f);
      return { mode: "manual", kcal, p: P, f: F, c: Math.max(0, r0((kcal - P * 4 - F * 9) / 4)) };
    }
    const wo = weightOn(S, date); if (!wo) return null;
    if (p.mode === "perlb") {
      const kc = r0(wo.w * (p.perLb || 10)), P = proteinG(p, wo.w), F = r0(wo.w * p.fatPerLb);
      return { mode: "perlb", w: wo.w, wn: wo.n, stale: wo.stale, kcal: kc, p: P, f: F, c: Math.max(0, r0((kc - P * 4 - F * 9) / 4)) };
    }
    const w = wo.w, kg = w * 0.45359237, cm = p.heightIn * 2.54;
    const bmr = 10 * kg + 6.25 * cm - 5 * p.age + (p.sex === "f" ? -161 : 5);
    const tdee = p.maint && p.maint.k ? p.maint.k : bmr * p.activity;
    let deficit = 0;
    if (p.goal === "cut") deficit = Math.min(tdee * p.deficitPct / 100, p.deficitCap);
    if (p.goal === "build") deficit = -p.surplus;
    const kcal = r0(tdee - deficit), P = proteinG(p, w), F = r0(w * p.fatPerLb);
    return { mode: "auto", measured: !!(p.maint && p.maint.k), w, wn: wo.n, stale: wo.stale, bmr, tdee, deficit, kcal, p: P, f: F, c: Math.max(0, r0((kcal - P * 4 - F * 9) / 4)) };
  }

  /* One Monday-to-Sunday week. A full day is over and has at least 1,200 kcal logged (the same cut as
     measured()); averages, protein days and the calorie gap use full days only. */
  function week(S, mon) {
    const now = today(), days = Array.from({ length: 7 }, (_, i) => {
      const date = addDays(mon, i), e = dayTotals(S, date), t = targets(S, date), logged = dayLog(S, date).length > 0;
      const gap = t ? e.k - t.kcal : null;
      return { date, k: e.k, p: e.p, f: e.f, c: e.c, t: t ? { k: t.kcal, p: t.p, f: t.f, c: t.c } : null, logged, future: date > now, full: date < now && e.k >= 1200, gap, over: !!t && gap > t.kcal * 0.05, pHit: !!t && e.p >= t.p * 0.9 };
    });
    const full = days.filter((d) => d.full), cmp = full.filter((d) => d.t), mean = (l, g) => l.reduce((a, d) => a + g(d), 0) / l.length, mac = (l, g) => ({ k: mean(l, (d) => g(d).k), p: mean(l, (d) => g(d).p), f: mean(l, (d) => g(d).f), c: mean(l, (d) => g(d).c) });
    const ws = days.map((d) => (S.weights || {})[d.date]).filter((v) => v != null);
    return { mon, days, full, avg: full.length ? Object.assign(mac(full, (d) => d), { t: cmp.length ? mac(cmp, (d) => d.t) : null }) : null, gap: cmp.reduce((a, d) => a + d.gap, 0), gapDays: cmp.length, w: ws.length ? ws.reduce((a, b) => a + b, 0) / ws.length : null, wn: ws.length };
  }
  /* Weight trend: least-squares slope through the last 28 days of weigh-ins. */
  function trend(S, date) {
    const from = addDays(date, -27), W = S.weights || {};
    const pts = Object.keys(W).filter((d) => d >= from && d <= date).sort().map((d) => [Math.round((parseD(d) - parseD(from)) / 864e5), num(W[d])]);
    const n = pts.length; if (n < 2) return n ? { n, span: 0, perWeek: 0, avg: pts[0][1], se: null } : null;
    const mx = pts.reduce((a, q) => a + q[0], 0) / n, my = pts.reduce((a, q) => a + q[1], 0) / n;
    const sxx = pts.reduce((a, q) => a + (q[0] - mx) ** 2, 0), b = pts.reduce((a, q) => a + (q[0] - mx) * (q[1] - my), 0) / sxx;
    const sse = pts.reduce((a, q) => a + (q[1] - my - b * (q[0] - mx)) ** 2, 0);
    return { n, span: pts[n - 1][0] - pts[0][0], perWeek: b * 7, perDay: b, avg: my, se: n > 2 ? Math.sqrt(sse / (n - 2) / sxx) : null };
  }
  /* Maintenance from his own numbers: average intake minus what the weight trend says was stored,
     at 3,500 kcal a pound. Needs 21 full days and 14 weigh-ins of the last 28, across 3 weeks. */
  function measured(S, date) {
    const end = addDays(date, -1), needDays = 21, needW = 14, ks = [];
    for (let i = 0; i < 28; i++) { const k = dayTotals(S, addDays(end, -i)).k; if (k >= 1200) ks.push(k); }
    const tr = trend(S, date), out = { days: ks.length, needDays, needW, trend: tr, ready: false };
    if (ks.length < needDays || !tr || tr.n < needW || tr.span < 20) return out;
    const intake = ks.reduce((a, b) => a + b, 0) / ks.length;
    const auto = S.profile ? targets(S && Object.assign({}, S, { profile: Object.assign({}, S.profile, { mode: "auto", maint: null }) }), date) : null;
    return Object.assign(out, { ready: true, intake: r0(intake), kcal: Math.round((intake - tr.perDay * 3500) / 10) * 10, err: Math.max(100, Math.round(1.96 * tr.se * 3500 / 10) * 10), formula: auto ? r0(auto.tdee) : null });
  }
  const pct = (t) => { const tot = t.p * 4 + t.f * 9 + t.c * 4 || 1; return { p: r0(t.p * 4 / tot * 100), f: r0(t.f * 9 / tot * 100), c: r0(t.c * 4 / tot * 100) }; };

  /* ---------------------------------------------------------------- day + plan */
  const dayLog = (S, date) => (S.days && S.days[date] ? S.days[date].log || [] : []);
  const dayTotals = (S, date) => dayLog(S, date).reduce((a, e) => { a.k += e.k; a.p += e.p; a.f += e.f; a.c += e.c; return a; }, { k: 0, p: 0, f: 0, c: 0 });
  function planFor(S, date) { const wk = S.plan && S.plan.weeks ? S.plan.weeks[mondayOf(date)] : null; return wk ? wk.days[date] || null : null; }

  /* Which part of the day an entry belongs to. Entries logged before 2026-12-28 carry no slot. */
  function slotOf(S, e) {
    if (e.slot) return e.slot;
    const m = e.meal && S.meals ? S.meals[e.meal] : null;
    if (m && ["breakfast", "lunch", "dinner", "snack"].indexOf(m.cat) >= 0) return m.cat;
    const h = new Date(e.t).getHours();
    return h < 10 ? "breakfast" : h < 15 ? "lunch" : h < 21 ? "dinner" : "snack";
  }

  /* Planned for `date` and not yet logged, in eating order: the fixed breakfast, then the plan's
     lunch, dinner and salad. `slot` is the meal slot the entry fills. A planned meal also closes when
     it is skipped, or when other food worth half its calories is logged in its slot. */
  function plannedOpen(S, date) {
    const logged = new Set(dayLog(S, date).map((e) => e.meal));
    const out = [];
    const skip = (S.days && S.days[date] && S.days[date].skip) || {}, inSlot = {};
    dayLog(S, date).forEach((e) => { const s = slotOf(S, e); inSlot[s] = (inSlot[s] || 0) + e.k; });
    const add = (id, slot) => {
      const m = S.meals && S.meals[id]; if (!m || m.archived || logged.has(id) || skip[id]) return;
      const mm = mealMacros(S, m);
      if (slot === "side" || (inSlot[slot] || 0) < mm.k / 2) out.push({ id, slot, name: m.name, m: mm });
    };
    add("b1", "breakfast");
    const p = planFor(S, date);
    if (p) { if (p.lunch) add(p.lunch, "lunch"); if (p.dinner) add(p.dinner, "dinner"); if (p.salad) add("v1", "side"); }
    return out;
  }

  /* Everything a surface needs for one day. `next` is the first open planned meal that is
     not a side, so "Log dinner" shows once lunch is in. */
  function status(S, date) {
    date = date || today();
    const eaten = dayTotals(S, date), t = flex(targets(S, date), eaten);
    const left = t ? { k: t.kcal - eaten.k, p: t.p - eaten.p, f: t.f - eaten.f, c: t.c - eaten.c } : null;
    const open = plannedOpen(S, date);
    const next = open.find((o) => o.slot !== "side") || open[0] || null;
    return { date, target: t, eaten, left, weighIn: S.weights ? S.weights[date] : null, avg: weightOn(S, date), open, next, logged: dayLog(S, date).length };
  }

  window.Fuel = { KEY, read, today, dstr, parseD, addDays, mondayOf, r0, num, foodMacros, sumMacros, mealMacros, weightOn, targets, flex, trend, measured, week, slotOf, pct, dayLog, dayTotals, planFor, plannedOpen, status };
})();
