import { noteLimit, shortLimit } from "@/lib/workbook";

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  multiline?: boolean;
  type?: "date" | "text";
  compact?: boolean;
};

export function Field({ id, label, value, onChange, hint, multiline, type = "text", compact }: FieldProps) {
  const common = {
    id,
    name: id,
    value,
    "aria-describedby": hint ? `${id}-hint` : undefined,
  };

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="field-hint" id={`${id}-hint`}>{hint}</p>}
      {multiline ? (
        <textarea {...common} rows={compact ? 2 : 3} maxLength={noteLimit} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input
          {...common}
          type={type}
          maxLength={type === "text" ? shortLimit : undefined}
          min={type === "date" ? "0001-01-01" : undefined}
          max={type === "date" ? "9999-12-31" : undefined}
          onChange={(event) => {
            if (event.currentTarget.validity.valid) onChange(event.currentTarget.value);
          }}
        />
      )}
    </div>
  );
}
