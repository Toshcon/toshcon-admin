"use client";

import { Input, Textarea } from "@/components/ui";
import { FormField } from "@/components/shared/form-fields";

export interface ProductSeo {
  title: string;
  description: string;
  keywords: string;
  metaTags: string;
  metaSchema: string;
}

export const emptyProductSeo: ProductSeo = {
  title: "",
  description: "",
  keywords: "",
  metaTags: "",
  metaSchema: "",
};

export function ProductSeoFields({
  value,
  onChange,
}: {
  value: ProductSeo;
  onChange: (value: ProductSeo) => void;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <FormField label="Meta title">
        <Input
          value={value.title}
          onChange={(event) =>
            onChange({ ...value, title: event.target.value })
          }
        />
      </FormField>
      <FormField label="Keywords">
        <Input
          placeholder="Separate keywords with commas"
          value={value.keywords}
          onChange={(event) =>
            onChange({ ...value, keywords: event.target.value })
          }
        />
      </FormField>
      <FormField label="Meta description">
        <Textarea
          rows={4}
          className="min-h-24"
          value={value.description}
          onChange={(event) =>
            onChange({ ...value, description: event.target.value })
          }
        />
      </FormField>
      <FormField label="Meta tags">
        <Textarea
          rows={4}
          className="min-h-24"
          value={value.metaTags}
          onChange={(event) =>
            onChange({ ...value, metaTags: event.target.value })
          }
        />
      </FormField>
      <div className="sm:col-span-2">
        <FormField label="Meta schema">
          <Textarea
            rows={6}
            placeholder="Enter schema JSON"
            className="min-h-32 font-mono"
            value={value.metaSchema}
            onChange={(event) =>
              onChange({ ...value, metaSchema: event.target.value })
            }
          />
        </FormField>
      </div>
    </div>
  );
}
