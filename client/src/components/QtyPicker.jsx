const buttonStyle = 'h-10.5 w-9.5 cursor-pointer text-xl text-ink hover:enabled:bg-paper disabled:cursor-not-allowed disabled:text-edge';

export default function QtyPicker({ value, max, onChange, label = 'Quantity' }) {
  return (
    <div className="inline-flex items-center rounded-md border border-edge bg-surface" role="group" aria-label={label}>
      <button type="button" className={buttonStyle} aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)}>−</button>
      <output className="min-w-9 text-center font-semibold" aria-live="polite">{value}</output>
      <button type="button" className={buttonStyle} aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}
