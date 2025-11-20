import { useState, ChangeEvent, FormEvent } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAdminProducts, useCreateProduct } from "@/api/AdminApi";
import { toast } from "sonner";
import { Image, PackagePlus } from "lucide-react";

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
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PackagePlus className="w-5 h-5 text-orange-500" />
            Add New Product
          </CardTitle>
          <CardDescription>
            Keep the Wellness marketplace updated with the latest catalog items.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={formState.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Rough Rider (3pk)"
                  required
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
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              />
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 space-y-2">
                <Label htmlFor="image">Product Image</Label>
                <Input
                  id="image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                <p className="text-xs text-gray-500">Optional. Max size 4MB.</p>
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  id="isActive"
                  checked={formState.isActive}
                  onCheckedChange={handleToggle}
                />
                <Label htmlFor="isActive">Active in catalog</Label>
              </div>
            </div>

            {imagePreview && (
              <div className="rounded-lg border border-dashed p-4 flex items-center gap-4">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="h-20 w-20 object-cover rounded-md"
                />
                <div>
                  <p className="text-sm font-medium">Preview</p>
                  <p className="text-xs text-gray-500">Image will be optimized automatically.</p>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={createProduct.isLoading}
              >
                Reset
              </Button>
              <Button type="submit" disabled={createProduct.isLoading}>
                {createProduct.isLoading ? "Saving..." : "Add Product"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Catalog Overview</CardTitle>
          <CardDescription>
            {errorMessage
              ? errorMessage
              : isLoading
              ? "Loading products..."
              : `${products.length} product${products.length === 1 ? "" : "s"} tracked`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {errorMessage ? (
            <p className="text-sm text-red-500">{errorMessage}</p>
          ) : (
            <div className="space-y-4">
              {products.length === 0 && !isLoading ? (
                <div className="text-center py-8 text-gray-500">
                  <Image className="w-10 h-10 mx-auto mb-3 opacity-60" />
                  <p>No products found. Start by adding one above.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map((product: any) => (
                    <div
                      key={product._id || product.id}
                      className="border rounded-xl p-4 space-y-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-gray-900">{product.name}</p>
                          <p className="text-sm text-gray-500">{product.brand || "Generic"}</p>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2 py-1 rounded-full ${
                            product.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {product.isActive ? "Active" : "Hidden"}
                        </span>
                      </div>
                      {product.imageUrl && (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-32 object-cover rounded-lg border"
                        />
                      )}
                      <div className="text-sm text-gray-600">
                        <p className="font-medium text-gray-800">₵{Number(product.price).toFixed(2)}</p>
                        <p className="capitalize text-xs mt-1 text-gray-500">
                          Category: {product.category || "unspecified"}
                        </p>
                      </div>
                      {product.description && (
                        <p className="text-xs text-gray-500 line-clamp-2">{product.description}</p>
                      )}
                      {product.tags && product.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {product.tags.map((tag: string) => (
                            <span
                              key={tag}
                              className="text-[10px] uppercase tracking-wide bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductManager;

