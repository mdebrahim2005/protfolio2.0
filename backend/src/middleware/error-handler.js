import { AppError } from "../lib/app-error.js";
import { sendError } from "../lib/response.js";

// Errors that Express and Prisma throw, translated for the client.
const knownErrors = {
  "entity.parse.failed": [400, "INVALID_JSON", "The request body is not valid JSON"],
  "entity.too.large": [413, "BODY_TOO_LARGE", "The request body is too large"],
  P2002: [409, "ALREADY_EXISTS", "Another item already uses this name or slug"],
  P2003: [409, "IN_USE", "This is linked to another item. Remove it there first, or check that the linked item still exists"],
  P2025: [404, "NOT_FOUND", "The item does not exist"],
};

function toAppError(error) {
  if (error instanceof AppError) return error;
  const known = knownErrors[error?.type ?? error?.code];
  return known ? new AppError(...known) : null;
}

// The last middleware. Express recognises it by its four parameters.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const appError = toAppError(error);
  if (appError) return sendError(res, appError);

  // Unknown error: full details in our log, nothing internal in the response.
  console.error(`${req.method} ${req.path}`, error);
  sendError(res, { status: 500, code: "INTERNAL_ERROR", message: "Something went wrong" });
}
