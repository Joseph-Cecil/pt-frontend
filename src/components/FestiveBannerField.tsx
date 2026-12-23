import { useEffect, useId, useState } from "react";
import { useFestiveThemes } from "@/api/BannerApi";

type Props = {
  /** Theme id, or "" for none. */
  value: string;
  onChange: (themeId: string) => void;
  /** Wording of the first, default option. */
  noneLabel: string;
  labelClassName?: string;
  selectClassName?: string;
};

/**
 * Pick a built-in festive banner and see it in the 16:9 box phones use for the
 * homepage slideshow. The list and artwork paths come from the backend registry.
 */
const FestiveBannerField = ({
  value,
  onChange,
  noneLabel,
  labelClassName = "block text-sm",
  selectClassName,
}: Props) => {
  const id = useId();
  const { data: themes = [], isError } = useFestiveThemes();
  const theme = themes.find((t) => t.id === value);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [value]);

  return (
    <div>
      <label htmlFor={id} className={labelClassName}>
        Festive banner
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={selectClassName}
      >
        <option value="">{noneLabel}</option>
        {themes.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </select>
      {isError && (
        <p className="mt-1 text-xs text-ago-muted">Festive banners could not load right now.</p>
      )}

      {theme && (
        <figure className="mt-3 max-w-md">
          <div className="relative flex aspect-[16/9] w-full items-center justify-center overflow-hidden rounded-[22px] bg-ago-sand">
            {failed ? (
              <p className="px-4 text-center text-sm text-ago-muted">
                This banner's artwork could not load.
              </p>
            ) : (
              <img
                key={theme.id}
                src={theme.imagePath}
                alt={theme.altText}
                onError={() => setFailed(true)}
                className="absolute inset-0 size-full object-cover"
              />
            )}
          </div>
          <figcaption className="mt-1.5 text-xs text-ago-muted">
            {theme.label} banner, as phones show it. No upload needed, and it runs only on the
            dates you choose.
          </figcaption>
        </figure>
      )}
    </div>
  );
};

export default FestiveBannerField;
