import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface PageSkeletonProps {
  showHeader?: boolean;
  showStats?: boolean;
  showTabs?: boolean;
  showTable?: boolean;
  showCharts?: boolean;
}

const PageSkeleton = ({ 
  showHeader = true, 
  showStats = true, 
  showTabs = true, 
  showTable = true,
  showCharts = false 
}: PageSkeletonProps) => {
  return (
    <div className="min-h-screen-safe bg-ago-sand p-6 animate-pulse">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Skeleton */}
        {showHeader && (
          <div className="flex justify-between items-center">
            <div className="space-y-2">
              <div className="h-8 w-64 bg-ago-line rounded"></div>
              <div className="h-4 w-96 bg-ago-line rounded"></div>
            </div>
            <div className="h-10 w-32 bg-ago-line rounded"></div>
          </div>
        )}

        {/* Stats Cards Skeleton */}
        {showStats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="h-4 w-24 bg-ago-line rounded"></div>
                  <div className="h-4 w-4 bg-ago-line rounded"></div>
                </CardHeader>
                <CardContent>
                  <div className="h-8 w-20 bg-ago-line rounded mb-2"></div>
                  <div className="h-3 w-16 bg-ago-line rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Tabs Skeleton */}
        {showTabs && (
          <Card>
            <CardHeader>
              <div className="flex space-x-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-8 w-24 bg-ago-line rounded"></div>
                ))}
              </div>
            </CardHeader>
            <CardContent>
              {/* Content based on type */}
              {showCharts && (
                <div className="space-y-6">
                  <div className="h-64 w-full bg-ago-line rounded"></div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="h-48 w-full bg-ago-line rounded"></div>
                    <div className="h-48 w-full bg-ago-line rounded"></div>
                  </div>
                </div>
              )}
              
              {showTable && (
                <div className="space-y-4">
                  {/* Table Header */}
                  <div className="grid grid-cols-6 gap-4 p-4 border-b">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="h-4 bg-ago-line rounded"></div>
                    ))}
                  </div>
                  {/* Table Rows */}
                  {Array.from({ length: 5 }).map((_, rowIndex) => (
                    <div key={rowIndex} className="grid grid-cols-6 gap-4 p-4 border-b">
                      {Array.from({ length: 6 }).map((_, colIndex) => (
                        <div key={colIndex} className="h-4 bg-ago-line rounded"></div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default PageSkeleton;
