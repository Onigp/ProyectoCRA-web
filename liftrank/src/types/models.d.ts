export type WeekStatus = "draft" | "published";
export type BillingStatus = "paid" | "pending";

export interface ExercisePrescription {
  id: string;
  name: string;
  sets: number;
  reps: string;
  loadKg: number | null;
  rpe: number | null;
  cues: string;
}

export interface SessionLog {
  completed: boolean;
  difficulty: number | null;
  feedback: string;
  updatedAt: string | null;
}

export interface WorkoutSession {
  id: string;
  day: string;
  date: string;
  focus: string;
  exercises: ExercisePrescription[];
  log: SessionLog;
}

export interface WeeklyPlan {
  start: string;
  title: string;
  objective: string;
  sessions: WorkoutSession[];
}

export interface ProgramTemplate {
  id: string;
  name: string;
  durationWeeks: number;
  description: string;
  weeklyPlan: WeeklyPlan;
}

export interface LiftRecord {
  id: string;
  movement: string;
  date: string;
  weightKg: number;
  reps: number;
}

export interface Athlete {
  id: string;
  name: string;
  initials: string;
  city: string;
  focus: string;
  weekStatus: WeekStatus;
  nextWeekNeeded: boolean;
  week: WeeklyPlan;
  liftRecords: LiftRecord[];
  progressNote: string;
  nutritionLink: string;
  progressPhotos: Array<{ id: string; date: string; label: string }>;
}

export interface BillingItem {
  id: string;
  athleteId: string;
  athleteName: string;
  month: string;
  amount: number;
  status: BillingStatus;
  reminderSent: boolean;
}

export interface PricingTier {
  id: string;
  name: string;
  price: number;
  athleteLimit: number;
  description: string;
  features: string[];
}

export interface LiftrankState {
  activeAthleteId: string;
  selectedTierId: string;
  language: "es" | "en";
  athletes: Athlete[];
  billingItems: BillingItem[];
  pricingTiers: PricingTier[];
  programTemplates: ProgramTemplate[];
}
