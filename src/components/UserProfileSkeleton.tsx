const UserProfileSkeleton = () => {
  return (
    <div className="animate-pulse space-y-6">
      <div className="space-y-2">
        <div className="h-8 w-1/3 rounded-md bg-stone-200" />
        <div className="h-4 w-2/3 rounded-md bg-stone-100" />
      </div>

      <div className="rounded-2xl border border-divider bg-white p-6 shadow-[0_12px_28px_-18px_rgba(182, 130, 53,0.35)] space-y-4">
        <div className="h-6 w-1/2 rounded-md bg-stone-200" />
        <div className="h-4 w-3/4 rounded-md bg-stone-100" />
      </div>

      <div className="rounded-2xl border border-divider bg-white p-6 shadow-[0_12px_28px_-18px_rgba(182, 130, 53,0.35)] space-y-4">
        <div className="h-5 w-1/3 rounded-md bg-stone-200" />
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-1/4 rounded-md bg-stone-200" />
              <div className="h-10 rounded-md bg-stone-100" />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-divider bg-white p-6 shadow-[0_12px_28px_-18px_rgba(182, 130, 53,0.35)] space-y-4">
        <div className="h-5 w-1/3 rounded-md bg-stone-200" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 w-1/3 rounded-md bg-stone-200" />
              <div className="h-10 rounded-md bg-stone-100" />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <div className="h-10 w-32 rounded-lg bg-stone-200" />
      </div>
    </div>
  );
};

export default UserProfileSkeleton;
