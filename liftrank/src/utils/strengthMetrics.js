/**
 * Estimación Epley de 1RM; es una referencia de entrenamiento, no un PR oficial.
 */
export function estimateE1RM(weightKg, reps) {
  if (!Number.isFinite(weightKg) || weightKg <= 0 || !Number.isInteger(reps) || reps < 1) return null;
  return Math.round(weightKg * (1 + reps / 30));
}

export function weeklyVolume(sessions) {
  return sessions.reduce((volume, session) => volume + session.exercises.reduce((sum, exercise) => {
    if (!Number.isFinite(exercise.loadKg) || exercise.loadKg <= 0) return sum;
    const reps = Number.parseInt(exercise.reps, 10);
    return sum + (Number.isFinite(reps) ? exercise.sets * reps * exercise.loadKg : 0);
  }, 0), 0);
}

export function indicativeTrainingRanges(e1rm) {
  if (!Number.isFinite(e1rm) || e1rm <= 0) return [];
  return [
    { label: "Volumen orientativo · 60–80%", min: Math.round(e1rm * 0.6), max: Math.round(e1rm * 0.8) },
    { label: "Intensidad orientativa · 80–90%", min: Math.round(e1rm * 0.8), max: Math.round(e1rm * 0.9) }
  ];
}
