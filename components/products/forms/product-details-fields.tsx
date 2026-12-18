import { Input } from "@/components/ui";
import type { ProductInput, ProductOptions } from "@/types/products";
import { BannerUpload } from "@/components/uploads/file-upload";
import { FormField } from "@/components/shared/form-fields";
import { ProductDescriptionEditor } from "./product-description-editor";
import { ProductSpecificationsFields } from "./product-specifications-fields";

const selectClass = "h-8 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 text-sm font-normal outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function ProductDetailsFields({ details, options, onChange, onLoadingChange, disabled = false }: {
  details: ProductInput;
  options: ProductOptions;
  onChange: (values: Partial<ProductInput>) => void;
  onLoadingChange: (loading: boolean) => void;
  disabled?: boolean;
}) {
  const categories = options.categories;
  const types = options.types.filter((item) => item.productCategoryId === details.productCategoryId);

  function update<K extends keyof ProductInput>(key: K, value: ProductInput[K]) {
    onChange({ [key]: value });
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Name"><Input required pattern=".*\S.*" value={details.name} onChange={(event) => update("name", event.target.value)} /></FormField>
        <FormField label="SKU"><Input value={details.sku ?? ""} onChange={(event) => update("sku", event.target.value || null)} /></FormField>
        <FormField label="Slug"><Input required pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Use lowercase letters, numbers, and single hyphens between words." value={details.slug} onChange={(event) => update("slug", event.target.value)} /></FormField>
        <FormField label="Status">
          <select className={selectClass} value={String(details.isActive)} onChange={(event) => update("isActive", event.target.value === "true")}>
            <option value="true">Active</option><option value="false">Inactive</option>
          </select>
        </FormField>
        <FormField label="Category">
          <select required className={selectClass} value={details.productCategoryId} onChange={(event) => {
            const category = categories.find((item) => item.id === event.target.value)!;
            const type = options.types.find((item) => item.productCategoryId === category.id);
            onChange({ productCategoryId: category.id, productTypeId: type?.id ?? "" });
          }}>
            <option value="" disabled>Select category</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </FormField>
        <FormField label="Product type">
          <select required className={selectClass} value={details.productTypeId} onChange={(event) => {
            const type = types.find((item) => item.id === event.target.value)!;
            onChange({ productTypeId: type.id });
          }}>
            <option value="" disabled>Select product type</option>
            {types.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </FormField>
        <FormField label="Stock quantity"><Input type="number" required min="0" max={2147483647} step="1" value={Number.isNaN(details.stockQuantity) ? "" : details.stockQuantity} onChange={(event) => update("stockQuantity", event.target.valueAsNumber)} /></FormField>
        <BannerUpload value={details.bannerImage} onChange={(key) => update("bannerImage", key)} onLoadingChange={onLoadingChange} />
      </div>
      <FormField label="YouTube Video URL">
        <Input
          type="url"
          maxLength={500}
          placeholder="https://www.youtube.com/watch?v=..."
          value={details.youtubeUrl ?? ""}
          onChange={(event) => update("youtubeUrl", event.target.value || null)}
        />
      </FormField>
      <FormField label="Description"><ProductDescriptionEditor value={details.description} onChange={(value) => update("description", value)} onLoadingChange={onLoadingChange} disabled={disabled} /></FormField>
      <ProductSpecificationsFields value={details.specification ?? []} onChange={(value) => update("specification", value)} disabled={disabled} />
      <div className="grid gap-5 border-t pt-5 sm:grid-cols-2 xl:grid-cols-3">
        <FormField label="Unit price (INR)"><Input type="number" required min="0" max="99999999.99" step="0.01" value={details.unitPrice} onChange={(event) => update("unitPrice", event.target.value)} /></FormField>
        <FormField label="Dealer price (INR)"><Input type="number" min="0" max="99999999.99" step="0.01" value={details.dealerPrice ?? ""} onChange={(event) => update("dealerPrice", event.target.value || null)} /></FormField>
        <FormField label="GST rate (%)"><Input type="number" min="0" max="99999999.99" step="0.01" value={details.gstRate ?? ""} onChange={(event) => update("gstRate", event.target.value || null)} /></FormField>
        <FormField label="Product group"><Input value={details.productGroup ?? ""} onChange={(event) => update("productGroup", event.target.value || null)} /></FormField>
        <FormField label="Product code"><Input value={details.productCode ?? ""} onChange={(event) => update("productCode", event.target.value || null)} /></FormField>
        <FormField label="HSN code"><Input value={details.hsnCode ?? ""} onChange={(event) => update("hsnCode", event.target.value || null)} /></FormField>
      </div>
    </div>
  );
}
