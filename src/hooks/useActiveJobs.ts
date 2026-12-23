import { useMemo } from "react";
import { useGetMyJobs } from "@/api/OrderApi";
import { summariseJobs } from "@/lib/jobs";

/** The signed-in customer's jobs that are still moving, newest first. */
export const useActiveJobs = (enabled = true) => {
  const { jobs } = useGetMyJobs({ enabled });
  return useMemo(
    () => (enabled ? summariseJobs(jobs).filter((j) => j.active) : []),
    [jobs, enabled]
  );
};
