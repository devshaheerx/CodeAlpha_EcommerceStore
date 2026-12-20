export default function FormError({ message }) {
  if (!message) return null;
  return (
    <div role="alert" className="mb-4 rounded-md border border-[#f3c1bd] bg-red-tint px-3.5 py-2.5 text-[0.95rem] text-red">
      {message}
    </div>
  );
}
