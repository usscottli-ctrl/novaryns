import "server-only";

// Community Edition: no managed relay proxy headers needed.
export function proxyHeaders(): Record<string, string> {
  const secret = (process.env.INTERNAL_API_SECRET || "").trim();
  return {
    "Content-Type": "application/json",
    ...(secret ? { "x-internal-secret": secret } : {}),
  };
}
