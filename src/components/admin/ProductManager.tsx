import { useState, ChangeEvent, FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAdminProducts, useCreateProduct } from "@/api/AdminApi";
import { toast } from "sonner";
import { Image, PackagePlus } from "lucide-react";
import PlateImage from "@/components/ui/PlateImage";

const MAX_IMAGE_SIZE = 4 * 1024 * 1024; // 4MB

const defaultFormState = {
  name: "",
  brand: "",
  price: "",
  category: "",
  description: "",
  tags: "",
  isActive: true,
};

const ProductManager = () => {
  const { data, isLoading, error } = useAdminProducts();
  const createProduct = useCreateProduct();

  const [formState, setFormState] = useState(defaultFormState);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);

  const products = data?.products || [];
  const errorMessage = error instanceof Error ? error.message : null;

  const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleToggle = (checked: boolean) => {
    setFormState(prev => ({ ...prev, isActive: checked }));
  };

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) {
      setImageBase64(null);
      setImagePreview(null);
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image is too large. Max size is 4MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setImageBase64(result);
      setImagePreview(result);
    };
    reader.onerror = () => toast.error("Failed to read image file");
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setFormState(defaultFormState);
    setImageBase64(null);
    setImagePreview(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const priceValue = Number(formState.price);
    if (Number.isNaN(priceValue) || priceValue < 0) {
      toast.error("Please enter a valid price");
      return;
    }

    const payload = {
      name: formState.name.trim(),
      brand: formState.brand.trim() || undefined,
      price: priceValue,
      category: formState.category.trim().toLowerCase(),
      description: formState.description.trim() || undefined,
      tags: formState.tags
        .split(",")
        .map(tag => tag.trim())
        .filter(Boolean),
      isActive: formState.isActive,
      imageBase64: imageBase64 || undefined,
    };

    try {
      await createProduct.mutateAsync(payload);
      toast.success("Product added to catalog");
      resetForm();
    } catch (mutationError) {
      const message =
        mutationError instanceof Error ? mutationError.message : "Failed to create product";
      toast.error(message);
    }
  };

  return (
    <div className="space-y-8">
      <section className="rounded-[4px] border border-ago-line bg-white">
        <div className="border-b border-ago-line px-4 py-4 sm:px-6">
          <p className="kicker">Wellness catalog</p>
          <h3 className="mt-1 flex items-center gap-2 font-heading text-xl font-semibold text-balance text-ago-ink">
            <PackagePlus className="size-5 text-ago-green" aria-hidden />
            Add New Product
          </h3>
          <p className="mt-1 text-sm text-pretty text-ago-ink/50">
            Keep the Wellness marketplace updated with the latest catalog items.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-4 py-4 sm:px-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name</Label>
              <Input
                id="name"
                name="name"
                value={formState.name}
                onChange={handleInputChange}
                placeholder="e.g., Rough Rider (3pk)"
                required
                className="rounded-[4px] border-ago-line"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="brand">Brand</Label>
              <Input
                id="brand"
                name="brand"
                value={formState.brand}
                onChange={handleInputChange}
                placeholder="e.g., Durex"
                className="rounded-[4px] border-ago-line"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="price">Price (₵)</Label>
              <Input
                id="price"
                name="price"
                type="number"
                step="0.01"
                value={formState.price}
                onChange={handleInputChange}
                placeholder="0.00"
                required
                className="rounded-[4px] border-ago-line tabular-nums"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                name="category"
                value={formState.category}
                onChange={handleInputChange}
                placeholder="condoms | tests | contraceptives | lubricants"
                required
                className="rounded-[4px] border-ago-line"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tags">Tags (comma separated)</Label>
              <Input
                id="tags"
                name="tags"
                value={formState.tags}
                onChange={handleInputChange}
                placeholder="privacy, bestseller"
                className="rounded-[4px] border-ago-line"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              value={formState.description}
              onChange={handleInputChange}
              placeholder="Short copy that helps admins remember what this item is."
              rows={3}
              className="rounded-[4px] border-ago-line"
            />
          </div>

          <div className="flex flex-col gap-4 md:flex-row">
            <div className="flex-1 space-y-2">
              <Label htmlFor="image">Product Image</Label>
              <Input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="rounded-[4px] border-ago-line"
              />
              <p className="text-xs text-ago-ink/50">Optional. Max size 4MB.</p>
            </div>
            <div className="flex items-center gap-3 md:pt-8">
              <Switch
                id="isActive"
                checked={formState.isActive}
                onCheckedChange={handleToggle}
              />
              <Label htmlFor="isActive">Active in catalog</Label>
            </div>
          </div>

          {imagePreview && (
            <div className="flex items-center gap-4 rounded-[4px] border border-dashed border-ago-line bg-ago-sand p-4">
              <PlateImage
                src={imagePreview}
                alt="Preview"
                kind="food"
                className="size-20 shrink-0"
              />
              <div>
                <p className="font-heading text-sm font-semibold text-ago-ink">Preview</p>
                <p className="text-xs text-ago-ink/50">Image will be optimized automatically.</p>
              </div>
            </div>
          )}

          <div className="flex flex-col justify-end gap-3 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={resetForm}
              disabled={createProduct.isLoading}
              className="rounded-[4px] border-ago-line"
            >
              Reset
            </Button>
            <Button
              type="submit"
              disabled={createProduct.isLoading}
              className="rounded-[4px] border border-ago-green bg-transparent font-heading text-ago-green-deep hover:bg-transparent"
            >
              {createProduct.isLoading ? "Saving..." : "Add Product"}
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-[4px] border border-ago-line bg-white">
        <div className="border-b border-ago-line px-4 py-4 sm:px-6">
          <p className="kicker">Inventory</p>
          <h3 className="mt-1 font-heading text-xl font-semibold text-balance text-ago-ink">
            Catalog Overview
          </h3>
          <p className="mt-1 text-sm text-pretty text-ago-ink/50">
            {errorMessage
              ? errorMessage
              : isLoading
              ? "Loading products..."
              : `${products.length} product${products.length === 1 ? "" : "s"} tracked`}
          </p>
        </div>

        {errorMessage ? (
          <p className="px-4 py-6 text-sm text-ago-red sm:px-6">{errorMessage}</p>
        ) : products.length === 0 && !isLoading ? (
          <div className="px-4 py-10 text-center sm:px-6">
            <Image className="mx-auto mb-3 size-10 text-ago-green/40" aria-hidden />
            <p className="font-heading font-medium text-ago-ink">No products found</p>
            <p className="mt-1 text-sm text-ago-ink/50">Start by adding one above.</p>
          </div>
        ) : (
          <ul className="divide-y divide-ago-line">
            {products.map((product: any) => (
              <li
                key={product._id || product.id}
                className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-start sm:px-6"
              >
                {product.imageUrl ? (
                  <PlateImage
                    src={product.imageUrl}
                    alt={product.name}
                    kind="food"
                    className="h-24 w-full shrink-0 sm:size-24"
                  />
                ) : (
                  <div className="plate flex h-24 w-full shrink-0 items-center justify-center bg-ago-sand sm:size-24">
                    <Image className="size-6 text-ago-ink/30" aria-hidden />
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-heading text-base font-semibold text-balance text-ago-ink">
                        {product.name}
                      </p>
                      <p className="text-sm text-ago-ink/50">{product.brand || "Generic"}</p>
                    </div>
                    <span
                      className={
                        product.isActive
                          ? "chip"
                          : "chip chip-muted"
                      }
                    >
                      {product.isActive ? "Active" : "Hidden"}
                    </span>
                  </div>

                  <p className="font-heading text-sm font-semibold tabular-nums text-ago-ink">
                    ₵{Number(product.price).toFixed(2)}
                  </p>
                  <p className="text-xs capitalize text-ago-ink/50">
                    Category: {product.category || "unspecified"}
                  </p>

                  {product.description && (
                    <p className="text-xs text-pretty text-ago-ink/50 line-clamp-2">
                      {product.description}
                    </p>
                  )}

                  {product.tags && product.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {product.tags.map((tag: string) => (
                        <span key={tag} className="chip chip-muted">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default ProductManager;
