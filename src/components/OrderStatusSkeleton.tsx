import React from 'react';

const OrderStatusSkeleton = () => {
  return (
    <div className="container mx-auto max-w-4xl">
      {/* Skeleton for page title */}
      <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-md w-64 mb-8 animate-pulse"></div>
      
      {/* Skeleton for active order card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden mb-10 animate-pulse">
        <div className="p-6">
          {/* Order actions and time estimate */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-full w-40"></div>
            <div className="flex gap-2">
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-md w-24"></div>
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-md w-32"></div>
            </div>
          </div>
          
          {/* Restaurant image - mobile view */}
          <div className="block lg:hidden mb-6">
            <div className="rounded-lg overflow-hidden">
              <div className="h-48 bg-gray-300 dark:bg-gray-600 rounded-lg"></div>
            </div>
          </div>
          
          {/* Order status header */}
          <div className="border-b border-gray-200 dark:border-gray-700 pb-6 mb-6">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-md w-full mb-4"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-md w-3/4 mb-4"></div>
            <div className="h-3 bg-gray-300 dark:bg-gray-600 rounded-full w-full"></div>
          </div>
          
          {/* Order details and image */}
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Order details */}
            <div>
              {/* Order details skeleton */}
              <div className="rounded-xl border border-gray-100 dark:border-gray-700 p-4 sm:p-6">
                {/* Order status badge */}
                <div className="flex justify-center mb-4">
                  <div className="h-7 bg-gray-200 dark:bg-gray-700 rounded-full w-32"></div>
                </div>
                
                {/* Order ID and date */}
                <div className="flex flex-col sm:flex-row justify-between gap-2 mb-4">
                  <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-md w-32"></div>
                  <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-md w-40"></div>
                </div>
                
                <div className="h-1 bg-gray-200 dark:bg-gray-700 w-full my-4"></div>
                
                {/* Order items */}
                <div className="mb-4">
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-md w-28 mb-3"></div>
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="flex justify-between items-center py-2 px-3 mb-2">
                      <div className="flex items-start gap-2">
                        <div className="h-6 w-6 bg-gray-200 dark:bg-gray-700 rounded-md"></div>
                        <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-md w-36"></div>
                      </div>
                      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-md w-16"></div>
                    </div>
                  ))}
                </div>
                
                <div className="h-1 bg-gray-200 dark:bg-gray-700 w-full my-4"></div>
                
                {/* Payment summary */}
                <div className="space-y-4">
                  <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-md w-36 mb-3"></div>
                  <div className="flex justify-between mb-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-md w-20"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-md w-16"></div>
                  </div>
                  <div className="flex justify-between mb-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-md w-24"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-md w-16"></div>
                  </div>
                  <div className="mt-4 flex justify-between items-center bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                    <div className="h-6 bg-gray-200 dark:bg-gray-600 rounded-md w-20"></div>
                    <div className="h-6 bg-gray-200 dark:bg-gray-600 rounded-md w-24"></div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Restaurant image - desktop view */}
            <div className="hidden lg:block">
              <div className="rounded-xl overflow-hidden">
                <div className="h-64 bg-gray-300 dark:bg-gray-600 rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Skeleton for past orders section */}
      <div className="mt-12">
        <div className="h-7 bg-gray-200 dark:bg-gray-700 rounded-md w-40 mb-6"></div>
        
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-4 animate-pulse">
            <div className="flex justify-between items-center">
              <div>
                <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-md w-32 mb-2"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-md w-24"></div>
              </div>
              <div className="text-right">
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-md w-20 mb-1"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-md w-16"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderStatusSkeleton;