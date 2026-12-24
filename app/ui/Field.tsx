type Props = {
  name: string;
  label: string;
  type?: "text" | "email" | "password";
  autoComplete: string;
  error: string | undefined;
  defaultValue?: string;
};

export function Field({ name, label, type = "text", autoComplete, error, defaultValue }: Props) {
  const errorId = `${name}-error`;
  return (
    <div className="mt-4">
      <label htmlFor={name} className="block font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="mt-1 w-full rounded-card border-2 border-ink bg-card px-3 py-2"
      />
      {error ? (
        <p id={errorId} className="mt-1 text-sm text-bad">
          {error}
        </p>
      ) : null}
    </div>
  );
}
