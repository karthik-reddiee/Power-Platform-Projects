const unavailable = 'Not provided';

export function formatValue(value: string | number | boolean | undefined | null): string {
  if (value === undefined || value === null || value === '') return unavailable;
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
}

export function formatDate(value: string | undefined): string {
  if (!value) return unavailable;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-IN');
}

export function formatCurrency(value: number | null | undefined): string {
  return value === undefined || value === null ? unavailable : `₹${value.toLocaleString('en-IN')}`;
}

export function choiceLabel<T extends Record<number, string>>(value: number | undefined, choices: T): string {
  if (value === undefined) return unavailable;
  const label = choices[value as keyof T];
  return typeof label === 'string' ? label : unavailable;
}

export function toCssToken(value: string): string {
  return value.toLowerCase().replaceAll(' ', '-');
}
