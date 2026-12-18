type Level = "debug" | "info" | "warn" | "error";

/** One JSON line per event so Vercel/Datadog/Logtail can index fields. */
function emit(level: Level, msg: string, fields: Record<string, unknown> = {}) {
  const line = JSON.stringify({ level, msg, time: new Date().toISOString(), ...fields });
  (level === "error" ? console.error : level === "warn" ? console.warn : console.log)(line);
}

export const log = {
  debug: (m: string, f?: Record<string, unknown>) => process.env.NODE_ENV !== "production" && emit("debug", m, f),
  info: (m: string, f?: Record<string, unknown>) => emit("info", m, f),
  warn: (m: string, f?: Record<string, unknown>) => emit("warn", m, f),
  error: (m: string, e?: unknown, f?: Record<string, unknown>) =>
    emit("error", m, { ...f, error: e instanceof Error ? { name: e.name, message: e.message, stack: e.stack?.split("\n").slice(0, 6) } : e }),
};
