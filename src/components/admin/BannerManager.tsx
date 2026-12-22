import { useState, ChangeEvent, FormEvent } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  useAdminBannerConfig,
  useToggleBanner,
  useCreateAdvert,
  useDeleteAdvert,
  Advert,
} from "@/api/BannerApi";
import { toast } from "sonner";
import { Image, Trash2, Loader2, Globe, Layers, X } from "lucide-react";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const dashboardCard =
  "rounded-[4px] border border-ago-line bg-white";

const BannerManager = () => {
  const { data, isLoading } = useAdminBannerConfig();
  const toggleBanner = useToggleBanner();
  const createAdvert = useCreateAdvert();
  const deleteAdvert = useDeleteAdvert();

  const [formState, setFormState] = useState({
    title: "",
    redirectLink: "",
    order: "0",
    isActive: true,
  });
  const [preview, setPreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null); // ← Changed from imageBase64

  const handleToggle = (checked: boolean) => {
    toggleBanner.mutate(checked, {
      onSuccess: () => {
        toast.success(`Banner ${checked ? "enabled" : "disabled"}`);
      },
      onError: (error: any) => {
        toast.error(error.message || "Failed to update setting");
      },
    });
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleActiveChange = (checked: boolean) => {
    setFormState(prev => ({ ...prev, isActive: checked }));
  };

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setPreview(null);
      setImageFile(null);
      return;
    }

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size
    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image is too large (max 5MB)");
      return;
    }

    // Store the file object
    setImageFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
    };
    reader.onerror = () => {
      toast.error("Unable to read image");
      setImageFile(null);
      setPreview(null);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImageFile(null);
    setPreview(null);
    // Reset file input
    const fileInput = document.getElementById("image") as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  const resetForm = () => {
    setFormState({
      title: "",
      redirectLink: "",
      order: "0",
      isActive: true,
    });
    clearImage();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    
    if (!imageFile) {
      toast.error("Please upload an image");
      return;
    }

    createAdvert.mutate(
      {
        imageFile, // ← Pass File object instead of base64
        title: formState.title.trim() || undefined,
        redirectLink: formState.redirectLink.trim() || undefined,
        order: Number(formState.order) || 0,
        isActive: formState.isActive,
      },
      {
        onSuccess: () => {
          toast.success("Advert created successfully");
          resetForm();
        },
        onError: (error: any) => {
          toast.error(error.message || "Failed to create advert");
        },
      }
    );
  };

  const handleDelete = (advert: Advert) => {
    if (!confirm(`Delete "${advert.title || 'this advert'}"?`)) {
      return;
    }

    deleteAdvert.mutate(advert._id, {
      onSuccess: () => {
        toast.success("Advert removed");
      },
      onError: (error: any) => {
        toast.error(error.message || "Failed to delete advert");
      },
    });
  };

  const isBannerEnabled = data?.isBannerEnabled ?? false;
  const adverts = data?.adverts || [];

  return (
    <div className="space-y-6">
      {/* Banner Toggle */}
      <Card className={dashboardCard}>
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle className="text-ago-ink">Homepage banner</CardTitle>
            <CardDescription className="text-ago-muted">Control the global advert banner visibility.</CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <Label htmlFor="banner-toggle" className="text-sm text-ago-muted">
              {isBannerEnabled ? "Enabled" : "Disabled"}
            </Label>
            <Switch
              id="banner-toggle"
              checked={isBannerEnabled}
              disabled={toggleBanner.isLoading || isLoading}
              onCheckedChange={handleToggle}
            />
          </div>
        </CardHeader>
      </Card>

      {/* Create Advert Form */}
      <Card className={dashboardCard}>
        <CardHeader>
          <CardTitle className="text-ago-ink">Upload new slide</CardTitle>
          <CardDescription className="text-ago-muted">Add creative assets for the carousel.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Headline (Optional)</Label>
                <Input
                  id="title"
                  name="title"
                  value={formState.title}
                  onChange={handleInputChange}
                  placeholder="Summer delivery deals"
                  maxLength={120}
                  className="border-ago-line"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="redirectLink">Redirect Link (Optional)</Label>
                <Input
                  id="redirectLink"
                  name="redirectLink"
                  type="url"
                  value={formState.redirectLink}
                  onChange={handleInputChange}
                  placeholder="https://example.com/promo"
                  className="border-ago-line"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="order">Display Order</Label>
                <Input
                  id="order"
                  name="order"
                  type="number"
                  value={formState.order}
                  onChange={handleInputChange}
                  min={0}
                  className="border-ago-line"
                />
              </div>
              <div className="flex items-center gap-3 pt-8">
                <Switch
                  id="isActive"
                  checked={formState.isActive}
                  onCheckedChange={handleActiveChange}
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Banner Image *</Label>
              <Input 
                id="image" 
                type="file" 
                accept="image/*" 
                onChange={handleImageChange}
                disabled={createAdvert.isLoading}
                className="border-ago-line"
              />
              <p className="text-xs text-ago-muted">
                Recommended: 1920x1080px (16:9 ratio) • Max 5MB • JPG, PNG, WebP
              </p>
            </div>

            {preview && imageFile && (
              <div className="rounded-[4px] border border-dashed border-ago-line p-4 bg-ago-sand relative">
                <Button aria-label="Remove selected image"
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearImage}
                  className="absolute top-2 right-2 h-8 w-8 p-0"
                  disabled={createAdvert.isLoading}
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </Button>
                <div className="flex items-start gap-4">
                  <div className="plate h-24 w-40 overflow-hidden">
                    <img 
                      src={preview} 
                      alt="preview" 
                      className="h-full w-full object-cover" 
                    />
                  </div>
                  <div className="flex-1 text-sm text-ago-muted">
                    <p className="font-medium text-ago-ink">Preview</p>
                    <p className="text-xs mt-1">{imageFile.name}</p>
                    <p className="text-xs text-ago-muted">
                      {(imageFile.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-end pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={createAdvert.isLoading}
                className="border-ago-line"
              >
                Reset
              </Button>
              <Button
                type="submit"
                disabled={createAdvert.isLoading || !imageFile}
                className="border border-ago-green text-ago-green-deep bg-transparent hover:bg-transparent"
              >
                {createAdvert.isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Publish Slide
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Live Slides List */}
      <Card className={dashboardCard}>
        <CardHeader>
          <CardTitle className="flex items-center justify-between text-ago-ink">
            <span>Live slides</span>
            {adverts.length > 0 && (
              <Badge variant="secondary">{adverts.length} total</Badge>
            )}
          </CardTitle>
          <CardDescription className="text-ago-muted">Manage what customers see on the homepage.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-10 text-center text-ago-muted">
              <Loader2 className="w-8 h-8 mx-auto mb-3 animate-spin text-ago-green-deep opacity-70" />
              <p>Loading slides...</p>
            </div>
          ) : adverts.length === 0 ? (
            <div className="py-10 text-center text-ago-muted rounded-[4px] border border-dashed border-ago-line bg-ago-sand">
              <Image className="w-12 h-12 mx-auto mb-3 text-ago-green/40" />
              <p className="font-medium text-ago-ink">No slides yet</p>
              <p className="text-sm">Upload one to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {adverts.map(ad => (
                <div key={ad._id} className="border border-ago-line rounded-[4px] overflow-hidden bg-white">
                  <div className="relative">
                    <div className="plate w-full overflow-hidden">
                      <img
                        src={ad.imageUrl}
                        alt={ad.title || "Advert"}
                        className="w-full h-40 object-cover"
                        loading="lazy"
                      />
                    </div>
                    <Badge
                      variant={ad.isActive ? "default" : "secondary"}
                      className="absolute top-3 left-3"
                    >
                      {ad.isActive ? "Active" : "Hidden"}
                    </Badge>
                  </div>
                  <div className="p-4 space-y-3">
                    <div>
                      <p className="font-semibold text-ago-ink">
                        {ad.title || "Untitled slide"}
                      </p>
                      <p className="text-xs text-ago-muted flex items-center gap-1 mt-1">
                        <Layers className="w-3 h-3" /> Order {ad.order}
                      </p>
                    </div>
                    {ad.redirectLink && (
                      <a
                        href={ad.redirectLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-ago-green-deep hover:text-ago-green-deep flex items-center gap-1 hover:underline"
                      >
                        <Globe className="w-3 h-3" /> 
                        <span className="truncate">{ad.redirectLink}</span>
                      </a>
                    )}
                    <div className="flex justify-end pt-2">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(ad)}
                        disabled={deleteAdvert.isLoading}
                      >
                        {deleteAdvert.isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BannerManager;