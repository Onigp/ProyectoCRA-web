import { escapeHTML, formatDate } from "../shared.js";

export function renderAthleteProgress(athlete) {
  const photos = athlete.progressPhotos || [];
  return `<section class="page-heading"><div><p class="eyebrow">ATLETA <span> / PROGRESO PRIVADO</span></p>
    <h1>Tu proceso,<br><span>a tu ritmo.</span></h1>
    <p class="heading-copy">Notas y referencias privadas para dar contexto a tu semana.</p></div></section>
    <section class="progress-grid">
      <form class="progress-form" data-form="progress" data-athlete="${escapeHTML(athlete.id)}">
        <p class="eyebrow">SOLO PARA TI Y TU COACH</p><h2>Notas de progreso</h2>
        <label>¿Qué quieres recordar?<textarea name="progressNote" rows="6" maxlength="1000" placeholder="Energía, descanso, contexto de la semana...">${escapeHTML(athlete.progressNote || "")}</textarea></label>
        <label>Enlace privado a plan nutricional (PDF)<input name="nutritionLink" type="url" maxlength="400" value="${escapeHTML(athlete.nutritionLink || "")}" placeholder="https://..."></label>
        ${athlete.nutritionLink && /^https?:\/\//i.test(athlete.nutritionLink) ? `<a class="resource-link" href="${escapeHTML(athlete.nutritionLink)}" target="_blank" rel="noopener noreferrer">Abrir recurso guardado ↗</a>` : ""}
        <button class="button button-dark" type="submit">GUARDAR NOTAS</button>
        <small>Los enlaces se guardan localmente en este dispositivo.</small>
      </form>
      <section class="photo-log"><p class="eyebrow">REGISTRO PERSONAL · PRIVADO</p><h2>Fotos de progreso</h2>
        <p class="dialog-intro">Klisanlift no sube imágenes a un servidor. Puedes registrar aquí una referencia privada almacenada en tu dispositivo.</p>
        <form class="photo-form" data-form="progress-photo" data-athlete="${escapeHTML(athlete.id)}">
          <label>Etiqueta<input name="label" maxlength="60" required placeholder="Ej. Registro quincenal"></label>
          <label>Fecha<input name="date" type="date" required value="${new Date().toISOString().slice(0, 10)}"></label>
          <button class="button button-lime" type="submit">AÑADIR REGISTRO</button>
        </form>
        <ul class="photo-list">${photos.length ? photos.map((photo) => `<li><span><strong>${escapeHTML(photo.label)}</strong><small>${formatDate(photo.date, { day: "numeric", month: "long", year: "numeric" })}</small></span><span class="badge badge-published">PRIVADO</span></li>`).join("") : "<li>Aún no hay registros.</li>"}</ul>
      </section>
    </section>
    <p class="disclaimer">Este espacio es informativo y no sustituye orientación médica o nutricional profesional.</p>`;
}
