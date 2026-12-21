import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { AspectRatio } from "@radix-ui/react-aspect-ratio";
import { useFormContext } from "react-hook-form";
import { useState, useEffect } from "react";
import { Image, Upload, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const ImageSection = () => {
  const { control, watch, setValue } = useFormContext();
  const existingImageUrl = watch("imageUrl");
  const imageFile = watch("imageFile");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Generate preview URL for the selected file
  useEffect(() => {
    if (imageFile && imageFile instanceof File) {
      const url = URL.createObjectURL(imageFile);
      setPreviewUrl(url);
      
      // Clean up the URL when component unmounts or file changes
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [imageFile]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent, field: any) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.match('image/*')) {
        field.onChange(file);
      }
    }
  };

  const removeImage = () => {
    setValue("imageFile", null);
    setPreviewUrl(null);
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4 mb-2">
        <h2 className="text-xl font-semibold text-ago-ink dark:text-gray-200 flex items-center gap-2">
          <Image className="h-5 w-5 text-gold" />
          Shop Image
        </h2>
        <FormDescription className="text-sm text-ago-muted mt-1">
          Upload a high-quality image that represents your shop. This will be displayed in search results.
        </FormDescription>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        {/* Current Image Preview */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-ago-ink dark:text-gray-300">
            {previewUrl ? "New Image Preview" : existingImageUrl ? "Current Image" : "Image Preview"}
          </h3>
          
          <div className="border rounded-[4px] overflow-hidden bg-ago-sand dark:bg-gray-800/50">
            <AspectRatio ratio={16/9}>
              {previewUrl || existingImageUrl ? (
                <div className="relative group plate h-full w-full overflow-hidden">
                  <img 
                    src={previewUrl || existingImageUrl} 
                    className="object-cover h-full w-full"
                    alt="Shop preview"
                  />
                  {previewUrl && (
                    <button aria-label="Remove image" 
                      onClick={removeImage}
                      className="absolute top-2 right-2 bg-black/70 text-white p-1 rounded-[4px] opacity-0 group-hover:opacity-100 transition-opacity"
                      type="button"
                    >
                      <X aria-hidden="true" className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ) : (
                <div className="h-full w-full flex items-center justify-center bg-ago-sand dark:bg-gray-800 text-ago-muted">
                  <div className="text-center">
                    <Image className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No image selected</p>
                  </div>
                </div>
              )}
            </AspectRatio>
          </div>
          
          {existingImageUrl && !previewUrl && (
            <p className="text-xs text-ago-sun-deep dark:text-amber-400 flex items-center gap-1.5">
              <RefreshCw className="h-3 w-3" />
              Uploading a new image will replace the current one
            </p>
          )}
        </div>

        {/* Upload Area */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-ago-ink dark:text-gray-300">Upload Image</h3>
          
          <FormField
            control={control}
            name="imageFile"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <div 
                    className={`border-2 border-dashed rounded-[4px] p-6 text-center transition-colors
                      ${isDragging 
                        ? 'border-gold bg-paper dark:border-gold dark:bg-gold/10' 
                        : 'border-ago-line dark:border-gray-700 hover:bg-ago-sand dark:hover:bg-gray-800/50'
                      }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, field)}
                  >
                    <Upload className="h-10 w-10 mx-auto mb-2 text-ago-muted" />
                    <p className="text-sm text-ago-muted dark:text-gray-400 mb-2">
                      Drag and drop your image here, or
                    </p>
                    <div className="relative">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="relative z-10"
                        onClick={() => document.getElementById('file-upload')?.click()}
                      >
                        Browse Files
                      </Button>
                      <Input
                        id="file-upload"
                        className="hidden"
                        type="file"
                        accept=".jpg, .jpeg, .png"
                        onChange={(event) =>
                          field.onChange(
                            event.target.files ? event.target.files[0] : null
                          )
                        }
                      />
                    </div>
                    <p className="mt-2 text-xs text-ago-muted dark:text-gray-500">
                      JPG, JPEG or PNG. Max 5MB.
                    </p>
                  </div>
                </FormControl>
                <FormMessage/>
              </FormItem>
            )}
          />
          
          <div className="bg-ago-sand dark:bg-gray-800/30 rounded-[4px] p-3 text-sm text-ago-muted dark:text-gray-400">
            <h4 className="font-medium text-ago-ink dark:text-gray-300 mb-1">Tips for a great shop image:</h4>
            <ul className="list-disc pl-5 space-y-1 text-xs">
              <li>Use a high-quality, well-lit photo</li>
              <li>Show your most popular or signature items</li>
              <li>Avoid text overlays or busy backgrounds</li>
              <li>Use a 16:9 aspect ratio for best results</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageSection;