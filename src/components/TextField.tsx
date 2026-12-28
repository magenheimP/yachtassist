import { useId, type ComponentProps } from "react";
import { control, fieldLabel } from "@/components/CalculatorParts";

export function TextField({
  label,
  ...input
}: { label: string } & ComponentProps<"input">) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        maxLength={100}
        {...input}
        className={`${control} mt-2.5`}
      />
    </div>
  );
}
