import { ReactNode, useEffect, useMemo, useState } from "react";

type Props = {
  /** Tried in order; the first one that loads wins. Empty values are skipped. */
  srcs: (string | undefined | null)[];
  alt?: string;
  className?: string;
  /** Shown when no source loads (missing file, bad URL, offline). */
  fallback: ReactNode;
};

/** Image that walks a list of sources and falls back to art when none load. */
const FallbackImage = ({ srcs, alt = "", className, fallback }: Props) => {
  const list = useMemo(() => srcs.filter((s): s is string => Boolean(s)), [srcs]);
  const key = list.join("|");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [key]);

  if (index >= list.length) return <>{fallback}</>;

  return (
    <img
      src={list[index]}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      onError={() => setIndex((i) => i + 1)}
    />
  );
};

export default FallbackImage;
