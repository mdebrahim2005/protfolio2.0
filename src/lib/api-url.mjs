// Where the Express API runs. Only the Next.js server uses this address.
export const API_URL = process.env.API_URL || "http://localhost:4000";

// How long the Next.js server waits for an answer before it gives up, in milliseconds.
export const API_TIMEOUT = 10_000;
