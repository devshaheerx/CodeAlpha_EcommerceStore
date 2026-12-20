export default function Rating({ value }) {
  return (
    <span className="text-[0.88rem] font-semibold text-amber" aria-label={`Rated ${value} out of 5`}>
      ★ {value.toFixed(1)}
    </span>
  );
}
