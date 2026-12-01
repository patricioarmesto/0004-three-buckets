import { useEffect, useId, useState } from "react";
import { formatMoneyAR, parseMoneyAR } from "@three-buckets/shared";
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
  const [value, setValue] = useState(() => formatMoneyAR(cents));

  useEffect(() => {
    setValue(formatMoneyAR(cents));
  }, [cents]);

  return (
    <div className="grid gap-1 mb-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="text"
        inputMode="decimal"
        value={value}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => {
          try {
            const next = parseMoneyAR(value);
            onChange(next);
            setValue(formatMoneyAR(next));
          } catch {
            setValue(formatMoneyAR(cents));
          }
        }}
      />
    </div>
  );
}
