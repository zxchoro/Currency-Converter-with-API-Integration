/* Currency Converter — live rates via open.er-api.com (no API key required)
   7-day trend via api.frankfurter.dev (ECB data). */
(() => {
  "use strict";

  const API_LATEST = "https://open.er-api.com/v6/latest/";
  const API_SERIES = "https://api.frankfurter.dev/v1/";
  const CACHE_TTL = 30 * 60 * 1000; // 30 minutes
  const POPULAR = ["EUR", "GBP", "JPY", "KGS", "KZT", "RUB"];

  const $ = (id) => document.getElementById(id);
  const el = {
    amount: $("amountInput"), result: $("result"), rate: $("rateText"), updated: $("updatedText"),
    fromBtn: $("fromBtn"), toBtn: $("toBtn"), fromCode: $("fromCode"), toCode: $("toCode"),
    fromFlag: $("fromFlag"), toFlag: $("toFlag"), swap: $("swapBtn"), status: $("status"),
    copy: $("copyBtn"), share: $("shareBtn"), modal: $("modal"), search: $("searchInput"),
    list: $("currencyList"), close: $("closeModal"), popular: $("popularList"),
    history: $("historyList"), clear: $("clearHistory"), theme: $("themeToggle"),
    chart: $("chart"), chartNote: $("chartNote"), trendPair: $("trendPair"),
  };

  const state = { from: "SGD", to: "USD", amount: 1000, rates: null, updatedAt: null, picking: null, seq: 0 };

  /* ---------- helpers ---------- */
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const fmt = (n, min = 2, max = 2) =>
    new Intl.NumberFormat("en-US", { minimumFractionDigits: min, maximumFractionDigits: max }).format(n);
  const setStatus = (msg, warn = false) => { el.status.textContent = msg; el.status.classList.toggle("warn", warn); };
  const parseAmount = (s) => parseFloat(String(s).replace(/,/g, "").trim());

  /* ---------- API ---------- */
  async function loadRates(base) {
    const key = "rates:" + base;
    const cached = store.get(key, null);
    if (cached && Date.now() - cached.t < CACHE_TTL) return { ...cached, fromCache: false };
    try {
      const res = await fetch(API_LATEST + base);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (data.result !== "success") throw new Error(data["error-type"] || "API error");
      const entry = { rates: data.rates, t: Date.now() };
      store.set(key, entry);
      return { ...entry, fromCache: false };
    } catch (err) {
      if (cached) return { ...cached, fromCache: true, offline: true }; // stale cache fallback
      throw err;
    }
  }

  /* ---------- conversion ---------- */
  async function update() {
    const id = ++state.seq;
    const raw = parseAmount(el.amount.value);
    const valid = Number.isFinite(raw) && raw >= 0;
    el.amount.classList.toggle("error", !valid && el.amount.value.trim() !== "");
    state.amount = valid ? raw : 0;

    try {
      const data = await loadRates(state.from);
      if (id !== state.seq) return;
      state.rates = data.rates;
      state.updatedAt = data.t;
      const rate = data.rates[state.to];
      if (!rate) throw new Error("Rate unavailable");

      const out = state.amount * rate;
      el.result.textContent = fmt(out);
      el.rate.textContent = `1 ${state.from} = ${fmt(rate, 2, rate < 1 ? 4 : 2)} ${state.to}`;
      el.updated.textContent = "Updated " + new Date(data.t).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
      if (data.offline) setStatus("Offline — showing last saved rates.", true); else setStatus("");
      renderPopular();
      syncUrl();
    } catch (err) {
      if (id !== state.seq) return;
      el.result.textContent = "—";
      el.rate.textContent = "Rate unavailable";
      setStatus("Could not load rates. Check your connection and try again.", true);
    }
  }

  /* ---------- UI render ---------- */
  function renderSelectors() {
    el.fromCode.textContent = state.from; el.toCode.textContent = state.to;
    el.fromFlag.src = flagUrl(state.from); el.toFlag.src = flagUrl(state.to);
    el.fromFlag.alt = state.from + " flag"; el.toFlag.alt = state.to + " flag";
    el.trendPair.textContent = `${state.from} → ${state.to}`;
  }

  function renderPopular() {
    if (!state.rates) return;
    el.popular.innerHTML = "";
    POPULAR.filter((c) => c !== state.from && state.rates[c]).slice(0, 6).forEach((c) => {
      const li = document.createElement("li");
      li.innerHTML = `<b>${c}</b><span>${fmt(state.rates[c], 2, state.rates[c] < 1 ? 4 : 2)}</span>`;
      li.title = `Convert ${state.from} to ${c}`;
      li.onclick = () => { state.to = c; refresh(); };
      el.popular.appendChild(li);
    });
  }

  function renderHistory() {
    const items = store.get("history", []);
    el.history.innerHTML = "";
    if (!items.length) {
      el.history.innerHTML = '<li class="empty">No conversions yet.</li>';
      return;
    }
    items.forEach((h) => {
      const li = document.createElement("li");
      li.innerHTML = `<span>${fmt(h.amount)} ${h.from} → <b>${fmt(h.out)} ${h.to}</b></span><small>${new Date(h.t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small>`;
      li.onclick = () => { Object.assign(state, { from: h.from, to: h.to }); el.amount.value = fmt(h.amount); refresh(); };
      el.history.appendChild(li);
    });
  }

  function saveHistory() {
    if (!state.rates || !state.amount) return;
    const out = state.amount * state.rates[state.to];
    const items = store.get("history", []).filter((h) => !(h.from === state.from && h.to === state.to && h.amount === state.amount));
    items.unshift({ from: state.from, to: state.to, amount: state.amount, out, t: Date.now() });
    store.set("history", items.slice(0, 5));
    renderHistory();
  }

  /* ---------- 7-day chart (canvas) ---------- */
  async function drawChart() {
    const cv = el.chart, ctx = cv.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    el.chartNote.textContent = "";
    if (state.from === state.to) { el.chartNote.textContent = "Select two different currencies."; return; }

    const end = new Date(), start = new Date(Date.now() - 9 * 864e5);
    const iso = (d) => d.toISOString().slice(0, 10);
    const key = `series:${state.from}:${state.to}:${iso(end)}`;
    let series = store.get(key, null);
    try {
      if (!series) {
        const res = await fetch(`${API_SERIES}${iso(start)}..${iso(end)}?base=${state.from}&symbols=${state.to}`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        series = Object.entries(data.rates).map(([d, r]) => [d, r[state.to]]).slice(-7);
        store.set(key, series);
      }
    } catch { el.chartNote.textContent = "Trend is not available for this currency pair."; return; }
    if (series.length < 2) return;

    const vals = series.map((p) => p[1]);
    const min = Math.min(...vals), max = Math.max(...vals), pad = (max - min) * 0.2 || max * 0.01;
    const lo = min - pad, hi = max + pad;
    const css = getComputedStyle(document.documentElement);
    const navy = css.getPropertyValue("--navy").trim(), muted = css.getPropertyValue("--muted").trim(), grid = css.getPropertyValue("--divider").trim();
    const L = 8, R = 8, T = 14, B = 26;
    const x = (i) => L + (i * (w - L - R)) / (series.length - 1);
    const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (h - T - B);

    ctx.strokeStyle = grid; ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) { const yy = T + (i * (h - T - B)) / 2; ctx.beginPath(); ctx.moveTo(L, yy); ctx.lineTo(w - R, yy); ctx.stroke(); }

    const g = ctx.createLinearGradient(0, T, 0, h - B);
    g.addColorStop(0, navy + "44"); g.addColorStop(1, navy + "00");
    ctx.beginPath(); series.forEach((p, i) => (i ? ctx.lineTo(x(i), y(p[1])) : ctx.moveTo(x(i), y(p[1]))));
    ctx.lineTo(x(series.length - 1), h - B); ctx.lineTo(x(0), h - B); ctx.closePath(); ctx.fillStyle = g; ctx.fill();

    ctx.beginPath(); series.forEach((p, i) => (i ? ctx.lineTo(x(i), y(p[1])) : ctx.moveTo(x(i), y(p[1]))));
    ctx.strokeStyle = navy; ctx.lineWidth = 2.5; ctx.lineJoin = "round"; ctx.stroke();
    series.forEach((p, i) => { ctx.beginPath(); ctx.arc(x(i), y(p[1]), 3.5, 0, 7); ctx.fillStyle = navy; ctx.fill(); });

    ctx.fillStyle = muted; ctx.font = "11px Roboto, sans-serif"; ctx.textAlign = "center";
    series.forEach((p, i) => { if (i % 2 === 0 || i === series.length - 1) ctx.fillText(p[0].slice(5).replace("-", "/"), Math.min(Math.max(x(i), 16), w - 16), h - 8); });

    const change = ((vals.at(-1) - vals[0]) / vals[0]) * 100;
    el.chartNote.textContent = `Change over period: ${change >= 0 ? "+" : ""}${change.toFixed(2)}% · source: ECB via Frankfurter`;
  }

  /* ---------- currency picker ---------- */
  function openPicker(which) {
    state.picking = which;
    el.search.value = "";
    renderList("");
    el.modal.hidden = false;
    setTimeout(() => el.search.focus(), 30);
  }
  const closePicker = () => { el.modal.hidden = true; };

  function renderList(q) {
    q = q.trim().toLowerCase();
    el.list.innerHTML = "";
    Object.entries(CURRENCIES)
      .filter(([c, [name]]) => !q || c.toLowerCase().includes(q) || name.toLowerCase().includes(q))
      .forEach(([c, [name]]) => {
        const li = document.createElement("li");
        li.setAttribute("role", "option");
        if (c === state[state.picking]) li.classList.add("active");
        li.innerHTML = `<span class="flag"><img src="${flagUrl(c)}" alt="" loading="lazy"></span><span class="c-code">${c}</span><span class="c-name">${name}</span>`;
        li.onclick = () => choose(c);
        el.list.appendChild(li);
      });
    if (!el.list.children.length) el.list.innerHTML = '<li style="color:var(--muted);cursor:default">Nothing found</li>';
  }

  function choose(code) {
    const other = state.picking === "from" ? "to" : "from";
    if (code === state[other]) state[other] = state[state.picking]; // auto-swap if duplicate
    state[state.picking] = code;
    closePicker();
    refresh();
  }

  /* ---------- sharing / url ---------- */
  function syncUrl() {
    const p = new URLSearchParams({ from: state.from, to: state.to, amount: state.amount });
    history.replaceState(null, "", "?" + p.toString());
  }
  function readUrl() {
    const p = new URLSearchParams(location.search);
    const f = (p.get("from") || "").toUpperCase(), t = (p.get("to") || "").toUpperCase(), a = parseFloat(p.get("amount"));
    if (CURRENCIES[f]) state.from = f;
    if (CURRENCIES[t] && t !== state.from) state.to = t;
    if (Number.isFinite(a) && a >= 0) state.amount = a;
  }
  async function copyText(text, okMsg) {
    try { await navigator.clipboard.writeText(text); setStatus(okMsg); }
    catch { setStatus("Copy is not supported in this browser.", true); }
    setTimeout(() => el.status.textContent === okMsg && setStatus(""), 2000);
  }

  /* ---------- events ---------- */
  function refresh() {
    renderSelectors();
    update().then(drawChart);
    store.set("pair", { from: state.from, to: state.to });
  }

  el.amount.addEventListener("input", () => {
    // allow only digits, one dot, and commas
    el.amount.value = el.amount.value.replace(/[^\d.,]/g, "").replace(/(\..*)\./g, "$1");
    update();
  });
  el.amount.addEventListener("blur", () => { if (Number.isFinite(parseAmount(el.amount.value))) el.amount.value = fmt(parseAmount(el.amount.value)); saveHistory(); });
  el.amount.addEventListener("focus", () => el.amount.select());
  el.amount.addEventListener("keydown", (e) => { if (e.key === "Enter") el.amount.blur(); });

  el.swap.addEventListener("click", () => {
    [state.from, state.to] = [state.to, state.from];
    el.swap.classList.toggle("spin");
    refresh();
  });
  el.fromBtn.onclick = () => openPicker("from");
  el.toBtn.onclick = () => openPicker("to");
  el.close.onclick = closePicker;
  el.modal.addEventListener("click", (e) => { if (e.target === el.modal) closePicker(); });
  el.search.addEventListener("input", () => renderList(el.search.value));
  el.search.addEventListener("keydown", (e) => { if (e.key === "Enter") el.list.querySelector("li[role=option]")?.click(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !el.modal.hidden) closePicker(); });

  el.copy.onclick = () => copyText(`${el.amount.value} ${state.from} = ${el.result.textContent} ${state.to}`, "Result copied!");
  el.share.onclick = () => copyText(location.href, "Link copied!");
  el.clear.onclick = () => { store.set("history", []); renderHistory(); };

  const applyTheme = (t) => { document.documentElement.dataset.theme = t; store.set("theme", t); };
  el.theme.onclick = () => { applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"); drawChart(); };
  window.addEventListener("resize", () => { clearTimeout(window.__rz); window.__rz = setTimeout(drawChart, 150); });

  /* ---------- init ---------- */
  applyTheme(store.get("theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  Object.assign(state, store.get("pair", {}));
  readUrl();
  el.amount.value = fmt(state.amount);
  renderHistory();
  refresh();
})();
