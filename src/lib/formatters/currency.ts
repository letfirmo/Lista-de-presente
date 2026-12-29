const brlFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function formatCentsToBrl(cents: number): string {
  const safeCents = Number.isFinite(cents) ? Math.trunc(cents) : 0;
  return brlFormatter.format(safeCents / 100);
}

export function formatCentsToDecimalString(cents: number): string {
  const safeCents = Math.max(0, Math.trunc(cents));
  const whole = Math.floor(safeCents / 100);
  const fraction = safeCents % 100;
  return `${whole}.${fraction.toString().padStart(2, '0')}`;
}

export function parseCurrencyInputToCents(rawValue: string): number {
  const digits = rawValue.replace(/\D/g, '');
  if (!digits) {
    return 0;
  }

  const parsed = Number.parseInt(digits, 10);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return 0;
  }

  return Math.min(parsed, 100_000_000);
}

export function calculateFundingPercentage(
  collectedCents: number,
  targetCents: number | null
): number {
  if (!targetCents || targetCents <= 0) {
    return 0;
  }

  const rawPercentage = Math.round((collectedCents / targetCents) * 100);
  return Math.min(100, Math.max(0, rawPercentage));
}
