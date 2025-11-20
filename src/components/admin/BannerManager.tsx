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
import { Image, Trash2, Loader2, Globe, Layers } from "lucide-react";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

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
  const [imageBase64, setImageBase64] = useState<string | null>(null);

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
      setImageBase64(null);
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image is too large (max 5MB)");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setPreview(result);
      setImageBase64(result);
    };
    reader.onerror = () => toast.error("Unable to read image");
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setFormState({
      title: "",
      redirectLink: "",
      order: "0",
      isActive: true,
    });
    setPreview(null);
    setImageBase64(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!imageBase64) {
      toast.error("Please upload an image");
      return;
    }

    createAdvert.mutate(
      {
        title: formState.title.trim() || undefined,
        redirectLink: formState.redirectLink.trim() || undefined,
        order: Number(formState.order) || 0,
        isActive: formState.isActive,
        imageBase64,
      },
      {
        onSuccess: () => {
          toast.success("Advert created");
          resetForm();
        },
        onError: (error: any) => {
          toast.error(error.message || "Failed to create advert");
        },
      }
    );
  };

  const handleDelete = (advert: Advert) => {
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
      <Card>
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>Homepage Banner</CardTitle>
            <CardDescription>Control the global advert banner visibility.</CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <Label htmlFor="banner-toggle" className="text-sm text-gray-600">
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

      <Card>
        <CardHeader>
          <CardTitle>Upload New Slide</CardTitle>
          <CardDescription>Add creative assets for the carousel.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Headline</Label>
                <Input
                  id="title"
                  name="title"
                  value={formState.title}
                  onChange={handleInputChange}
                  placeholder="Summer delivery deals"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="redirectLink">Redirect Link</Label>
                <Input
                  id="redirectLink"
                  name="redirectLink"
                  type="url"
                  value={formState.redirectLink}
                  onChange={handleInputChange}
                  placeholder="https://example.com/promo"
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
                />
              </div>
              <div className="flex items-center gap-3">
                <Switch
                  id="isActive"
                  checked={formState.isActive}
                  onCheckedChange={handleActiveChange}
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">Banner Image</Label>
              <Input id="image" type="file" accept="image/*" onChange={handleImageChange} />
              <p className="text-xs text-gray-500">Recommended ratio 16:9 • Max 5MB</p>
            </div>

            {preview && (
              <div className="rounded-xl border border-dashed p-4 flex items-center gap-4 bg-gray-50">
                <img src={preview} alt="preview" className="h-24 w-40 object-cover rounded-lg" />
                <div className="text-sm text-gray-600">
                  <p className="font-medium">Preview</p>
                  <p className="text-xs">This is how customers will see your slide.</p>
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={createAdvert.isLoading}
              >
                Reset
              </Button>
              <Button type="submit" disabled={createAdvert.isLoading}>
                {createAdvert.isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Publish Slide
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Live Slides</CardTitle>
          <CardDescription>Manage what customers see on the homepage.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="py-10 text-center text-gray-500">Loading...</div>
          ) : adverts.length === 0 ? (
            <div className="py-10 text-center text-gray-500">
              <Image className="w-12 h-12 mx-auto mb-3 opacity-50" />
              No slides yet. Upload one to get started.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {adverts.map(ad => (
                <div key={ad._id} className="border rounded-xl overflow-hidden shadow-sm">
                  <div className="relative">
                    <img
                      src={ad.imageUrl}
                      alt={ad.title || "Advert"}
                      className="w-full h-40 object-cover"
                    />
                    <Badge
                      variant={ad.isActive ? "default" : "secondary"}
                      className="absolute top-3 left-3"
                    >
                      {ad.isActive ? "Active" : "Hidden"}
                    </Badge>
                  </div>
                  <div className="p-4 space-y-3">
                    <div>
                      <p className="font-semibold text-gray-900">{ad.title || "Untitled slide"}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Layers className="w-3 h-3" /> Order {ad.order}
                      </p>
                    </div>
                    {ad.redirectLink && (
                      <a
                        href={ad.redirectLink}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-orange-600 flex items-center gap-1"
                      >
                        <Globe className="w-3 h-3" /> {ad.redirectLink}
                      </a>
                    )}
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(ad)}
                        disabled={deleteAdvert.isLoading}
                      >
                        <Trash2 className="w-4 h-4" />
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

