import { getCompletion } from "../domain/roster.js";
import { escapeHTML, formatDate, weekRange } from "./shared.js";

function sessionCard(session, index) {
  return `
    <article class="session-card ${session.log.completed ? "session-complete" : ""}" id="${escapeHTML(session.id)}">
      <header class="session-head">
        <div class="session-day"><span class="session-number">${String(index + 1).padStart(2, "0")}</span><div><h3>${escapeHTML(session.day)}</h3><span>${formatDate(session.date, { day: "numeric", month: "long" })} · ${escapeHTML(session.focus)}</span></div></div>
        <span class="session-status">${session.log.completed ? "LISTO" : index === 0 ? "SIGUE" : "PENDIENTE"}</span>
      </header>
      <div class="exercise-list">${session.exercises.map((exercise, exerciseIndex) => `
        <div class="exercise-row">
          <span class="exercise-number">${String(exerciseIndex + 1).padStart(2, "0")}</span>
        <div class="exercise-name"><strong>${escapeHTML(exercise.name)}</strong><small>${escapeHTML(exercise.cues)}</small></div>
        <span class="exercise-prescription">${exercise.sets} × ${escapeHTML(exercise.reps)}<small>${exercise.loadKg === null ? "Peso corporal" : `${exercise.loadKg} kg`}</small></span>
        <span class="exercise-rpe">${exercise.rpe === null ? "RPE —" : `RPE ${exercise.rpe}`}</span>
        </div>`).join("")}</div>
      <div class="session-feedback">
        <div class="difficulty-control">
          <span>¿QUÉ TAN DIFÍCIL SE SINTIÓ?</span>
          <div class="difficulty-options" role="group" aria-label="Dificultad del 1 al 5">
            ${[1, 2, 3, 4, 5].map((score) => `<button type="button" class="difficulty-option ${session.log.difficulty === score ? "is-selected" : ""}" data-action="set-difficulty" data-session="${session.id}" data-score="${score}" aria-pressed="${session.log.difficulty === score}">${score}</button>`).join("")}
          </div>
          <small>1 · Muy fácil <span>5 · Muy difícil</span></small>
        </div>
        <label class="feedback-field">NOTA PARA TU COACH<textarea data-feedback="${session.id}" rows="2" maxlength="240" placeholder="¿Cómo te sentiste? ¿Algo que debamos ajustar?">${escapeHTML(session.log.feedback)}</textarea></label>
      </div>
      <footer class="session-footer">
        <span>${session.log.completed ? "Sesión registrada" : "Al terminar, marca tu sesión"}</span>
        <button class="button ${session.log.completed ? "button-complete" : "button-dark"}" data-action="complete-session" data-session="${session.id}">${session.log.completed ? "✓ COMPLETADO" : "MARCAR COMO LISTO"}</button>
      </footer>
    </article>`;
}

export function renderAthleteWeek(athlete) {
  const { completed, total } = getCompletion(athlete);
  const progress = total ? Math.round((completed / total) * 100) : 0;
  return `
    <section class="athlete-welcome">
      <div><p class="eyebrow">MI SEMANA <span> / ${escapeHTML(weekRange(athlete.week.start).toUpperCase())}</span></p><h1>Vamos, ${escapeHTML(athlete.name.split(" ")[0])}<span class="welcome-period">.</span></h1><p>${escapeHTML(athlete.week.objective)}</p></div>
      <span class="welcome-stamp" aria-hidden="true">LR<br><small>01 / 07</small></span>
    </section>
    <section class="athlete-progress" aria-label="Progreso semanal">
      <div><span>TU SEMANA EN MARCHA</span><strong>${completed} <small>de ${total} días completados</small></strong></div>
      <div class="progress-track" role="progressbar" aria-label="Días completados" aria-valuenow="${completed}" aria-valuemin="0" aria-valuemax="${total}"><span style="width:${progress}%"></span></div>
      <span class="progress-percent">${progress}%</span>
    </section>
    <section class="week-plan" aria-labelledby="week-plan-title">
      <header class="week-plan-heading"><div><p class="eyebrow">EL PLAN</p><h2 id="week-plan-title">${escapeHTML(athlete.week.title)}</h2></div><span>${total} SESIONES</span></header>
      <div class="session-stack">${athlete.week.sessions.map(sessionCard).join("")}</div>
    </section>
    <footer class="athlete-note"><span class="note-icon">i</span><p>Tu feedback solo lo ve tu coach. Si un movimiento causa dolor, detente y avísale antes de continuar.</p></footer>`;
}
