import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface DataTableSkeletonProps {
  columns?: number;
  rows?: number;
  showHeader?: boolean;
  showPagination?: boolean;
}

const DataTableSkeleton = ({ 
  columns = 6, 
  rows = 5, 
  showHeader = true,
  showPagination = true 
}: DataTableSkeletonProps) => {
  return (
    <Card>
      {showHeader && (
        <CardHeader>
          <div className="flex justify-between items-center">
            <div className="h-6 w-48 bg-ago-line rounded animate-pulse"></div>
            <div className="h-8 w-24 bg-ago-line rounded animate-pulse"></div>
          </div>
        </CardHeader>
      )}
      <CardContent>
        <div className="space-y-4">
          {/* Table Header */}
          <div className="grid gap-4 p-4 border-b" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
            {Array.from({ length: columns }).map((_, i) => (
              <div key={i} className="h-4 bg-ago-line rounded animate-pulse"></div>
            ))}
          </div>
          
          {/* Table Rows */}
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <div key={rowIndex} className="grid gap-4 p-4 border-b" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <div key={colIndex} className="h-4 bg-ago-line rounded animate-pulse"></div>
              ))}
            </div>
          ))}
        </div>
        
        {/* Pagination Skeleton */}
        {showPagination && (
          <div className="flex justify-between items-center mt-6 pt-4 border-t">
            <div className="h-4 w-32 bg-ago-line rounded animate-pulse"></div>
            <div className="flex space-x-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-8 w-8 bg-ago-line rounded animate-pulse"></div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default DataTableSkeleton;
