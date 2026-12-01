import { useEffect, useId, useRef, useState } from "react";
import { formatMoneyUSD, parseMoneyUSD } from "@three-buckets/shared";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function MoneyInput({
  id: idProp,
  label,
  cents,
  onChange,
  className
}: {
  id?: string;
  label?: string;
  cents: number;
  onChange: (cents: number) => void;
  className?: string;
}) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [value, setValue] = useState(() => formatMoneyUSD(cents));
  const focused = useRef(false);

  useEffect(() => {
    if (!focused.current) setValue(formatMoneyUSD(cents));
  }, [cents]);

  const input = (
    <Input
      id={id}
      type="text"
      inputMode="decimal"
      value={value}
      className={className}
      onFocus={(e) => {
        focused.current = true;
        e.currentTarget.select();
      }}
      onChange={(e) => setValue(e.target.value)}
      onBlur={() => {
        focused.current = false;
        try {
          const next = parseMoneyUSD(value);
          onChange(next);
          setValue(formatMoneyUSD(next));
        } catch {
          setValue(formatMoneyUSD(cents));
        }
      }}
    />
  );

  if (!label) return input;

  return (
    <div className="grid gap-1 mb-2">
      <Label htmlFor={id}>{label}</Label>
      {input}
    </div>
  );
}
