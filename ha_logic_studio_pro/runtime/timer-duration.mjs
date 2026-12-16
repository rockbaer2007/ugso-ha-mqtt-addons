// Shared by the real project worker and the isolated QuickJS simulation.
export function timerDuration(value, repeat = false) {
  if (!Number.isSafeInteger(value) || value < 0 || value > 2147483647 || repeat && value === 0) {
    throw Error('Ungültige Timerdauer / Invalid timer duration / Durée invalide: integer ms, 0–2147483647; interval > 0');
  }
  return value;
}
