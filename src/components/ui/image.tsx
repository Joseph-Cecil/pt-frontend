import React, { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    src: string;
    alt: string;
    fallback?: string;
    className?: string;
    containerClassName?: string;
    lazy?: boolean;
    placeholder?: 'blur' | 'shimmer' | 'none';
    onLoad?: () => void;
    onError?: () => void;
}

/**
 * Optimized Image Component
 * 
 * Features:
 * - Lazy loading with IntersectionObserver
 * - Automatic placeholder shimmer effect
 * - Error handling with fallback image
 * - No manual DOM manipulation (React-friendly)
 */
export const Image: React.FC<ImageProps> = ({
    src,
    alt,
    fallback = '/placeholder.svg',
    className,
    containerClassName,
    lazy = true,
    placeholder = 'shimmer',
    onLoad,
    onError,
    ...props
}) => {
    const [imageSrc, setImageSrc] = useState<string | null>(lazy ? null : src);
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);
    const imgRef = useRef<HTMLImageElement>(null);
    const observerRef = useRef<IntersectionObserver | null>(null);

    // Lazy loading with IntersectionObserver
    useEffect(() => {
        if (!lazy || !imgRef.current) {
            return;
        }

        observerRef.current = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && !imageSrc) {
                        setImageSrc(src);
                        observerRef.current?.disconnect();
                    }
                });
            },
            {
                rootMargin: '50px', // Start loading 50px before visibility
                threshold: 0.01,
            }
        );

        observerRef.current.observe(imgRef.current);

        return () => {
            observerRef.current?.disconnect();
        };
    }, [lazy, src, imageSrc]);

    // Non-lazy: set src immediately
    useEffect(() => {
        if (!lazy) {
            setImageSrc(src);
        }
    }, [src, lazy]);

    const handleLoad = () => {
        setIsLoading(false);
        onLoad?.();
    };

    const handleError = () => {
        setHasError(true);
        setIsLoading(false);
        setImageSrc(fallback);
        onError?.();
    };

    const showPlaceholder = isLoading && placeholder !== 'none';

    return (
        <div className={cn('relative overflow-hidden', containerClassName)}>
            {/* Shimmer placeholder */}
            {showPlaceholder && (
                <div
                    className={cn(
                        'absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700',
                        placeholder === 'shimmer' && 'animate-shimmer bg-[length:200%_100%]'
                    )}
                />
            )}

            {/* Actual image */}
            <img
                ref={imgRef}
                src={imageSrc || undefined}
                alt={alt}
                className={cn(
                    'transition-opacity duration-300',
                    isLoading ? 'opacity-0' : 'opacity-100',
                    className
                )}
                loading={lazy ? 'lazy' : 'eager'}
                decoding="async"
                onLoad={handleLoad}
                onError={handleError}
                {...props}
            />
        </div>
    );
};

export default Image;
