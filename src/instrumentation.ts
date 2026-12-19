/** Logs every unhandled server error with route context (picked up by Vercel log drains). */
export async function onRequestError(err: unknown, request: { path: string; method: string }, context: { routerKind: string; routePath: string; routeType: string }) {
  const { log } = await import("./lib/logger");
  log.error("unhandled request error", err, { path: request.path, method: request.method, route: context.routePath, type: context.routeType });
}
