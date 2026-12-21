import * as React from "react"
import { cn } from "@/lib/utils"

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-[4px] border border-divider bg-surface", className)}
      {...props}
    />
  )
}

/** Hairline placeholder row — Classical loading, no shimmer. */
function SkeletonRow({ className }: { className?: string }) {
  return (
    <div
      className={cn("h-10 w-full rounded-[4px] border border-divider bg-surface", className)}
      aria-hidden
    />
  )
}

/**
 * NotificationSkeleton - Notification list item placeholder
 */
function NotificationSkeleton() {
  return (
    <div className="flex items-start gap-4 p-4 border-b border-ago-line dark:border-gray-700">
      <Skeleton className="w-10 h-10 rounded-full flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/5" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/5" />
      </div>
      <Skeleton className="w-5 h-5 rounded-full" />
    </div>
  );
}

/**
 * OrderCardSkeleton - Order card placeholder
 */
function OrderCardSkeleton() {
  return (
    <div className="p-6 border border-ago-line dark:border-gray-700 rounded-lg space-y-4">
      <div className="flex justify-between items-start">
        <div className="space-y-2 flex-1">
          <Skeleton className="h-5 w-2/5" />
          <Skeleton className="h-4 w-3/5" />
        </div>
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>

      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-ago-line dark:border-gray-700">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-32 rounded-md" />
      </div>
    </div>
  );
}

/**
 * SettingsCardSkeleton - Settings section placeholder
 */
function SettingsCardSkeleton() {
  return (
    <div className="p-6 border border-ago-line dark:border-gray-700 rounded-lg space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-3 w-2/3" />
      </div>

      {[1, 2, 3].map((i) => (
        <div key={i} className="flex items-center justify-between py-3">
          <div className="space-y-1 flex-1">
            <Skeleton className="h-4 w-2/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
          <Skeleton className="h-6 w-11 rounded-full" />
        </div>
      ))}
    </div>
  );
}

/**
 * TableSkeleton - Data table placeholder
 */
function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="w-full">
      {/* Header */}
      <div className="grid gap-4 p-4 border-b border-ago-line dark:border-gray-700" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} className="h-4" />
        ))}
      </div>

      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div
          key={rowIndex}
          className="grid gap-4 p-4 border-b border-ago-line dark:border-gray-700"
          style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
        >
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={colIndex} className="h-3" />
          ))}
        </div>
      ))}
    </div>
  );
}

export { Skeleton, SkeletonRow, NotificationSkeleton, OrderCardSkeleton, SettingsCardSkeleton, TableSkeleton }

