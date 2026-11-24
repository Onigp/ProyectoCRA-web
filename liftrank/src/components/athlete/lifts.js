import { estimateE1RM, indicativeTrainingRanges, weeklyVolume } from "../../utils/strengthMetrics.js";
import { escapeHTML, formatDate } from "../shared.js";

export function renderAthleteLifts(athlete) {
  const records = [...athlete.liftRecords].sort((a, b) => b.date.localeCompare(a.date));
  const movements = [...new Set(records.map((record) => record.movement))];
  const latest = movements.map((movement) => {
    const history = records.filter((record) => record.movement === movement).reverse();
    return { movement, history, record: history[history.length - 1] };
  });
  const e1rms = latest.map(({ movement, record }) => ({
    movement, value: estimateE1RM(record.weightKg, record.reps)
  }));
  const strongest = e1rms.find((item) => item.movement === "Back squat") || e1rms[0];
  const ranges = indicativeTrainingRanges(strongest?.value);
  const volume = weeklyVolume(athlete.week.sessions);
  return `<section class="page-heading"><div><p class="eyebrow">ATLETA <span> / MIS LIFTS</span></p>
    <h1>El progreso<br><span>se construye.</span></h1><p class="heading-copy">Historial de movimientos clave y estimaciones para orientar el entrenamiento.</p></div></section>
    <section class="lift-summary">
      <article class="stat-card"><span class="stat-label">VOLUMEN PROGRAMADO</span><strong>${Math.round(volume).toLocaleString("es-PA")}<span> kg</span></strong><small>carga × reps × sets esta semana</small></article>
      ${e1rms.slice(0, 3).map((item) => `<article class="stat-card"><span class="stat-label">e1RM · ${escapeHTML(item.movement.toUpperCase())}</span><strong>${item.value ?? "—"}<span> kg</span></strong><small>estimación Epley reciente</small></article>`).join("")}
    </section>
    <section class="lift-panel"><header class="panel-heading"><div><p class="eyebrow">TENDENCIA DE ENTRENAMIENTO</p><h2>Historial de levantamientos</h2></div><span class="demo-label">e1RM ESTIMADO</span></header>
      ${latest.map(({ movement, history }) => `<article class="lift-history"><div><h3>${escapeHTML(movement)}</h3><span>${history.length} registros</span></div>
        <div class="lift-trend" role="img" aria-label="Tendencia estimada de ${escapeHTML(movement)}">${history.map((record) => {
          const value = estimateE1RM(record.weightKg, record.reps);
          const max = Math.max(...history.map((row) => estimateE1RM(row.weightKg, row.reps)));
          return `<div class="trend-point"><span class="trend-bar" style="height:${Math.max(28, (value / max) * 100)}%"></span><strong>${value} kg</strong><small>${formatDate(record.date, { day: "numeric", month: "short" })}</small></div>`;
        }).join("")}</div></article>`).join("")}
    </section>
    <section class="range-note"><div><p class="eyebrow">REFERENCIA ORIENTATIVA · ${escapeHTML(strongest?.movement || "LEVANTAMIENTO")}</p>
      <h2>Rangos de carga estimados</h2><p>Calculados como porcentaje de un e1RM estimado para conversar con tu coach, no como prescripción automática.</p></div>
      <div class="range-values">${ranges.map((range) => `<div><span>${escapeHTML(range.label)}</span><strong>${range.min}–${range.max} kg</strong></div>`).join("")}</div>
    </section>
    <p class="disclaimer">Las estimaciones pueden diferir de tu capacidad real. No son evaluación médica ni ranking oficial; valida cargas y progresiones con tu coach.</p>`;
}
