import PageSkeleton from "./PageSkeleton";

interface RouteSkeletonProps {
  routeType?: 'dashboard' | 'search' | 'detail' | 'form' | 'list';
}

const RouteSkeleton = ({ routeType = 'dashboard' }: RouteSkeletonProps) => {
  const getSkeletonConfig = () => {
    switch (routeType) {
      case 'dashboard':
        return {
          showHeader: true,
          showStats: true,
          showTabs: true,
          showTable: true,
          showCharts: true
        };
      case 'search':
        return {
          showHeader: true,
          showStats: false,
          showTabs: false,
          showTable: true,
          showCharts: false
        };
      case 'detail':
        return {
          showHeader: true,
          showStats: false,
          showTabs: false,
          showTable: false,
          showCharts: false
        };
      case 'form':
        return {
          showHeader: true,
          showStats: false,
          showTabs: false,
          showTable: false,
          showCharts: false
        };
      case 'list':
        return {
          showHeader: true,
          showStats: false,
          showTabs: false,
          showTable: true,
          showCharts: false
        };
      default:
        return {
          showHeader: true,
          showStats: true,
          showTabs: true,
          showTable: true,
          showCharts: true
        };
    }
  };

  const config = getSkeletonConfig();

  return (
    <div className="min-h-[60dvh] flex-1 bg-ago-sand">
      <PageSkeleton {...config} />
    </div>
  );
};

export default RouteSkeleton;
