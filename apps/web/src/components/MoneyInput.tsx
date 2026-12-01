import { useId } from "react";
import { centsToDollarString, dollarInputToCents } from "@three-buckets/shared";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function MoneyInput({
  label,
  cents,
  onChange
}: {
  label: string;
  cents: number;
  onChange: (cents: number) => void;
}) {
  const id = useId();
  return (
    <div className="grid gap-1 mb-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        defaultValue={centsToDollarString(cents)}
        onBlur={(e) => {
          try {
            onChange(dollarInputToCents(e.target.value));
          } catch {
            // leave as-is; form validation handles errors on submit
          }
        }}
      />
    </div>
  );
}
