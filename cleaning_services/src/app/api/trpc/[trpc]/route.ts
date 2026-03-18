import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { type NextRequest }    from "next/server";
import { env }                 from "~/env";
import { appRouter }           from "~/server/api/root";
import { createTRPCContext }   from "~/server/api/trpc";

/**
 * tRPC HTTP handler.
 * All tRPC procedures are served at /api/trpc/[trpc]
 *
 * Queries:   GET  /api/trpc/job.getAll?input={"json":{}}
 * Mutations: POST /api/trpc/job.create  with body: {"json":{...}}
 */
const handler = (req: NextRequest) =>
  fetchRequestHandler({
    endpoint:      "/api/trpc",
    req,
    router:        appRouter,
    createContext: () => createTRPCContext({ headers: req.headers }),
    onError:
      env.NODE_ENV === "development"
        ? ({ path, error }) => {
            console.error(`tRPC error on ${path ?? "<no-path>"}: ${error.message}`);
          }
        : undefined,
  });

export { handler as GET, handler as POST };
