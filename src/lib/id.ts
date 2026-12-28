/** Generate a unique ID. Uses the browser's built-in crypto API. */
export function createId(): string {
  return crypto.randomUUID()
}