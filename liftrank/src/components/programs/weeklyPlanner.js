import { escapeHTML, formatDate, weekRange } from "../shared.js";

function renderExercise(exercise) {
  return `<div class="planner-exercise" data-exercise-id="${escapeHTML(exercise.id)}">
    <div class="planner-exercise-heading"><strong>${escapeHTML(exercise.name || "Nuevo movimiento")}</strong><button class="text-button" type="button" data-action="remove-exercise">Quitar</button></div>
    <div class="planner-fields">
      <label>Movimiento<input data-field="name" maxlength="60" required value="${escapeHTML(exercise.name)}"></label>
      <label>Sets<input data-field="sets" type="number" min="1" max="20" required value="${exercise.sets}"></label>
      <label>Reps<input data-field="reps" maxlength="20" required value="${escapeHTML(exercise.reps)}"></label>
      <label>Carga · kg<input data-field="loadKg" type="number" min="0" step="0.5" value="${exercise.loadKg ?? ""}" placeholder="Peso corporal"></label>
      <label>RPE<input data-field="rpe" type="number" min="1" max="10" step="0.5" value="${exercise.rpe ?? ""}" placeholder="Opcional"></label>
      <label class="planner-cues">Cues técnicos<input data-field="cues" maxlength="140" value="${escapeHTML(exercise.cues)}" placeholder="Brace antes de bajar"></label>
    </div>
  </div>`;
}

function renderSession(session, index) {
  return `<section class="planner-session" data-session-id="${escapeHTML(session.id)}">
    <header class="planner-session-heading"><span class="session-number">${String(index + 1).padStart(2, "0")}</span>
      <label>Día<input data-field="day" maxlength="20" required value="${escapeHTML(session.day)}"></label>
      <label>Fecha<input data-field="date" type="date" required value="${escapeHTML(session.date)}"></label>
      <label class="planner-focus">Enfoque<input data-field="focus" maxlength="60" required value="${escapeHTML(session.focus)}"></label>
      <button class="text-button remove-session" type="button" data-action="remove-session">Quitar sesión</button>
    </header>
    <div class="planner-exercises">${session.exercises.map(renderExercise).join("")}</div>
    <button class="text-button add-exercise" type="button" data-action="add-exercise">＋ Añadir ejercicio</button>
  </section>`;
}

export function renderWeeklyPlanner(state, athlete) {
  const start = athlete.week.start;
  return `<section class="page-heading">
    <div><p class="eyebrow">PROGRAMADOR SEMANAL <span> / ${escapeHTML(weekRange(start).toUpperCase())}</span></p>
      <h1>Diseña la<br><span>próxima semana.</span></h1>
      <p class="heading-copy">Una semana clara, con intención y lista para entrenar.</p></div>
    <button class="button button-quiet" data-action="change-view" data-view="desk">VOLVER AL ROSTER</button>
  </section>
  <form class="planner-form" data-form="weekly-planner" data-athlete="${escapeHTML(athlete.id)}" data-week-start="${escapeHTML(start)}">
    <section class="planner-basics">
      <div class="planner-athlete-select"><label for="planner-athlete">ATLETA</label>
        <select id="planner-athlete" data-action="select-planner-athlete">${state.athletes.map((item) => `<option value="${escapeHTML(item.id)}" ${item.id === athlete.id ? "selected" : ""}>${escapeHTML(item.name)}</option>`).join("")}</select></div>
        <div class="planner-athlete-select"><label for="planner-template">PLANTILLA MULTI-WEEK</label>
          <select id="planner-template">${state.programTemplates.map((template) => `<option value="${escapeHTML(template.id)}">${escapeHTML(template.name)}</option>`).join("")}</select>
          <button class="text-button" type="button" data-action="apply-template">Aplicar estructura</button></div>
      <label>TÍTULO DE LA SEMANA<input name="title" maxlength="70" required value="${escapeHTML(athlete.week.title)}"></label>
      <label>INICIO DE SEMANA<input name="start" type="date" required value="${escapeHTML(start)}"></label>
      <label class="planner-objective">OBJETIVO SEMANAL<textarea name="objective" rows="2" maxlength="180" required>${escapeHTML(athlete.week.objective)}</textarea></label>
      <p class="planner-week-note">Semana actual: ${escapeHTML(weekRange(start))}</p>
    </section>
    <div class="planner-session-list">${athlete.week.sessions.map(renderSession).join("")}</div>
    <template id="exercise-template">${renderExercise({ id: "new-exercise", name: "", sets: 3, reps: "8", loadKg: null, rpe: null, cues: "" })}</template>
    <template id="session-template">${renderSession({ id: "new-session", day: "Nuevo día", date: start, focus: "Enfoque", exercises: [] }, 1)}</template>
    <button class="text-button add-session" type="button" data-action="add-session">＋ Añadir sesión</button>
    <footer class="planner-actions"><span>Los cambios se guardan en este dispositivo.</span>
      <div><button class="button button-quiet" type="submit" name="weekAction" value="draft">GUARDAR BORRADOR</button>
      <button class="button button-lime" type="submit" name="weekAction" value="publish">PUBLICAR SEMANA</button></div>
    </footer>
  </form>`;
}

