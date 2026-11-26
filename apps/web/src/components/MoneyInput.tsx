import { centsToDollarString, dollarInputToCents } from "@three-buckets/shared";

export function MoneyInput({
  label,
  cents,
  onChange
}: {
  label: string;
  cents: number;
  onChange: (cents: number) => void;
}) {
  return (
    <label style={{ display: "block", marginBottom: 8 }}>
      <div>{label}</div>
      <input
        aria-label={label}
        defaultValue={centsToDollarString(cents)}
        onBlur={(e) => {
          try {
            onChange(dollarInputToCents(e.target.value));
          } catch {
            // leave as-is; form validation handles errors on submit
          }
        }}
      />
    </label>
  );
}
