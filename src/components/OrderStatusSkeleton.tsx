/** Loading placeholder shaped like the orders list / tracking page. */
const OrderStatusSkeleton = () => {
  return (
    <div className="motion-safe:animate-pulse" aria-hidden>
      <div className="h-10 w-56 rounded-full bg-ago-sand" />
      <div className="mt-2 h-4 w-72 max-w-full rounded-full bg-ago-sand" />
      <div className="mt-8 space-y-3">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center gap-3 rounded-[22px] border border-ago-line p-3.5">
            <div className="size-14 shrink-0 rounded-2xl bg-ago-sand" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="h-3 w-16 rounded-full bg-ago-sand" />
              <div className="h-4 w-1/2 rounded-full bg-ago-sand" />
              <div className="h-5 w-20 rounded-full bg-ago-sand" />
            </div>
            <div className="h-5 w-16 rounded-full bg-ago-sand" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderStatusSkeleton;
