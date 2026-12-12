// Runs once when the server starts. The Node-only check lives in its own module so the edge bundle never includes it.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const m = await import("./instrumentation-node");
    await m.ready;
  }
}

/**
 * Server errors, one line each, for the monitor script (it counts "[error]" lines and alerts on a burst).
 * Privacy: only the method, the path without its query string, the route, the error name and Next's digest are
 * logged. Never the message, the stack, form data, headers or cookies: those can contain personal or health details.
 */
export function onRequestError(
  err: unknown,
  request: { path: string; method: string },
  context: { routerKind: string; routePath: string; routeType: string },
) {
  const e = err as { name?: string; digest?: string };
  const pathOnly = (request.path ?? "").split("?")[0].slice(0, 200);
  console.error(`[error] ${request.method} ${pathOnly} route=${context.routePath} type=${context.routeType} name=${e?.name ?? "Error"}${e?.digest ? ` digest=${e.digest}` : ""}`);
}
