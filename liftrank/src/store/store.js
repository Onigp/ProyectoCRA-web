/**
 * @typedef {import("../types/models").LiftrankState} LiftrankState
 * @typedef {import("../types/models").WeeklyPlan} WeeklyPlan
 */

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function createStore(initialState, repository, demoState) {
  let state = initialState;
  const listeners = new Set();

  function commit(nextState) {
    repository.save(nextState);
    state = nextState;
    listeners.forEach((listener) => listener(state));
    return state;
  }

  function update(mutator) {
    const nextState = clone(state);
    mutator(nextState);
    return commit(nextState);
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    setActiveAthlete(athleteId) {
      return update((next) => { next.activeAthleteId = athleteId; });
    },
    setLanguage(language) {
      return update((next) => { next.language = language; });
    },
    saveDraft(athleteId, week) {
      return update((next) => {
        const athlete = next.athletes.find((item) => item.id === athleteId);
        if (!athlete) throw new Error("No encontramos a este atleta.");
        athlete.week = clone(week);
        athlete.weekStatus = "draft";
        athlete.nextWeekNeeded = false;
      });
    },
    publishWeek(athleteId, week) {
      return update((next) => {
        const athlete = next.athletes.find((item) => item.id === athleteId);
        if (!athlete) throw new Error("No encontramos a este atleta.");
        athlete.week = clone(week);
        athlete.weekStatus = "published";
        athlete.nextWeekNeeded = false;
      });
    },
    logSessionFeedback(athleteId, sessionId, patch) {
      return update((next) => {
        const session = next.athletes.find((item) => item.id === athleteId)?.week.sessions
          .find((item) => item.id === sessionId);
        if (!session) throw new Error("No encontramos esta sesión.");
        Object.assign(session.log, patch, { updatedAt: new Date().toISOString() });
      });
    },
    updateExercise(athleteId, sessionId, exerciseId, patch) {
      return update((next) => {
        const exercise = next.athletes.find((item) => item.id === athleteId)?.week.sessions
          .find((item) => item.id === sessionId)?.exercises.find((item) => item.id === exerciseId);
        if (!exercise) throw new Error("No encontramos este ejercicio.");
        Object.assign(exercise, patch);
      });
    },
    selectTier(tierId) {
      return update((next) => {
        if (!next.pricingTiers.some((tier) => tier.id === tierId)) throw new Error("El plan seleccionado no existe.");
        next.selectedTierId = tierId;
      });
    },
    updateBilling(billingId, patch) {
      return update((next) => {
        const item = next.billingItems.find((row) => row.id === billingId);
        if (!item) throw new Error("No encontramos este cobro.");
        Object.assign(item, patch);
      });
    },
    saveProgress(athleteId, patch) {
      return update((next) => {
        const athlete = next.athletes.find((item) => item.id === athleteId);
        if (!athlete) throw new Error("No encontramos a este atleta.");
        Object.assign(athlete, patch);
      });
    },
    addProgressPhoto(athleteId, entry) {
      return update((next) => {
        const athlete = next.athletes.find((item) => item.id === athleteId);
        if (!athlete) throw new Error("No encontramos a este atleta.");
        athlete.progressPhotos.unshift(entry);
      });
    },
    resetDemo() {
      return commit(clone(demoState));
    }
  };
}
