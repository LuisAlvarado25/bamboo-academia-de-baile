/**
 * Reintenta una lectura de Firebase. En iPhone (Safari) la primera
 * lectura a veces falla o se queda colgada; con esto se recupera sola
 * en vez de que el alumno tenga que refrescar varias veces.
 */
export async function withRetry<T>(fn: () => Promise<T>, tries = 4, timeoutMs = 10000): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await Promise.race([
        fn(),
        new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), timeoutMs)),
      ]);
    } catch (e) {
      lastError = e;
      if (i < tries - 1) await new Promise((r) => setTimeout(r, 700 * (i + 1)));
    }
  }
  throw lastError;
}
