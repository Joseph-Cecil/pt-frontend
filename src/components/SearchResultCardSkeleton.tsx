type Props = {
  count?: number;
};

/** Placeholder grid shaped like SearchResultCard while shops load. */
const SearchResultCardSkeleton = ({ count = 6 }: Props) => {
  return (
    <div
      className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
      aria-hidden
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col gap-2 motion-safe:animate-pulse">
          <div className="h-44 rounded-[18px] bg-ago-sand sm:h-40 lg:rounded-[22px]" />
          <div className="mt-1 h-5 w-3/4 rounded-full bg-ago-sand" />
          <div className="h-3.5 w-1/2 rounded-full bg-ago-sand" />
          <div className="h-3.5 w-2/5 rounded-full bg-ago-sand" />
        </div>
      ))}
    </div>
  );
};

export default SearchResultCardSkeleton;
