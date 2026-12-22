import { cn } from "@/lib/utils";
import { PAGE_FRAME } from "@/components/layout/PageContainer";

/** Loading placeholder shaped like the shop detail page. */
const DetailPageSkeleton = () => {
  return (
    <div className="w-full flex-1 bg-white">
      <div
        className={cn(PAGE_FRAME, "pb-12 pt-3 motion-safe:animate-pulse")}
        aria-hidden
      >
        <div className="h-[220px] rounded-[28px] bg-ago-sand sm:h-[300px] lg:h-[340px] lg:rounded-[32px]" />
        <div className="mt-5 flex gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-9 w-28 rounded-full bg-ago-sand" />
          ))}
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="grid gap-3 sm:grid-cols-2">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex items-center gap-3 rounded-[22px] border border-ago-line p-3">
                <div className="size-20 shrink-0 rounded-2xl bg-ago-sand" />
                <div className="flex flex-1 flex-col gap-2">
                  <div className="h-4 w-3/4 rounded-full bg-ago-sand" />
                  <div className="h-3.5 w-1/2 rounded-full bg-ago-sand" />
                  <div className="h-5 w-1/3 rounded-full bg-ago-sand" />
                </div>
              </div>
            ))}
          </div>
          <div className="hidden h-72 rounded-[22px] bg-ago-sand lg:block" />
        </div>
      </div>
    </div>
  );
};

export default DetailPageSkeleton;
