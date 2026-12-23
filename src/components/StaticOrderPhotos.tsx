import FallbackImage from "@/components/FallbackImage";
import { cn } from "@/lib/utils";

/**
 * Customer-attached photos on a static order (Cloudinary URLs only).
 * Renders nothing when there are no photos (e.g. after the 3-day cleanup).
 */
const StaticOrderPhotos = ({
  photoUrls,
  className,
  thumbClassName = "size-16",
  label = "Customer photos",
}: {
  photoUrls?: string[] | null;
  className?: string;
  thumbClassName?: string;
  label?: string;
}) => {
  const urls = (photoUrls || []).filter(Boolean);
  if (urls.length === 0) return null;

  return (
    <div className={className}>
      <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.06em] text-ago-green-deep">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {urls.map((url) => (
          <a
            key={url}
            href={url}
            target="_blank"
            rel="noreferrer"
            className={cn(
              "overflow-hidden rounded-xl border border-ago-line",
              thumbClassName
            )}
          >
            <FallbackImage
              srcs={[url]}
              alt="Customer photo"
              className="size-full object-cover"
              fallback={<div className="size-full bg-ago-sand" />}
            />
          </a>
        ))}
      </div>
    </div>
  );
};

export default StaticOrderPhotos;
