import { createNextWeek, initialState } from "./data/mockData.js";
import { repository } from "./data/repository.js";
import { createStore } from "./store/store.js";
import { renderAthleteWeek } from "./components/athleteWeek.js";
import { renderAthleteLifts } from "./components/athlete/lifts.js";
import { renderAthleteProgress } from "./components/athlete/progress.js";
import { renderBilling } from "./components/billing/billing.js";
import { renderCoachDesk, renderReviewDialog } from "./components/coachDesk.js";
import { renderWeeklyPlanner } from "./components/programs/weeklyPlanner.js";
import { escapeHTML, showToast } from "./components/shared.js";

const app = document.querySelector("#app");
const dialogRoot = document.querySelector("#dialog-root");
let store;
let state;
let role = "coach";
let view = "desk";
let plannerAthleteId;

try {
  store = createStore(repository.load(), repository, initialState);
  state = store.getState();
  plannerAthleteId = state.activeAthleteId;
} catch (error) {
  app.innerHTML = `<main class="fatal-error"><strong>No pudimos abrir Klisanlift.</strong><p>${escapeHTML(error.message)}</p><p>Revisa el almacenamiento local de este sitio antes de continuar.</p></main>`;
  throw error;
}

function getAthlete(id) {
  const athlete = state.athletes.find((item) => item.id === id);
  if (!athlete) throw new Error("No encontramos a este atleta.");
  return athlete;
}

function run(action, message) {
  try {
    action();
    state = store.getState();
    if (message) showToast(message);
    return true;
  } catch (error) {
    showToast(error.message, true);
    return false;
  }
}

function navItem(label, target, icon, active) {
  return `<button class="nav-link ${active ? "is-active" : ""}" data-action="change-view" data-view="${target}" ${active ? 'aria-current="page"' : ""}><span aria-hidden="true">${icon}</span>${label}</button>`;
}

function contentForView(activeAthlete) {
  if (role === "coach") {
    if (view === "planner") return renderWeeklyPlanner(state, getAthlete(plannerAthleteId));
    if (view === "billing") return renderBilling(state);
    return renderCoachDesk(state);
  }
  if (view === "lifts") return renderAthleteLifts(activeAthlete);
  if (view === "progress") return renderAthleteProgress(activeAthlete);
  return renderAthleteWeek(activeAthlete);
}

function render() {
  state = store.getState();
  const activeAthlete = getAthlete(state.activeAthleteId);
  app.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <a class="brand" href="./" aria-label="Klisanlift, inicio"><span class="brand-mark">K</span><span class="brand-word">klisan<span>lift</span><small>COACH THE WEEK</small></span></a>
        <div class="workspace-label">ESPACIO DE TRABAJO <span>⌄</span></div>
        <div class="coach-chip"><span class="coach-avatar">MC</span><div><strong>María Coach</strong><small>COACH INDEPENDIENTE · PANAMÁ</small></div><span class="online-dot"></span></div>
        ${role === "coach" ? `
          <nav class="side-nav" aria-label="Navegación coach">
            <p class="nav-caption">COACH</p>
            ${navItem("Sunday Desk", "desk", "▦", view === "desk")}
            ${navItem("Programador", "planner", "▤", view === "planner")}
            ${navItem("Cobros y planes", "billing", "＄", view === "billing")}
          </nav>` : `
          <nav class="side-nav" aria-label="Navegación atleta">
            <p class="nav-caption">ATLETA</p>
            ${navItem("Mi semana", "week", "▦", view === "week")}
            ${navItem("Mis lifts", "lifts", "↗", view === "lifts")}
            ${navItem("Progreso", "progress", "◷", view === "progress")}
          </nav>`}
        <div class="sidebar-bottom"><span class="help-mark">?</span><span>Un paso a la vez.<small>Hecho para progresar.</small></span>
          <button class="reset-demo" data-action="reset-demo">RESTABLECER DEMO</button><span class="sidebar-version">v0.2</span></div>
      </aside>
      <div class="app-main">
        <header class="topbar"><div class="breadcrumb"><span>ESPACIO PERSONAL</span><b>/</b><strong>${role === "coach" ? "COACH" : `ATLETA · ${escapeHTML(activeAthlete.name.toUpperCase())}`}</strong></div>
          <div class="topbar-right"><button class="reset-top" data-action="reset-demo" title="Restablecer datos de demostración">↺ DEMO</button>
            <label class="language-picker"><span>IDIOMA</span><select aria-label="Idioma de la interfaz"><option value="es">ES</option><option value="en" disabled>EN · PRONTO</option></select></label>
            <span class="local-status"><i></i> GUARDADO LOCALMENTE</span><span class="topbar-avatar">${role === "coach" ? "MC" : escapeHTML(activeAthlete.initials)}</span></div>
        </header>
        <main class="main-content" id="main-content">${contentForView(activeAthlete)}</main>
      </div>
      <div class="role-switch" aria-label="Cambiar vista">
        <button class="${role === "coach" ? "selected" : ""}" data-action="set-role" data-role="coach" aria-pressed="${role === "coach"}">COACH</button>
        <button class="${role === "athlete" ? "selected" : ""}" data-action="set-role" data-role="athlete" aria-pressed="${role === "athlete"}">ATLETA</button>
      </div>
    </div>`;
}

function closeDialog() {
  dialogRoot.innerHTML = "";
}

function savePlannerForm(form, submitter) {
  const athleteId = form.dataset.athlete;
  const athlete = getAthlete(athleteId);
  if (!form.querySelector(".planner-session")) {
    showToast("Agrega al menos una sesión antes de guardar.", true);
    return false;
  }
  const sessions = [...form.querySelectorAll(".planner-session")].map((sessionElement) => {
    const field = (name) => sessionElement.querySelector(`[data-field="${name}"]`).value.trim();
    return {
      id: sessionElement.dataset.sessionId,
      day: field("day"),
      date: field("date"),
      focus: field("focus"),
      log: athlete.week.sessions.find((session) => session.id === sessionElement.dataset.sessionId)?.log
        || { completed: false, difficulty: null, feedback: "", updatedAt: null },
      exercises: [...sessionElement.querySelectorAll(".planner-exercise")].map((exerciseElement) => {
        const exerciseField = (name) => exerciseElement.querySelector(`[data-field="${name}"]`).value.trim();
        const loadValue = exerciseField("loadKg");
        const rpeValue = exerciseField("rpe");
        return {
          id: exerciseElement.dataset.exerciseId,
          name: exerciseField("name"),
          sets: Number(exerciseField("sets")),
          reps: exerciseField("reps"),
          loadKg: loadValue === "" ? null : Number(loadValue),
          rpe: rpeValue === "" ? null : Number(rpeValue),
          cues: exerciseField("cues")
        };
      })
    };
  });
  const week = {
    start: form.elements.start.value,
    title: form.elements.title.value.trim(),
    objective: form.elements.objective.value.trim(),
    sessions
  };
  const publish = submitter?.value === "publish";
  return run(
    () => publish ? store.publishWeek(athleteId, week) : store.saveDraft(athleteId, week),
    publish ? "Semana publicada para tu atleta." : "Borrador guardado."
  );
}

document.addEventListener("click", (event) => {
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const { action, athlete: athleteId, session: sessionId } = control.dataset;

  if (action === "set-role") {
    role = control.dataset.role;
    view = role === "coach" ? "desk" : "week";
    render();
  } else if (action === "change-view") {
    view = control.dataset.view;
    render();
  } else if (action === "open-athlete") {
    if (!run(() => store.setActiveAthlete(athleteId))) return;
    role = "athlete";
    view = "week";
    render();
  } else if (action === "create-week" || action === "edit-week") {
    plannerAthleteId = athleteId;
    const athlete = getAthlete(athleteId);
    if (action === "create-week") {
      if (!run(() => store.saveDraft(athleteId, createNextWeek(athlete)), "Borrador de próxima semana creado.")) return;
    }
    view = "planner";
    render();
  } else if (action === "review-athlete") {
    dialogRoot.innerHTML = renderReviewDialog(getAthlete(athleteId));
  } else if (action === "close-dialog") {
    if (event.target === control || control.classList.contains("dialog-close")) closeDialog();
  } else if (action === "set-difficulty") {
    const session = getAthlete(state.activeAthleteId).week.sessions.find((item) => item.id === sessionId);
    if (!session) return;
    run(() => store.logSessionFeedback(state.activeAthleteId, sessionId, { difficulty: Number(control.dataset.score) }), "Dificultad guardada.");
    render();
  } else if (action === "complete-session") {
    const session = getAthlete(state.activeAthleteId).week.sessions.find((item) => item.id === sessionId);
    if (!session) return;
    const completed = !session.log.completed;
    if (run(() => store.logSessionFeedback(state.activeAthleteId, sessionId, { completed }), completed ? "Sesión marcada como completada." : "Sesión actualizada.")) render();
  } else if (action === "add-exercise") {
    const session = control.closest(".planner-session");
    const template = document.querySelector("#exercise-template");
    const exercise = template.content.firstElementChild.cloneNode(true);
    exercise.dataset.exerciseId = `exercise-${Date.now()}`;
    session.querySelector(".planner-exercises").append(exercise);
  } else if (action === "remove-exercise") {
    control.closest(".planner-exercise").remove();
  } else if (action === "add-session") {
    const form = control.closest("form");
    const session = document.querySelector("#session-template").content.firstElementChild.cloneNode(true);
    session.dataset.sessionId = `session-${Date.now()}`;
    session.querySelector('[data-field="date"]').value = form.elements.start.value;
    form.querySelector(".planner-session-list").append(session);
  } else if (action === "remove-session") {
    const session = control.closest(".planner-session");
    if (session.parentElement.querySelectorAll(".planner-session").length < 2) {
      showToast("La semana debe conservar al menos una sesión.", true);
    } else {
      session.remove();
    }
  } else if (action === "apply-template") {
    const form = control.closest("form");
    const template = state.programTemplates.find((item) => item.id === form.querySelector("#planner-template").value);
    if (!template) {
      showToast("No encontramos esta plantilla.", true);
      return;
    }
    const weekStart = form.elements.start.value;
    const templateStart = new Date(`${template.weeklyPlan.start}T12:00:00`);
    const targetStart = new Date(`${weekStart}T12:00:00`);
    const templateWeek = JSON.parse(JSON.stringify(template.weeklyPlan));
    templateWeek.start = weekStart;
    templateWeek.title = template.weeklyPlan.title;
    templateWeek.sessions = templateWeek.sessions.map((session, index) => {
      const sessionDate = new Date(`${session.date}T12:00:00`);
      sessionDate.setDate(sessionDate.getDate() + Math.round((targetStart - templateStart) / 86400000));
      session.date = sessionDate.toISOString().slice(0, 10);
      session.id = `session-${index + 1}`;
      session.log = { completed: false, difficulty: null, feedback: "", updatedAt: null };
      return session;
    });
    const athleteId = form.dataset.athlete;
    if (run(() => store.saveDraft(athleteId, templateWeek), `Plantilla "${template.name}" aplicada como borrador.`)) render();
  } else if (action === "remind-billing") {
    if (run(() => store.updateBilling(control.dataset.billing, { reminderSent: true }), "Recordatorio marcado como enviado. Envíalo por tu canal habitual.")) render();
  } else if (action === "mark-paid") {
    if (run(() => store.updateBilling(control.dataset.billing, { status: "paid" }), "Pago registrado manualmente.")) render();
  } else if (action === "select-tier") {
    if (run(() => store.selectTier(control.dataset.tier), "Plan demo actualizado; no se procesó ningún pago.")) render();
  } else if (action === "reset-demo") {
    if (window.confirm("¿Restablecer todos los cambios locales a los datos demo?")) {
      if (run(() => store.resetDemo(), "Datos demo restablecidos.")) {
        role = "coach";
        view = "desk";
        plannerAthleteId = state.activeAthleteId;
        render();
      }
    }
  }
});

document.addEventListener("change", (event) => {
  if (event.target.matches("[data-action='select-planner-athlete']")) {
    plannerAthleteId = event.target.value;
    if (run(() => store.setActiveAthlete(plannerAthleteId))) render();
  } else if (event.target.matches(".planner-form [name='start']")) {
    const form = event.target.form;
    const previousStart = new Date(`${form.dataset.weekStart}T12:00:00`);
    const selectedStart = new Date(`${event.target.value}T12:00:00`);
    const offset = Math.round((selectedStart - previousStart) / 86400000);
    form.querySelectorAll(".planner-session [data-field='date']").forEach((dateField) => {
      const date = new Date(`${dateField.value}T12:00:00`);
      date.setDate(date.getDate() + offset);
      dateField.value = date.toISOString().slice(0, 10);
    });
    form.dataset.weekStart = event.target.value;
  }
});

document.addEventListener("input", (event) => {
  if (event.target.matches(".planner-exercise [data-field='name']")) {
    const heading = event.target.closest(".planner-exercise").querySelector(".planner-exercise-heading strong");
    heading.textContent = event.target.value || "Nuevo movimiento";
  }
});

document.addEventListener("focusout", (event) => {
  const sessionId = event.target.dataset.feedback;
  if (!sessionId) return;
  const feedback = event.target.value.trim();
  const session = getAthlete(state.activeAthleteId).week.sessions.find((item) => item.id === sessionId);
  if (session && session.log.feedback !== feedback) {
    run(() => store.logSessionFeedback(state.activeAthleteId, sessionId, { feedback }), "Feedback guardado.");
  }
});

document.addEventListener("submit", (event) => {
  const plannerForm = event.target.closest('[data-form="weekly-planner"]');
  if (plannerForm) {
    event.preventDefault();
    if (savePlannerForm(plannerForm, event.submitter)) render();
    return;
  }
  const progressForm = event.target.closest('[data-form="progress"]');
  if (progressForm) {
    event.preventDefault();
    const nutritionLink = progressForm.elements.nutritionLink.value.trim();
    if (nutritionLink && !/^https?:\/\//i.test(nutritionLink)) {
      showToast("El enlace debe comenzar con http:// o https://.", true);
      return;
    }
    const patch = {
      progressNote: progressForm.elements.progressNote.value.trim(),
      nutritionLink
    };
    if (run(() => store.saveProgress(progressForm.dataset.athlete, patch), "Notas de progreso guardadas.")) render();
    return;
  }
  const photoForm = event.target.closest('[data-form="progress-photo"]');
  if (photoForm) {
    event.preventDefault();
    const entry = {
      id: `photo-${Date.now()}`,
      label: photoForm.elements.label.value.trim(),
      date: photoForm.elements.date.value
    };
    if (run(() => store.addProgressPhoto(photoForm.dataset.athlete, entry), "Registro privado añadido.")) render();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeDialog();
});

render();
