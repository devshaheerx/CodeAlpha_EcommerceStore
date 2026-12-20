// A labelled text input. The id is also used as the field's name in the form data.
export default function Field({ id, label, ...inputProps }) {
  return (
    <div className="mb-4">
      <label className="label" htmlFor={id}>{label}</label>
      <input className="input" id={id} name={id} {...inputProps} />
    </div>
  );
}
