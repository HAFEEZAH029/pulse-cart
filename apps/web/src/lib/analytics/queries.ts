
import { queryOptions } from "@tanstack/react-query";
import { overviewMockData } from "./mock-data";

export const overviewQueryOptions = () =>
  queryOptions({
    queryKey: ["analytics", "overview"],
    queryFn: async () => overviewMockData,
  });
