import { AspectRatio } from "./ui/aspect-ratio"; // Assuming you have this utility

const SearchResultCardSkeleton = () => {
  return (<>
    <div className="grid lg:grid-cols-[2fr_3fr] gap-5 animate-pulse">
      {/* Image skeleton */}
      <AspectRatio ratio={16 / 6}>
        <div className="bg-gray-300 rounded-md w-full h-full"></div>
      </AspectRatio>

      {/* Content skeleton */}
      <div>
        {/* Title skeleton */}
        <div className="h-6 bg-gray-300 rounded-md mb-2"></div>

        {/* Cuisines skeleton */}
        <div className="grid md:grid-cols-2 gap-2">
          <div className="flex flex-row flex-wrap gap-1">
            {/* Cuisine dot placeholders */}
            <div className="h-4 w-12 bg-gray-300 rounded-md"></div>
            <div className="h-4 w-12 bg-gray-300 rounded-md"></div>
            <div className="h-4 w-12 bg-gray-300 rounded-md"></div>
          </div>

          {/* Delivery info skeleton */}
          <div className="flex gap-2 flex-col">
            <div className="h-4 w-20 bg-gray-300 rounded-md"></div>
            <div className="h-4 w-28 bg-gray-300 rounded-md"></div>
          </div>
        </div>
      </div>
    </div>
    <br/>
    <div className="grid lg:grid-cols-[2fr_3fr] gap-5 animate-pulse">
      {/* Image skeleton */}
      <AspectRatio ratio={16 / 6}>
        <div className="bg-gray-300 rounded-md w-full h-full"></div>
      </AspectRatio>

      {/* Content skeleton */}
      <div>
        {/* Title skeleton */}
        <div className="h-6 bg-gray-300 rounded-md mb-2"></div>

        {/* Cuisines skeleton */}
        <div className="grid md:grid-cols-2 gap-2">
          <div className="flex flex-row flex-wrap gap-1">
            {/* Cuisine dot placeholders */}
            <div className="h-4 w-12 bg-gray-300 rounded-md"></div>
            <div className="h-4 w-12 bg-gray-300 rounded-md"></div>
            <div className="h-4 w-12 bg-gray-300 rounded-md"></div>
          </div>

          {/* Delivery info skeleton */}
          <div className="flex gap-2 flex-col">
            <div className="h-4 w-20 bg-gray-300 rounded-md"></div>
            <div className="h-4 w-28 bg-gray-300 rounded-md"></div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};

export default SearchResultCardSkeleton;
