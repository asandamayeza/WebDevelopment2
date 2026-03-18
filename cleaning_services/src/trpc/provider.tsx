"use client";

import { useState }                  from "react";
import { QueryClientProvider }       from "@tanstack/react-query";
import { httpBatchLink, loggerLink } from "@trpc/client";
import { api }                       from "~/trpc/react";
import { makeQueryClient }           from "~/trpc/query-client";
import superjson                     from "superjson";

function getBaseUrl() {
  if (typeof window !== "undefined") return "";
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return `http://localhost:${process.env.PORT ?? 3000}`;
}

export function TRPCReactProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => makeQueryClient());

  const [trpcClient] = useState(() =>
    api.createClient({
      links: [
        loggerLink({
          enabled: (op) =>
            process.env.NODE_ENV === "development" ||
            (op.direction === "down" && op.result instanceof Error),
        }),
        httpBatchLink({
          transformer: superjson,
          url:         `${getBaseUrl()}/api/trpc`,
          headers: () => {
            const heads = new Headers();
            heads.set("x-trpc-source", "nextjs-react");
            return Object.fromEntries(heads);
          },
        }),
      ],
    })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <api.Provider client={trpcClient} queryClient={queryClient}>
        {children}
      </api.Provider>
    </QueryClientProvider>
  );
}