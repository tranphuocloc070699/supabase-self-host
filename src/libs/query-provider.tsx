"use client"

import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import React,{ useState } from "react";
import { QueryCache, QueryClient } from "@tanstack/query-core";
import { QueryClientProvider } from "@tanstack/react-query";
import { MAX_RETRY } from "@/src/utils/constants";

interface QueryProviderProps {
  children: React.ReactNode;
}

export function QueryProvider({ children }: QueryProviderProps) {
  const [queryClient] = useState(
      () =>
          new QueryClient({
            queryCache: new QueryCache({
              onError: (error, query) => {
                console.error(
                    `Error: ${JSON.stringify(error)} - query: ${JSON.stringify(query)}`
                );
              },
            }),
            defaultOptions: {
              queries: {
                staleTime: 120000, // 2min
                retry: (failureCount, error) => {
                  const shouldRetry = failureCount < MAX_RETRY;
                  if (shouldRetry) {
                    console.warn(
                        `[RQ][RETRY] attempt=${failureCount} query will retry`,
                        error
                    );
                  }
                  return shouldRetry;
                },
                retryDelay: (attemptIndex) =>
                    Math.min(1000 * 2 ** attemptIndex, 5000),
              },
            },
          })
  );

  return (
      <QueryClientProvider client={queryClient}>
        {children}
        <ReactQueryDevtools />
      </QueryClientProvider>
  );
}
