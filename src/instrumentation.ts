// Runs once when the server starts. The Node-only check lives in its own module so the edge bundle never includes it.
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const m = await import("./instrumentation-node");
    await m.ready;
  }
}
