import React from 'react';
import { AspectRatio } from "@radix-ui/react-aspect-ratio";

const DetailPageSkeleton = () => {
  return (
    <div className="flex flex-col gap-10 animate-pulse">
      {/* Skeleton for Restaurant Image */}
      <AspectRatio ratio={16 / 5}>
        <div className="bg-gray-200 rounded-md h-full w-full"></div>
      </AspectRatio>

      <div className="grid md:grid-cols-[4fr_2fr] gap-5 md:px-32">
        <div className="flex flex-col gap-4">
          {/* Skeleton for Restaurant Info */}
          <div className="h-6 bg-gray-200 rounded-md w-2/3"></div>
          <div className="h-6 bg-gray-200 rounded-md w-1/2"></div>
          
          {/* Skeleton for Menu Section Title */}
          <div className="h-6 bg-gray-200 rounded-md w-1/4"></div>

          {/* Skeleton for Menu Items */}
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex gap-3 items-center">
              <div className="h-16 w-16 bg-gray-200 rounded-md"></div>
              <div className="flex flex-col gap-2 w-full">
                <div className="h-4 bg-gray-200 rounded-md w-2/3"></div>
                <div className="h-4 bg-gray-200 rounded-md w-1/3"></div>
              </div>
            </div>
          ))}
        </div>

        <div>
          {/* Skeleton for Order Summary */}
          <div className="bg-gray-200 rounded-md p-4">
            <div className="h-6 bg-gray-300 rounded-md mb-4 w-1/2"></div>
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex gap-3 items-center mb-4">
                <div className="h-12 w-12 bg-gray-300 rounded-md"></div>
                <div className="flex flex-col gap-2 w-full">
                  <div className="h-4 bg-gray-300 rounded-md w-2/3"></div>
                  <div className="h-4 bg-gray-300 rounded-md w-1/3"></div>
                </div>
              </div>
            ))}
            <div className="h-10 bg-gray-300 rounded-md mt-4"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailPageSkeleton;
