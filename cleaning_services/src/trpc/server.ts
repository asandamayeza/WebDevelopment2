import "server-only";

import { createHydrationHelpers } from "@trpc/react-query/rsc";
import { headers }                from "next/headers";
import { cache }                  from "react";
import { createCaller, type AppRouter } from "~/server/api/root";
import { createTRPCContext }      from "~/server/api/trpc";
import { type QueryClient }       from "@tanstack/react-query";
import { makeQueryClient }        from "./query-client";

const getQueryClient = cache(makeQueryClient);

const createContext = cache(async () => {
  const heads = new Headers(await headers());
  heads.set("x-trpc-source", "rsc");
  return createTRPCContext({ headers: heads });
});

const caller = createCaller(async () => {
  return createTRPCContext({
    headers: new Headers(await headers()),
  });
});

export const { trpc: api, HydrateClient } =
  createHydrationHelpers<AppRouter>(caller, getQueryClient);