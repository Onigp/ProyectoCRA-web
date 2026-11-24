export function getRosterStatus(athlete) {
  if (athlete.nextWeekNeeded) return "needs-next";
  if (athlete.weekStatus === "draft") return "draft";
  return "published";
}

export function getCompletion(athlete) {
  const sessions = athlete.week.sessions;
  const completed = sessions.filter((session) => session.log.completed).length;
  return { completed, total: sessions.length };
}

export function getFeedbackCount(athletes) {
  return athletes.reduce((total, athlete) => (
    total + athlete.week.sessions.filter((session) => session.log.feedback.trim().length > 0).length
  ), 0);
}
