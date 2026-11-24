function mondayOfThisWeek() {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T12:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function exercise(id, name, sets, reps, loadKg, rpe, cues) {
  return { id, name, sets, reps, loadKg, rpe, cues };
}

function sessionsForWeek(weekStart, completedIndexes = []) {
  const rows = [
    { day: "Lunes", offset: 0, focus: "Sentadilla + fuerza", exercises: [
      exercise("squat", "Back squat", 4, "5", 72.5, 7, "Brace antes de bajar; rodillas siguen la línea de los pies."),
      exercise("split-squat", "Bulgarian split squat", 3, "8 por lado", 14, 8, "Controla la excéntrica; torso ligeramente inclinado.")
    ] },
    { day: "Miércoles", offset: 2, focus: "Bisagra + cadena posterior", exercises: [
      exercise("rdl", "Romanian deadlift", 4, "8", 55, 7, "Cadera atrás y barra cerca de las piernas."),
      exercise("hip-thrust", "Hip thrust", 3, "10", 60, 8, "Pausa arriba sin arquear la espalda.")
    ] },
    { day: "Viernes", offset: 4, focus: "Empuje + tren superior", exercises: [
      exercise("bench", "Bench press", 4, "6", 35, 7, "Escápulas firmes y pies apoyados."),
      exercise("row", "Remo con mancuerna", 3, "10 por lado", 16, 8, "Lleva el codo hacia la cadera.")
    ] },
    { day: "Sábado", offset: 5, focus: "Técnica + movilidad", exercises: [
      exercise("goblet", "Goblet squat", 3, "10", 16, 6, "Repeticiones parejas; sin prisa."),
      exercise("dead-bug", "Dead bug", 3, "8 por lado", null, 6, "Mantén la zona lumbar estable.")
    ] }
  ];

  return rows.map((row, index) => {
    const completed = completedIndexes.includes(index);
    return {
      id: `session-${index + 1}`,
      day: row.day,
      date: addDays(weekStart, row.offset),
      focus: row.focus,
      exercises: row.exercises,
      log: {
        completed,
        difficulty: completed ? (index === 0 ? 3 : 4) : null,
        feedback: completed && index === 1 ? "Me sentí estable; la última serie costó." : "",
        updatedAt: completed ? new Date().toISOString() : null
      }
    };
  });
}

const weekStart = mondayOfThisWeek();
const baseSessions = sessionsForWeek(weekStart);

/** @type {import("../types/models").LiftrankState} */
export const initialState = {
  activeAthleteId: "athlete-ana",
  selectedTierId: "trainer-pro",
  language: "es",
  athletes: [
    {
      id: "athlete-ana", name: "Ana Morales", initials: "AM", city: "Ciudad de Panamá",
      focus: "Fuerza base · Intermedio", weekStatus: "published", nextWeekNeeded: false,
      week: { start: weekStart, title: "Fuerza base · Semana 08", objective: "Consolidar técnica y terminar cada serie con 1–2 repeticiones en reserva.", sessions: sessionsForWeek(weekStart, [0, 1]) },
      liftRecords: [
        { id: "ana-squat-1", movement: "Back squat", date: addDays(weekStart, -28), weightKg: 70, reps: 5 },
        { id: "ana-squat-2", movement: "Back squat", date: addDays(weekStart, -14), weightKg: 72.5, reps: 5 },
        { id: "ana-squat-3", movement: "Back squat", date: addDays(weekStart, -2), weightKg: 75, reps: 4 },
        { id: "ana-bench-1", movement: "Bench press", date: addDays(weekStart, -21), weightKg: 32.5, reps: 6 },
        { id: "ana-bench-2", movement: "Bench press", date: addDays(weekStart, -7), weightKg: 35, reps: 5 },
        { id: "ana-dead-1", movement: "Deadlift", date: addDays(weekStart, -14), weightKg: 90, reps: 4 },
        { id: "ana-dead-2", movement: "Deadlift", date: addDays(weekStart, -1), weightKg: 92.5, reps: 4 }
      ],
      progressNote: "Buena energía en las sesiones de mitad de semana. Seguir priorizando descanso.",
      nutritionLink: "",
      progressPhotos: [{ id: "ana-photo-1", date: addDays(weekStart, -14), label: "Registro quincenal · privado" }]
    },
    {
      id: "athlete-jose", name: "José Ruiz", initials: "JR", city: "San Francisco",
      focus: "Fuerza general · Intermedio", weekStatus: "published", nextWeekNeeded: true,
      week: { start: weekStart, title: "Construcción de fuerza", objective: "Mantener una ejecución sólida sin perseguir repeticiones al límite.", sessions: sessionsForWeek(weekStart, [0, 1, 2]) },
      liftRecords: [
        { id: "jose-squat-1", movement: "Back squat", date: addDays(weekStart, -14), weightKg: 100, reps: 5 },
        { id: "jose-squat-2", movement: "Back squat", date: addDays(weekStart, -3), weightKg: 102.5, reps: 4 },
        { id: "jose-dead-1", movement: "Deadlift", date: addDays(weekStart, -10), weightKg: 140, reps: 3 }
      ],
      progressNote: "Aumentar carga solo si la técnica se mantiene estable.",
      nutritionLink: "",
      progressPhotos: []
    },
    {
      id: "athlete-maria", name: "María Castillo", initials: "MC", city: "Panamá Oeste",
      focus: "Regreso al entrenamiento · Inicial", weekStatus: "draft", nextWeekNeeded: false,
      week: { start: weekStart, title: "Regreso progresivo", objective: "Priorizar confianza, control y movimientos cómodos.", sessions: sessionsForWeek(weekStart) },
      liftRecords: [
        { id: "maria-squat-1", movement: "Goblet squat", date: addDays(weekStart, -14), weightKg: 12, reps: 8 },
        { id: "maria-squat-2", movement: "Goblet squat", date: addDays(weekStart, -3), weightKg: 14, reps: 8 }
      ],
      progressNote: "",
      nutritionLink: "",
      progressPhotos: []
    },
    {
      id: "athlete-daniel", name: "Daniel Gómez", initials: "DG", city: "David, Chiriquí",
      focus: "Powerlifting · Avanzado", weekStatus: "published", nextWeekNeeded: false,
      week: { start: weekStart, title: "Acumulación · Semana 04", objective: "Volumen controlado antes de intensificar.", sessions: sessionsForWeek(weekStart, [0, 1, 2, 3]) },
      liftRecords: [
        { id: "daniel-squat-1", movement: "Back squat", date: addDays(weekStart, -21), weightKg: 160, reps: 4 },
        { id: "daniel-squat-2", movement: "Back squat", date: addDays(weekStart, -7), weightKg: 165, reps: 3 },
        { id: "daniel-bench-1", movement: "Bench press", date: addDays(weekStart, -9), weightKg: 105, reps: 4 },
        { id: "daniel-dead-1", movement: "Deadlift", date: addDays(weekStart, -5), weightKg: 205, reps: 3 }
      ],
      progressNote: "Semana de acumulación. Revisar velocidad de barra antes de progresar.",
      nutritionLink: "",
      progressPhotos: []
    }
  ],
  billingItems: [
    { id: "bill-ana", athleteId: "athlete-ana", athleteName: "Ana Morales", month: "Noviembre 2026", amount: 45, status: "paid", reminderSent: false },
    { id: "bill-jose", athleteId: "athlete-jose", athleteName: "José Ruiz", month: "Noviembre 2026", amount: 45, status: "pending", reminderSent: false },
    { id: "bill-maria", athleteId: "athlete-maria", athleteName: "María Castillo", month: "Noviembre 2026", amount: 35, status: "pending", reminderSent: true },
    { id: "bill-daniel", athleteId: "athlete-daniel", athleteName: "Daniel Gómez", month: "Noviembre 2026", amount: 55, status: "paid", reminderSent: false }
  ],
  pricingTiers: [
    { id: "starter", name: "Starter", price: 0, athleteLimit: 3, description: "Para empezar a organizar tu coaching.", features: ["Hasta 3 atletas", "Planificación semanal", "Feedback por sesión"] },
    { id: "trainer-pro", name: "Trainer Pro", price: 9.99, athleteLimit: 15, description: "Para coaches independientes en crecimiento.", features: ["Hasta 15 atletas", "Todo lo de Starter", "Historial de lifts y cobros"] },
    { id: "trainer-studio", name: "Trainer Studio", price: 19.99, athleteLimit: 50, description: "Para equipos y estudios pequeños.", features: ["Hasta 50 atletas", "Todo lo de Pro", "Espacio para plantillas"] }
  ],
  programTemplates: [
    { id: "base-4", name: "Fuerza base · 4 semanas", durationWeeks: 4, description: "Tres días principales y un día opcional de técnica.", weeklyPlan: { start: weekStart, title: "Fuerza base · Semana 01", objective: "Consolidar técnica con 1–2 repeticiones en reserva.", sessions: baseSessions } },
    { id: "power-6", name: "Powerbuilding · 6 semanas", durationWeeks: 6, description: "Fuerza en básicos y accesorios con volumen moderado.", weeklyPlan: { start: weekStart, title: "Powerbuilding · Semana 01", objective: "Combinar trabajo de fuerza y accesorios con cargas sostenibles.", sessions: baseSessions.slice(0, 3) } }
  ]
};

/** @param {import("../types/models").Athlete} athlete */
export function createNextWeek(athlete) {
  const nextStart = addDays(athlete.week.start, 7);
  return {
    start: nextStart,
    title: athlete.week.title,
    objective: athlete.week.objective,
    sessions: sessionsForWeek(nextStart)
  };
}
