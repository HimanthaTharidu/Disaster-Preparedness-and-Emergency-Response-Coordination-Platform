const controlStyles =
  "block min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 " +
  "text-base text-slate-800 placeholder:text-slate-500 outline-none transition " +
  "focus:border-[#293d64] focus:ring-2 focus:ring-[#293d64]/20";

export default function Field({
  label,
  name,
  hint,
  as: Control = "input",
  ...props
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <Control
        id={name}
        name={name}
        required
        aria-describedby={hint ? `${name}-hint` : undefined}
        className={controlStyles}
        {...props}
      />

      {hint && (
        <p id={`${name}-hint`} className="mt-1.5 text-sm text-slate-500">
          {hint}
        </p>
      )}
    </div>
  );
}
