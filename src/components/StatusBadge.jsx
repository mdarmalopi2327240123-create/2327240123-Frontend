export default function StatusBadge({ status }) {
  const normalized = (status || '').toLowerCase();
  let variant = 'neutral';
  let symbol = '•';

  if (normalized.includes('tersedia') || normalized.includes('kosong') || normalized.includes('available')) {
    variant = 'success';
    symbol = '✓';
  } else if (normalized.includes('terisi') || normalized.includes('booked') || normalized.includes('penuh')) {
    variant = 'warning';
    symbol = '!';
  } else if (normalized.includes('perbaikan') || normalized.includes('maintenance') || normalized.includes('rusak')) {
    variant = 'danger';
    symbol = '×';
  }

  return (
    <span className={`badge badge-${variant}`}>
      <span aria-hidden="true">{symbol}</span>
      <span>{status || '-'}</span>
    </span>
  );
}
