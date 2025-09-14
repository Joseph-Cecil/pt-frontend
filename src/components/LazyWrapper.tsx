import { Suspense, lazy, ComponentType } from 'react';
import { PageSkeleton } from './loading';

interface LazyWrapperProps {
  component: ComponentType<any>;
  fallback?: ComponentType<any>;
  [key: string]: any;
}

const LazyWrapper = ({ 
  component: Component, 
  fallback: Fallback = PageSkeleton, 
  ...props 
}: LazyWrapperProps) => {
  return (
    <Suspense fallback={<Fallback />}>
      <Component {...props} />
    </Suspense>
  );
};

export default LazyWrapper;
