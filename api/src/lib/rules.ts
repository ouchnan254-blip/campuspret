// Règles métier de CampusPrêt, en fonctions pures (testables sans base).
export const MAX_ACTIVE_LOANS = 2;
export const LOAN_DURATION_DAYS = 7;

/** Un étudiant peut emprunter tant qu'il a moins de 2 prêts en cours. */
export function canBorrow(activeLoans: number): boolean {
  return activeLoans < MAX_ACTIVE_LOANS;
}

/** Date d'échéance : 7 jours après le début du prêt. */
export function computeDueAt(from: Date = new Date()): Date {
  return new Date(from.getTime() + LOAN_DURATION_DAYS * 24 * 60 * 60 * 1000);
}
