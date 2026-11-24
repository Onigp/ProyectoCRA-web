import { getCompletion, getFeedbackCount, getRosterStatus } from "../domain/roster.js";
import { escapeHTML, formatDate, weekRange } from "./shared.js";

function statusBadge(status) {
  const labels = {
    published: ["SEMANA PUBLICADA", "badge-published"],
    draft: ["BORRADOR", "badge-draft"],
    "needs-next": ["NECESITA PRÓXIMA SEMANA", "badge-alert"]
  };
  const [label, className] = labels[status];
  return `<span class="badge ${className}"><span class="badge-dot"></span>${label}</span>`;
}

function rosterRow(athlete) {
  const status = getRosterStatus(athlete);
  const { completed, total } = getCompletion(athlete);
  const primaryAction = status === "needs-next"
    ? `<button class="button button-dark" data-action="create-week" data-athlete="${athlete.id}">CREAR</button>`
    : status === "draft"
      ? `<button class="button button-dark" data-action="edit-week" data-athlete="${athlete.id}">EDITAR</button>`
      : `<button class="button button-dark" data-action="review-athlete" data-athlete="${athlete.id}">REVISAR</button>`;
  const feedbackCount = athlete.week.sessions.filter((session) => session.log.feedback.trim()).length;

  return `
    <article class="roster-row">
      <div class="athlete-cell">
        <span class="avatar">${escapeHTML(athlete.initials)}</span>
        <div><strong>${escapeHTML(athlete.name)}</strong><small>${escapeHTML(athlete.focus)}</small></div>
      </div>
      <div class="roster-status">${statusBadge(status)}<small>${completed}/${total} COMPLETADO · ${feedbackCount} FEEDBACK</small></div>
      <div class="roster-week"><strong>${escapeHTML(athlete.week.title)}</strong><small>${formatDate(athlete.week.start, { day: "numeric", month: "short" })} · ${escapeHTML(athlete.city)}</small></div>
      <div class="roster-actions">${primaryAction}<button class="button button-quiet" data-action="open-athlete" data-athlete="${athlete.id}">ABRIR <span aria-hidden="true">↗</span></button></div>
    </article>`;
}

export function renderCoachDesk(state) {
  const published = state.athletes.filter((athlete) => athlete.weekStatus === "published").length;
  const nextWeek = state.athletes.filter((athlete) => getRosterStatus(athlete) === "needs-next").length;

  return `
    <section class="page-heading">
      <div>
        <p class="eyebrow">SUNDAY DESK <span> / </span> SEMANA DEL ${escapeHTML(weekRange(state.athletes[0].week.start).toUpperCase())}</p>
        <h1>Tu semana,<br><span>en perspectiva.</span></h1>
        <p class="heading-copy">Planifica con intención. Revisa lo que pasó. Ajusta lo que sigue.</p>
      </div>
      <button class="button button-lime" data-action="create-week" data-athlete="${state.athletes.find((athlete) => getRosterStatus(athlete) === "needs-next")?.id || state.athletes[0].id}">
        <span aria-hidden="true">＋</span> NUEVA SEMANA
      </button>
    </section>

    <section class="stat-grid" aria-label="Resumen de la semana">
      <article class="stat-card stat-next"><span class="stat-label">PRÓXIMA ACCIÓN</span><strong>${nextWeek} <span>atleta${nextWeek === 1 ? "" : "s"}</span></strong><small>${nextWeek === 1 ? "necesita" : "necesitan"} próxima semana</small><span class="stat-mark" aria-hidden="true">↗</span></article>
      <article class="stat-card"><span class="stat-label">ATLETAS ACTIVOS</span><strong>${state.athletes.length}</strong><small>en tu roster</small><span class="stat-mark" aria-hidden="true">◉</span></article>
      <article class="stat-card"><span class="stat-label">SEMANAS PUBLICADAS</span><strong>${published}<span>/${state.athletes.length}</span></strong><small>listas para entrenar</small><span class="stat-mark" aria-hidden="true">▤</span></article>
      <article class="stat-card"><span class="stat-label">RESPUESTAS RECIBIDAS</span><strong>${getFeedbackCount(state.athletes)}</strong><small>notas de tus atletas</small><span class="stat-mark" aria-hidden="true">↙</span></article>
    </section>

    <section class="roster-panel" aria-labelledby="roster-title">
      <header class="panel-heading">
        <div><p class="eyebrow">TU EQUIPO</p><h2 id="roster-title">Roster semanal <span>${String(state.athletes.length).padStart(2, "0")}</span></h2></div>
        <div class="panel-key"><span class="key-dot key-green"></span>En curso <span class="key-dot key-orange"></span>Requiere acción</div>
      </header>
      <div class="roster-table">
        <div class="roster-columns"><span>ATLETA</span><span>ESTADO / ADHERENCIA</span><span>SEMANA ACTUAL</span><span>ACCIONES</span></div>
        ${state.athletes.map(rosterRow).join("")}
      </div>
    </section>
    <footer class="desk-footer"><span>BUEN COACHING, SEMANA A SEMANA.</span><span>DATOS GUARDADOS EN ESTE DISPOSITIVO <i></i></span></footer>`;
}

export function renderReviewDialog(athlete) {
  return `
    <div class="dialog-backdrop" data-action="close-dialog">
      <section class="dialog-card review-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <button class="dialog-close" data-action="close-dialog" aria-label="Cerrar">×</button>
        <p class="eyebrow">REVISIÓN SEMANAL · ${escapeHTML(athlete.name.toUpperCase())}</p>
        <h2 id="dialog-title">${escapeHTML(athlete.week.title)}</h2>
        <p class="dialog-intro">${escapeHTML(athlete.week.objective)}</p>
        <div class="review-list">${athlete.week.sessions.map((session) => `
          <article class="review-item">
            <div><strong>${escapeHTML(session.day)}</strong><small>${escapeHTML(session.focus)}</small></div>
              <span class="review-state ${session.log.completed ? "is-done" : ""}">${session.log.completed ? "COMPLETADO" : "PENDIENTE"}</span>
              ${session.log.completed ? `<p>${session.log.difficulty ? `Dificultad: ${session.log.difficulty}/5` : ""}${session.log.feedback ? ` · “${escapeHTML(session.log.feedback)}”` : ""}</p>` : "" }
          </article>`).join("")}
        </div>
      </section>
    </div>`;
}

