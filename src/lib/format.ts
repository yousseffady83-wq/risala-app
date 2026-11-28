export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export function formatNumber(n?: string): string {
  if (!n) return '';
  const num = Number(n);
  if (Number.isNaN(num)) return n;
  return num.toLocaleString('ar-EG');
}
