import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface ChartSkeletonProps {
  type?: 'line' | 'bar' | 'pie' | 'area';
  height?: number;
  showLegend?: boolean;
}

const ChartSkeleton = ({ 
  type = 'line', 
  height = 300, 
  showLegend = true 
}: ChartSkeletonProps) => {
  const renderChartSkeleton = () => {
    switch (type) {
      case 'line':
        return (
          <div className="relative" style={{ height: `${height}px` }}>
            {/* Y-axis */}
            <div className="absolute left-0 top-0 w-8 h-full flex flex-col justify-between">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-4 w-6 bg-ago-line rounded animate-pulse"></div>
              ))}
            </div>
            {/* Chart area */}
            <div className="ml-8 h-full bg-ago-sand rounded">
              {/* Line path simulation */}
              <svg className="w-full h-full" viewBox="0 0 400 300">
                <path
                  d="M 20 250 Q 100 200 200 150 T 380 50"
                  stroke="#ECE8E1"
                  strokeWidth="3"
                  fill="none"
                  className="animate-pulse"
                />
                {/* Data points */}
                <circle cx="20" cy="250" r="4" fill="#ECE8E1" className="animate-pulse" />
                <circle cx="100" cy="200" r="4" fill="#ECE8E1" className="animate-pulse" />
                <circle cx="200" cy="150" r="4" fill="#ECE8E1" className="animate-pulse" />
                <circle cx="380" cy="50" r="4" fill="#ECE8E1" className="animate-pulse" />
              </svg>
            </div>
            {/* X-axis */}
            <div className="absolute bottom-0 left-8 right-0 h-8 flex justify-between items-center">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-4 w-12 bg-ago-line rounded animate-pulse"></div>
              ))}
            </div>
          </div>
        );
      
      case 'bar':
        return (
          <div className="relative" style={{ height: `${height}px` }}>
            {/* Y-axis */}
            <div className="absolute left-0 top-0 w-8 h-full flex flex-col justify-between">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-4 w-6 bg-ago-line rounded animate-pulse"></div>
              ))}
            </div>
            {/* Chart area */}
            <div className="ml-8 h-full flex items-end justify-between px-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-ago-line rounded-t animate-pulse"
                  style={{ 
                    width: '12%', 
                    height: `${Math.random() * 80 + 20}%` 
                  }}
                ></div>
              ))}
            </div>
            {/* X-axis */}
            <div className="absolute bottom-0 left-8 right-0 h-8 flex justify-between items-center px-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-4 w-8 bg-ago-line rounded animate-pulse"></div>
              ))}
            </div>
          </div>
        );
      
      case 'pie':
        return (
          <div className="flex items-center justify-center" style={{ height: `${height}px` }}>
            <div className="relative">
              <div className="w-48 h-48 bg-ago-line rounded-full animate-pulse"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-24 h-24 bg-white rounded-full"></div>
              </div>
            </div>
          </div>
        );
      
      case 'area':
        return (
          <div className="relative" style={{ height: `${height}px` }}>
            {/* Y-axis */}
            <div className="absolute left-0 top-0 w-8 h-full flex flex-col justify-between">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-4 w-6 bg-ago-line rounded animate-pulse"></div>
              ))}
            </div>
            {/* Chart area */}
            <div className="ml-8 h-full bg-ago-sand rounded">
              <svg className="w-full h-full" viewBox="0 0 400 300">
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#ECE8E1" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#ECE8E1" stopOpacity="0.1" />
                  </linearGradient>
                </defs>
                <path
                  d="M 20 250 Q 100 200 200 150 T 380 50 L 380 300 L 20 300 Z"
                  fill="url(#gradient)"
                  className="animate-pulse"
                />
                <path
                  d="M 20 250 Q 100 200 200 150 T 380 50"
                  stroke="#ECE8E1"
                  strokeWidth="2"
                  fill="none"
                  className="animate-pulse"
                />
              </svg>
            </div>
            {/* X-axis */}
            <div className="absolute bottom-0 left-8 right-0 h-8 flex justify-between items-center">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-4 w-12 bg-ago-line rounded animate-pulse"></div>
              ))}
            </div>
          </div>
        );
      
      default:
        return <div className="w-full bg-ago-line rounded animate-pulse" style={{ height: `${height}px` }}></div>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="h-6 w-48 bg-ago-line rounded animate-pulse"></div>
      </CardHeader>
      <CardContent>
        {renderChartSkeleton()}
        {showLegend && (
          <div className="flex justify-center mt-4 space-x-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-ago-line rounded animate-pulse"></div>
                <div className="h-4 w-16 bg-ago-line rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ChartSkeleton;
