// EmberWatch front-end demo.
// Later integration point: replace generateDemoReading() with data received
// from your backend API/WebSocket. Do not present these demo values as real AI output.

const $ = (id) => document.getElementById(id);

const state = {
  running: true,
  temperature: 24.6,
  smoke: 115,
  flame: false,
  history: [],
  alerts: [],
  lastCondition: "normal"
};

const LIMITS = {
  // PLACEHOLDERS ONLY. Calibrate against your actual sensor model and test data.
  temperatureWarning: 45,
  temperatureDanger: 60,
  smokeWarning: 450,
  smokeDanger: 700
};

function generateDemoReading() {
  const t = Date.now() / 1000;
  // Mostly calm demo values with occasional mild variations.
  state.temperature = Math.max(20, 25 + Math.sin(t / 13) * 2.1 + (Math.random() - .5) * 1.2);
  state.smoke = Math.max(50, 130 + Math.sin(t / 9) * 35 + (Math.random() - .5) * 24);
  state.flame = false;

  // Rare demo event to show how warning UI behaves; not a real sensor event.
  if (Math.random() < 0.025) {
    state.temperature = 48 + Math.random() * 8;
    state.smoke = 470 + Math.random() * 110;
  }
  if (Math.random() < 0.008) state.flame = true;

  state.history.push({
    time: new Date(),
    temperature: state.temperature,
    smoke: state.smoke
  });
  if (state.history.length > 30) state.history.shift();
  render();
}

function evaluateCondition() {
  if (state.flame || state.temperature >= LIMITS.temperatureDanger || state.smoke >= LIMITS.smokeDanger) return "danger";
  if (state.temperature >= LIMITS.temperatureWarning || state.smoke >= LIMITS.smokeWarning) return "warning";
  return "normal";
}

function render() {
  const condition = evaluateCondition();
  const temp = state.temperature;
  const smoke = state.smoke;

  $("temperature-value").textContent = temp.toFixed(1);
  $("smoke-value").textContent = Math.round(smoke);
  $("flame-value").textContent = state.flame ? "Detected" : "Not detected";
  $("temperature-meter").style.width = `${Math.min(100, temp / 80 * 100)}%`;
  $("smoke-meter").style.width = `${Math.min(100, smoke / 1000 * 100)}%`;
  $("flame-indicator").classList.toggle("detected", state.flame);

  setSensorState("temp-state", temp >= LIMITS.temperatureDanger ? "DANGER" : temp >= LIMITS.temperatureWarning ? "HIGH" : "NORMAL",
    temp >= LIMITS.temperatureDanger ? "danger" : temp >= LIMITS.temperatureWarning ? "warning" : "");
  setSensorState("smoke-state", smoke >= LIMITS.smokeDanger ? "DANGER" : smoke >= LIMITS.smokeWarning ? "HIGH" : "NORMAL",
    smoke >= LIMITS.smokeDanger ? "danger" : smoke >= LIMITS.smokeWarning ? "warning" : "");
  setSensorState("flame-state", state.flame ? "DETECTED" : "CLEAR", state.flame ? "danger" : "");

  $("temperature-note").textContent = temp >= LIMITS.temperatureWarning ? "Above demo threshold" : "Within demo range";
  $("smoke-note").textContent = smoke >= LIMITS.smokeWarning ? "Above demo threshold" : "Low demo reading";
  $("flame-note").textContent = state.flame ? "Flame signal active" : "No flame signal";

  const banner = $("status-banner");
  banner.className = `status-banner ${condition === "normal" ? "" : condition}`;
  $("status-symbol").textContent = condition === "danger" ? "!" : condition === "warning" ? "⚠" : "✓";
  $("overall-status").textContent = condition === "danger" ? "Potential fire condition" :
    condition === "warning" ? "Environmental warning" : "Conditions look normal";
  $("status-description").textContent = condition === "danger" ?
    "A demo danger condition has been triggered. Check the area and verify the physical alarm." :
    condition === "warning" ? "One or more demo readings crossed a placeholder warning threshold." :
    "No simulated warning conditions are currently active.";
  $("last-updated").textContent = new Date().toLocaleTimeString([], {hour: "2-digit", minute: "2-digit", second: "2-digit"});

  // This is a transparent rule-based demonstration score, not model confidence.
  const score = Math.min(100, Math.round(
    Math.max(0, (temp - 25) * 1.5) +
    Math.max(0, (smoke - 150) / 8) +
    (state.flame ? 75 : 0)
  ));
  $("risk-score").textContent = `${score} / 100`;
  $("risk-bar").style.width = `${score}%`;
  $("ai-result").textContent = condition === "danger" ? "Elevated indicators — verify immediately" :
    condition === "warning" ? "Unusual readings — review conditions" : "No elevated risk indicated";
  $("ai-description").textContent = "Rule-based demo indicator only. A real pre-trained model has not been loaded or evaluated.";
  if (condition !== state.lastCondition && condition !== "normal") addAlert(condition);
  state.lastCondition = condition;
  drawChart();
}

function setSensorState(id, label, className) {
  const el = $(id);
  el.textContent = label;
  el.className = `mini-state ${className}`;
}

function addAlert(level) {
  const message = level === "danger" ? "Potential fire condition in demo data" : "Environmental warning in demo data";
  state.alerts.unshift({level, message, time: new Date()});
  state.alerts = state.alerts.slice(0, 8);
  renderAlerts();
}

function renderAlerts() {
  const list = $("alert-list");
  if (!state.alerts.length) {
    list.innerHTML = '<div class="empty-state">No alerts yet. Events will appear here when a demo threshold is crossed.</div>';
    return;
  }
  list.innerHTML = state.alerts.map(a => `
    <div class="alert-row">
      <span class="alert-icon ${a.level === "danger" ? "danger" : ""}">${a.level === "danger" ? "!" : "⚠"}</span>
      <span><strong>${a.message}</strong><small>Demo event · ${a.level.toUpperCase()}</small></span>
      <time class="alert-time">${a.time.toLocaleTimeString([], {hour: "2-digit", minute: "2-digit", second: "2-digit"})}</time>
    </div>`).join("");
}

function drawChart() {
  const canvas = $("trend-chart");
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, rect.width * dpr);
  canvas.height = Math.max(1, rect.height * dpr);
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  const w = rect.width, h = rect.height;
  const pad = {l: 8, r: 8, t: 12, b: 15};
  const cw = w - pad.l - pad.r, ch = h - pad.t - pad.b;

  ctx.clearRect(0, 0, w, h);
  ctx.font = "9px DM Sans";
  ctx.fillStyle = "#a2aab7";
  ctx.strokeStyle = "#edf0f4";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) {
    const y = pad.t + ch * i / 3;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(w - pad.r, y); ctx.stroke();
  }

  if (state.history.length < 2) return;
  const points = state.history;
  const drawLine = (key, color, min, max) => {
    ctx.beginPath();
    points.forEach((p, i) => {
      const x = pad.l + (i / (points.length - 1)) * cw;
      const normalized = Math.max(0, Math.min(1, (p[key] - min) / (max - min)));
      const y = pad.t + ch - normalized * ch;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke();
  };
  drawLine("temperature", "#e9945e", 15, 75);
  drawLine("smoke", "#7198d3", 0, 1000);
}

$("pause-button").addEventListener("click", () => {
  state.running = !state.running;
  $("pause-button").innerHTML = state.running ? "Ⅱ &nbsp; Pause simulation" : "▶ &nbsp; Resume simulation";
  $("device-status").textContent = state.running ? "Demo mode" : "Simulation paused";
});
$("clear-alerts").addEventListener("click", () => {
  state.alerts = [];
  renderAlerts();
});
window.addEventListener("resize", drawChart);

for (let i = 0; i < 18; i++) {
  const oldTemp = 24 + Math.random() * 2;
  state.history.push({time: new Date(Date.now() - (18 - i) * 2000), temperature: oldTemp, smoke: 100 + Math.random() * 70});
}
render();
setInterval(() => { if (state.running) generateDemoReading(); }, 2000);
