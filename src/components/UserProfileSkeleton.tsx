const UserProfileSkeleton = () => {
    return (
      <div className="space-y-4 bg-gray-50 rounded-lg p-10 animate-pulse">
        {/* Title */}
        <div className="h-8 bg-gray-300 rounded-md w-1/3"></div>
  
        {/* Description */}
        <div className="h-4 bg-gray-200 rounded-md w-2/3"></div>
  
        {/* Email */}
        <div className="space-y-2">
          <div className="h-4 bg-gray-300 rounded-md w-1/5"></div>
          <div className="h-10 bg-gray-200 rounded-md"></div>
        </div>
  
        {/* Name */}
        <div className="space-y-2">
          <div className="h-4 bg-gray-300 rounded-md w-1/5"></div>
          <div className="h-10 bg-gray-200 rounded-md"></div>
        </div>
  
        {/* Phone Number */}
        <div className="space-y-2">
          <div className="h-4 bg-gray-300 rounded-md w-1/5"></div>
          <div className="h-10 bg-gray-200 rounded-md"></div>
        </div>
  
        {/* Area Name */}
        <div className="space-y-2">
          <div className="h-4 bg-gray-300 rounded-md w-1/5"></div>
          <div className="h-10 bg-gray-200 rounded-md"></div>
        </div>
  
        {/* Street Name */}
        <div className="space-y-2">
          <div className="h-4 bg-gray-300 rounded-md w-1/5"></div>
          <div className="h-10 bg-gray-200 rounded-md"></div>
        </div>
  
        {/* House Number */}
        <div className="space-y-2">
          <div className="h-4 bg-gray-300 rounded-md w-1/5"></div>
          <div className="h-10 bg-gray-200 rounded-md"></div>
        </div>
  
        {/* Button */}
        <div className="h-10 bg-gray-400 rounded-md w-1/4"></div>
      </div>
    );
  };
  
  export default UserProfileSkeleton;
  