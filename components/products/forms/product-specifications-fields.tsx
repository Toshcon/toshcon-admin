import { Minus, Plus } from "lucide-react";
import { Button, Input } from "@/components/ui";
import { FormField } from "@/components/shared/form-fields";
import type { ProductSpecification } from "@/types/products";

export function ProductSpecificationsFields({ value, onChange, disabled = false }: {
  value: ProductSpecification[];
  onChange: (value: ProductSpecification[]) => void;
  disabled?: boolean;
}) {
  function update(index: number, field: keyof ProductSpecification, text: string) {
    onChange(value.map((entry, current) => current === index ? { ...entry, [field]: text } : entry));
  }

  return (
    <section aria-label="Specifications" className="space-y-4 border-t pt-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-medium">Specifications</h2>
        <Button type="button" variant="outline" size="sm" disabled={disabled || value.length >= 100} onClick={() => onChange([...value, { key: "", value: "" }])}>
          <Plus aria-hidden="true" />Add specification
        </Button>
      </div>
      {value.map((entry, index) => (
        <div key={index} className="flex items-end gap-3">
          <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
            <FormField label="Key">
              <Input required pattern=".*\S.*" maxLength={250} placeholder="e.g. Voltage" value={entry.key} disabled={disabled} onChange={(event) => update(index, "key", event.target.value)} />
            </FormField>
            <FormField label="Value">
              <Input required pattern=".*\S.*" maxLength={5000} placeholder="e.g. 230 V" value={entry.value} disabled={disabled} onChange={(event) => update(index, "value", event.target.value)} />
            </FormField>
          </div>
          <Button type="button" variant="outline" size="icon" disabled={disabled} aria-label={`Remove specification ${index + 1}`} onClick={() => onChange(value.filter((_, current) => current !== index))}>
            <Minus aria-hidden="true" />
          </Button>
        </div>
      ))}
    </section>
  );
}
